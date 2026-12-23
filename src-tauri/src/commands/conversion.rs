use std::io::Read;
use std::path::{Path, PathBuf};
use std::process::{Command, Stdio};
use tauri::{AppHandle, Emitter, State};

#[cfg(windows)]
use std::os::windows::process::CommandExt;

use crate::commands::settings::{append_history_item, read_settings};
#[cfg(windows)]
use crate::models::CREATE_NO_WINDOW;
use crate::models::{ConvertProgress, EditorExportRequest, HistoryItem, ProcessState};
use crate::services::engine_manager::resolve_binary;
use crate::services::ffmpeg::{
    build_editor_filters, escape_ffmpeg_filter_path, extract_timestamp_after, overlay_xy_expr,
    probe_media_duration,
};
use crate::services::ytdlp::{format_bytes, format_filename_ts, unique_output_path};
use crate::system::now_millis;

#[tauri::command]
pub(crate) async fn get_media_duration(app: AppHandle, path: String) -> Result<u64, String> {
    let ffprobe_bin = resolve_binary(&app, "ffprobe");
    let clean = path.strip_prefix(r"\\?\").unwrap_or(&path).to_string();
    tokio::task::spawn_blocking(move || {
        Ok(probe_media_duration(&ffprobe_bin, Path::new(&clean))
            .map(|d| d.round().max(0.0) as u64)
            .unwrap_or(0))
    })
    .await
    .map_err(|e| e.to_string())?
}


#[tauri::command]
pub(crate) async fn start_conversion(
    app: AppHandle,
    state: State<'_, ProcessState>,
    id: String,
    input_path: String,
    target_format: String,
    quality: String,
    start_sec: Option<u64>,
    end_sec: Option<u64>,
) -> Result<(), String> {
    let ffmpeg_bin = resolve_binary(&app, "ffmpeg");
    let ffprobe_bin = resolve_binary(&app, "ffprobe");
    let settings = read_settings(&app);
    let pids_map = state.pids.clone();

    tokio::task::spawn_blocking(move || -> Result<(), String> {
        let clean_input = input_path
            .strip_prefix(r"\\?\")
            .unwrap_or(&input_path)
            .to_string();
        let in_path = PathBuf::from(&clean_input);
        if !in_path.exists() {
            return Err("Input file not found.".to_string());
        }

        let input_size = std::fs::metadata(&in_path).map(|m| m.len()).unwrap_or(0);
        let original_name = in_path
            .file_name()
            .and_then(|s| s.to_str())
            .unwrap_or("file")
            .to_string();

        let target_dir = if settings.convert_to_download_dir {
            let dl = PathBuf::from(&settings.download_dir);
            let _ = std::fs::create_dir_all(&dl);
            dl
        } else {
            in_path
                .parent()
                .map(|p| p.to_path_buf())
                .unwrap_or_else(|| PathBuf::from("."))
        };

        let stem = in_path
            .file_stem()
            .and_then(|s| s.to_str())
            .unwrap_or("converted");
        let ext = target_format.to_lowercase();

        let is_trimmed = match (start_sec, end_sec) {
            (Some(s), Some(e)) if e > s => true,
            _ => false,
        };
        let out_stem = if is_trimmed {
            format!(
                "{} [{}-{}]",
                stem,
                format_filename_ts(start_sec.unwrap()),
                format_filename_ts(end_sec.unwrap())
            )
        } else {
            stem.to_string()
        };

        let out_path = unique_output_path(&target_dir, &out_stem, &ext);
        let out_path_str = out_path.to_string_lossy().to_string();

        let mut args: Vec<String> = vec!["-n".to_string()];
        if is_trimmed {
            let s = start_sec.unwrap();
            let clip_len = end_sec.unwrap() - s;
            if s > 0 {
                args.extend(["-ss".into(), s.to_string()]);
            }
            args.extend(["-i".into(), clean_input]);
            args.extend(["-t".into(), clip_len.to_string()]);
        } else {
            args.extend(["-i".into(), clean_input]);
        }

        let target_25mb_bitrate = |audio_kbps: f64| -> (u32, u32) {
            let dur = if is_trimmed {
                (end_sec.unwrap() - start_sec.unwrap()).max(1) as f64
            } else {
                probe_media_duration(&ffprobe_bin, &in_path).unwrap_or(60.0).max(1.0)
            };
            let total_kbps = (23.0 * 8192.0) / dur;
            let eff_audio = if total_kbps < 320.0 { 64.0 } else { audio_kbps };
            let video_kbps = (total_kbps - eff_audio).clamp(150.0, 4500.0).round() as u32;
            (video_kbps, eff_audio.round() as u32)
        };

        match ext.as_str() {
            "mp4" | "mkv" => {
                args.extend(["-map".into(), "0".into()]);
                match quality.as_str() {
                    "Discord / WhatsApp (< 25 MB)" => {
                        let (v_kbps, a_kbps) = target_25mb_bitrate(96.0);
                        let max_h = if v_kbps < 650 { 480 } else { 720 };
                        args.extend([
                            "-vf".into(),
                            format!("scale=-2:'min({},ih)'", max_h),
                            "-c:v".into(),
                            "libx264".into(),
                            "-preset".into(),
                            "fast".into(),
                            "-b:v".into(),
                            format!("{}k", v_kbps),
                            "-maxrate".into(),
                            format!("{}k", (v_kbps as f64 * 1.15).round() as u32),
                            "-bufsize".into(),
                            format!("{}k", v_kbps * 2),
                            "-pix_fmt".into(),
                            "yuv420p".into(),
                            "-c:a".into(),
                            "aac".into(),
                            "-b:a".into(),
                            format!("{}k", a_kbps),
                        ]);
                    }
                    "High (1080p)" => {
                        args.extend([
                            "-vf".into(),
                            "scale=-2:'min(1080,ih)'".into(),
                            "-c:v".into(),
                            "libx264".into(),
                            "-preset".into(),
                            "fast".into(),
                            "-crf".into(),
                            "20".into(),
                            "-pix_fmt".into(),
                            "yuv420p".into(),
                            "-c:a".into(),
                            "aac".into(),
                            "-b:a".into(),
                            "192k".into(),
                        ]);
                    }
                    "Medium (720p)" => {
                        args.extend([
                            "-vf".into(),
                            "scale=-2:'min(720,ih)'".into(),
                            "-c:v".into(),
                            "libx264".into(),
                            "-preset".into(),
                            "fast".into(),
                            "-crf".into(),
                            "23".into(),
                            "-pix_fmt".into(),
                            "yuv420p".into(),
                            "-c:a".into(),
                            "aac".into(),
                            "-b:a".into(),
                            "160k".into(),
                        ]);
                    }
                    "Compressed (Small)" => {
                        args.extend([
                            "-vf".into(),
                            "scale=-2:'min(720,ih)'".into(),
                            "-c:v".into(),
                            "libx264".into(),
                            "-preset".into(),
                            "fast".into(),
                            "-crf".into(),
                            "28".into(),
                            "-pix_fmt".into(),
                            "yuv420p".into(),
                            "-c:a".into(),
                            "aac".into(),
                            "-b:a".into(),
                            "128k".into(),
                        ]);
                    }
                    _ => {
                        args.extend([
                            "-c:v".into(),
                            "libx264".into(),
                            "-preset".into(),
                            "fast".into(),
                            "-crf".into(),
                            "18".into(),
                            "-pix_fmt".into(),
                            "yuv420p".into(),
                            "-c:a".into(),
                            "aac".into(),
                            "-b:a".into(),
                            "192k".into(),
                        ]);
                    }
                }
                if ext == "mp4" {
                    args.extend(["-movflags".into(), "+faststart".into()]);
                }
            }
            "webm" => {
                args.extend(["-map".into(), "0".into()]);
                match quality.as_str() {
                    "Discord / WhatsApp (< 25 MB)" => {
                        let (v_kbps, a_kbps) = target_25mb_bitrate(96.0);
                        let max_h = if v_kbps < 650 { 480 } else { 720 };
                        args.extend([
                            "-vf".into(),
                            format!("scale=-2:'min({},ih)'", max_h),
                            "-c:v".into(),
                            "libvpx-vp9".into(),
                            "-b:v".into(),
                            format!("{}k", v_kbps),
                            "-maxrate".into(),
                            format!("{}k", (v_kbps as f64 * 1.15).round() as u32),
                            "-bufsize".into(),
                            format!("{}k", v_kbps * 2),
                            "-deadline".into(),
                            "realtime".into(),
                            "-cpu-used".into(),
                            "5".into(),
                            "-pix_fmt".into(),
                            "yuv420p".into(),
                            "-c:a".into(),
                            "libopus".into(),
                            "-b:a".into(),
                            format!("{}k", a_kbps),
                        ]);
                    }
                    "High (1080p)" => {
                        args.extend([
                            "-vf".into(),
                            "scale=-2:'min(1080,ih)'".into(),
                            "-c:v".into(),
                            "libvpx-vp9".into(),
                            "-crf".into(),
                            "30".into(),
                            "-b:v".into(),
                            "0".into(),
                            "-deadline".into(),
                            "realtime".into(),
                            "-cpu-used".into(),
                            "4".into(),
                            "-pix_fmt".into(),
                            "yuv420p".into(),
                            "-c:a".into(),
                            "libopus".into(),
                            "-b:a".into(),
                            "128k".into(),
                        ]);
                    }
                    "Medium (720p)" => {
                        args.extend([
                            "-vf".into(),
                            "scale=-2:'min(720,ih)'".into(),
                            "-c:v".into(),
                            "libvpx-vp9".into(),
                            "-crf".into(),
                            "33".into(),
                            "-b:v".into(),
                            "0".into(),
                            "-deadline".into(),
                            "realtime".into(),
                            "-cpu-used".into(),
                            "4".into(),
                            "-pix_fmt".into(),
                            "yuv420p".into(),
                            "-c:a".into(),
                            "libopus".into(),
                            "-b:a".into(),
                            "128k".into(),
                        ]);
                    }
                    "Compressed (Small)" => {
                        args.extend([
                            "-vf".into(),
                            "scale=-2:'min(720,ih)'".into(),
                            "-c:v".into(),
                            "libvpx-vp9".into(),
                            "-crf".into(),
                            "38".into(),
                            "-b:v".into(),
                            "0".into(),
                            "-deadline".into(),
                            "realtime".into(),
                            "-cpu-used".into(),
                            "5".into(),
                            "-pix_fmt".into(),
                            "yuv420p".into(),
                            "-c:a".into(),
                            "libopus".into(),
                            "-b:a".into(),
                            "96k".into(),
                        ]);
                    }
                    _ => {
                        args.extend([
                            "-c:v".into(),
                            "libvpx-vp9".into(),
                            "-crf".into(),
                            "28".into(),
                            "-b:v".into(),
                            "0".into(),
                            "-deadline".into(),
                            "realtime".into(),
                            "-cpu-used".into(),
                            "4".into(),
                            "-pix_fmt".into(),
                            "yuv420p".into(),
                            "-c:a".into(),
                            "libopus".into(),
                            "-b:a".into(),
                            "160k".into(),
                        ]);
                    }
                }
            }
            "mp3" => {
                args.extend(["-vn".into(), "-c:a".into(), "libmp3lame".into()]);
                match quality.as_str() {
                    "Compressed (Small)" => args.extend(["-b:a".into(), "128k".into()]),
                    "Medium (720p)" => args.extend(["-b:a".into(), "192k".into()]),
                    _ => args.extend(["-q:a".into(), "2".into()]),
                }
            }
            "wav" => {
                args.extend(["-vn".into(), "-c:a".into(), "pcm_s16le".into()]);
            }
            "m4a" => {
                args.extend([
                    "-vn".into(),
                    "-c:a".into(),
                    "aac".into(),
                    "-b:a".into(),
                    "192k".into(),
                ]);
            }
            "flac" => {
                args.extend(["-vn".into(), "-c:a".into(), "flac".into()]);
            }
            "gif" => {
                args.extend([
                    "-vf".into(),
                    "fps=15,scale='min(640,iw)':-1:flags=lanczos,split[s0][s1];[s0]palettegen[p];[s1][p]paletteuse".into(),
                    "-loop".into(),
                    "0".into(),
                ]);
            }
            _ => {}
        }

        args.push(out_path_str.clone());

        let mut cmd = Command::new(&ffmpeg_bin);
        cmd.args(&args)
            .stdin(Stdio::null())
            .stdout(Stdio::null())
            .stderr(Stdio::piped());

        #[cfg(windows)]
        cmd.creation_flags(CREATE_NO_WINDOW);

        let mut child = cmd
            .spawn()
            .map_err(|e| format!("Failed to start FFmpeg: {}", e))?;

        let pid = child.id();
        pids_map.lock().unwrap().insert(id.clone(), pid);

        let mut stderr = child.stderr.take().ok_or("Failed to capture FFmpeg output")?;
        let mut total_duration: Option<f64> = if is_trimmed {
            Some((end_sec.unwrap() - start_sec.unwrap()).max(1) as f64)
        } else {
            None
        };
        let mut last_error_line = String::new();
        let mut line_buf = Vec::new();
        let mut byte_buf = [0u8; 512];

        loop {
            let n = stderr.read(&mut byte_buf).unwrap_or(0);
            if n == 0 {
                break;
            }
            for &b in &byte_buf[..n] {
                if b == b'\r' || b == b'\n' {
                    if !line_buf.is_empty() {
                        let line = String::from_utf8_lossy(&line_buf).trim().to_string();
                        line_buf.clear();

                        if !line.is_empty() {
                            last_error_line = line.clone();
                        }

                        if total_duration.is_none() && line.contains("Duration:") {
                            total_duration = extract_timestamp_after(&line, "Duration: ");
                        }

                        if line.contains("time=") {
                            if let Some(cur_secs) = extract_timestamp_after(&line, "time=") {
                                let pct = if let Some(tot) = total_duration {
                                    if tot > 0.0 {
                                        ((cur_secs / tot) * 100.0).clamp(1.0, 99.0)
                                    } else {
                                        50.0
                                    }
                                } else {
                                    50.0
                                };

                                let _ = app.emit(
                                    "convert-progress",
                                    ConvertProgress {
                                        id: id.clone(),
                                        status: "converting".to_string(),
                                        percent: pct,
                                        message: format!("{:.0}% · converting", pct),
                                        output_path: out_path_str.clone(),
                                    },
                                );
                            }
                        }
                    }
                } else {
                    line_buf.push(b);
                }
            }
        }

        let status = child.wait().map_err(|e| e.to_string())?;
        let was_active = pids_map.lock().unwrap().remove(&id).is_some();

        if !was_active {
            let _ = std::fs::remove_file(&out_path);
            let _ = app.emit(
                "convert-progress",
                ConvertProgress {
                    id,
                    status: "cancelled".to_string(),
                    percent: 0.0,
                    message: "Cancelled".to_string(),
                    output_path: String::new(),
                },
            );
        } else if status.success() {
            let output_size = std::fs::metadata(&out_path).map(|m| m.len()).unwrap_or(0);
            let size_diff = if input_size > 0 && output_size > 0 {
                format!(
                    "{} → {}",
                    format_bytes(input_size),
                    format_bytes(output_size)
                )
            } else {
                "Converted".to_string()
            };

            append_history_item(
                &app,
                HistoryItem {
                    id: id.clone(),
                    kind: "convert".to_string(),
                    title: original_name,
                    detail: format!("→ {} · {}", target_format, size_diff),
                    output_path: out_path_str.clone(),
                    timestamp_ms: now_millis(),
                },
            );

            let _ = app.emit(
                "convert-progress",
                ConvertProgress {
                    id,
                    status: "done".to_string(),
                    percent: 100.0,
                    message: format!("Done · {}", size_diff),
                    output_path: out_path_str,
                },
            );
        } else {
            let _ = app.emit(
                "convert-progress",
                ConvertProgress {
                    id,
                    status: "error".to_string(),
                    percent: 0.0,
                    message: if last_error_line.is_empty() {
                        "Conversion failed".to_string()
                    } else {
                        last_error_line
                    },
                    output_path: String::new(),
                },
            );
        }

        Ok(())
    })
        .await
        .map_err(|e| e.to_string())?
}


#[tauri::command]
pub(crate) async fn capture_video_snapshot(
    app: AppHandle,
    input_path: String,
    timestamp_sec: f64,
) -> Result<String, String> {
    let ffmpeg_bin = resolve_binary(&app, "ffmpeg");
    let settings = read_settings(&app);

    tokio::task::spawn_blocking(move || -> Result<String, String> {
        let clean_input = input_path
            .strip_prefix(r"\\?\")
            .unwrap_or(&input_path)
            .to_string();
        let in_path = PathBuf::from(&clean_input);
        if !in_path.exists() {
            return Err("Input file not found.".to_string());
        }
        let stem = in_path
            .file_stem()
            .and_then(|s| s.to_str())
            .unwrap_or("snapshot");
        let target_dir = if settings.convert_to_download_dir {
            let dl = PathBuf::from(&settings.download_dir);
            let _ = std::fs::create_dir_all(&dl);
            dl
        } else {
            in_path
                .parent()
                .map(|p| p.to_path_buf())
                .unwrap_or_else(|| PathBuf::from("."))
        };
        let ts_label = format_filename_ts(timestamp_sec.max(0.0).round() as u64);
        let out_path = unique_output_path(&target_dir, &format!("{} [{}]", stem, ts_label), "png");
        let out_str = out_path.to_string_lossy().to_string();

        let mut cmd = Command::new(&ffmpeg_bin);
        cmd.args([
            "-y",
            "-ss",
            &format!("{:.3}", timestamp_sec.max(0.0)),
            "-i",
            &clean_input,
            "-frames:v",
            "1",
            "-q:v",
            "2",
            &out_str,
        ])
        .stdin(Stdio::null())
        .stdout(Stdio::null())
        .stderr(Stdio::null());

        #[cfg(windows)]
        cmd.creation_flags(CREATE_NO_WINDOW);

        let status = cmd
            .status()
            .map_err(|e| format!("Failed to start FFmpeg: {}", e))?;
        if !status.success() || !out_path.exists() {
            return Err("Failed to capture frame snapshot.".to_string());
        }
        Ok(out_str)
    })
    .await
    .map_err(|e| e.to_string())?
}

#[tauri::command]
pub(crate) async fn export_edited_video(
    app: AppHandle,
    state: State<'_, ProcessState>,
    req: EditorExportRequest,
) -> Result<(), String> {
    let ffmpeg_bin = resolve_binary(&app, "ffmpeg");
    let ffprobe_bin = resolve_binary(&app, "ffprobe");
    let settings = read_settings(&app);
    let pids_map = state.pids.clone();

    tokio::task::spawn_blocking(move || -> Result<(), String> {
        let clean_input = req
            .input_path
            .strip_prefix(r"\\?\")
            .unwrap_or(&req.input_path)
            .to_string();
        let in_path = PathBuf::from(&clean_input);
        if !in_path.exists() {
            return Err("Input file not found.".to_string());
        }

        let original_name = in_path
            .file_name()
            .and_then(|s| s.to_str())
            .unwrap_or("video")
            .to_string();
        let stem = in_path
            .file_stem()
            .and_then(|s| s.to_str())
            .unwrap_or("edited");
        let ext = req.output_format.to_lowercase();

        let target_dir = if settings.convert_to_download_dir {
            let dl = PathBuf::from(&settings.download_dir);
            let _ = std::fs::create_dir_all(&dl);
            dl
        } else {
            in_path
                .parent()
                .map(|p| p.to_path_buf())
                .unwrap_or_else(|| PathBuf::from("."))
        };

        let out_path = unique_output_path(&target_dir, &format!("{} (edited)", stem), &ext);
        let out_path_str = out_path.to_string_lossy().to_string();

        let is_trimmed = match (req.start_sec, req.end_sec) {
            (Some(s), Some(e)) if e > s => true,
            _ => false,
        };
        let clip_dur = if is_trimmed {
            Some((req.end_sec.unwrap() - req.start_sec.unwrap()).max(0.5))
        } else {
            probe_media_duration(&ffprobe_bin, &in_path)
        };
        let speed = req.speed.clamp(0.5, 2.0);
        let extra_clips_clean: Vec<String> = req
            .extra_clips
            .iter()
            .map(|s| s.strip_prefix(r"\\?\").unwrap_or(s).trim().to_string())
            .filter(|s| !s.is_empty() && Path::new(s).is_file())
            .collect();
        let extra_clips_dur: f64 = extra_clips_clean
            .iter()
            .filter_map(|p| probe_media_duration(&ffprobe_bin, Path::new(p)))
            .sum();
        let expected_out_dur = clip_dur.map(|d| (d / speed + extra_clips_dur).max(0.5));

        let (mut vf, af, needs_reencode) = build_editor_filters(&req, expected_out_dur);
        let same_ext = in_path
            .extension()
            .and_then(|e| e.to_str())
            .map(|e| e.eq_ignore_ascii_case(&ext))
            .unwrap_or(false);
        let overlay_clean = req
            .overlay_path
            .as_deref()
            .map(|s| s.strip_prefix(r"\\?\").unwrap_or(s).trim().to_string())
            .filter(|s| !s.is_empty() && Path::new(s).is_file());
        let bg_music_clean = req
            .bg_music_path
            .as_deref()
            .map(|s| s.strip_prefix(r"\\?\").unwrap_or(s).trim().to_string())
            .filter(|s| !s.is_empty() && Path::new(s).is_file());
        let subtitle_clean = req
            .subtitle_path
            .as_deref()
            .map(|s| s.strip_prefix(r"\\?\").unwrap_or(s).trim().to_string())
            .filter(|s| !s.is_empty() && Path::new(s).is_file());
        let soft_sub_supported = subtitle_clean.is_some()
            && !req.subtitle_burn
            && (ext == "mp4" || ext == "mkv");
        let use_fast_copy = req.fast_copy && !needs_reencode && same_ext;

        let mut args: Vec<String> = vec!["-n".to_string()];
        if is_trimmed {
            let s = req.start_sec.unwrap().max(0.0);
            let len = (req.end_sec.unwrap() - s).max(0.5);
            if s > 0.0 {
                args.extend(["-ss".into(), format!("{:.3}", s)]);
            }
            args.extend(["-i".into(), clean_input]);
            args.extend(["-t".into(), format!("{:.3}", len)]);
        } else {
            args.extend(["-i".into(), clean_input]);
        }

        let mut next_input_idx: usize = 1;
        let overlay_input_idx = if let Some(ref ov_path) = overlay_clean {
            let is_gif_ov = Path::new(ov_path)
                .extension()
                .and_then(|e| e.to_str())
                .map(|e| e.eq_ignore_ascii_case("gif"))
                .unwrap_or(false);
            if is_gif_ov {
                args.extend(["-ignore_loop".into(), "0".into()]);
            }
            args.extend(["-i".into(), ov_path.clone()]);
            let idx = next_input_idx;
            next_input_idx += 1;
            Some(idx)
        } else {
            None
        };

        let bg_music_input_idx = if ext != "gif" {
            if let Some(ref mus_path) = bg_music_clean {
                args.extend(["-stream_loop".into(), "-1".into(), "-i".into(), mus_path.clone()]);
                let idx = next_input_idx;
                next_input_idx += 1;
                Some(idx)
            } else {
                None
            }
        } else {
            None
        };

        let mut extra_clip_indices = Vec::new();
        for clip_path in &extra_clips_clean {
            args.extend(["-i".into(), clip_path.clone()]);
            extra_clip_indices.push(next_input_idx);
            next_input_idx += 1;
        }

        let soft_sub_input_idx = if soft_sub_supported {
            if let Some(ref sub_path) = subtitle_clean {
                args.extend(["-i".into(), sub_path.clone()]);
                let idx = next_input_idx;
                next_input_idx += 1;
                Some(idx)
            } else {
                None
            }
        } else {
            None
        };
        let _ = next_input_idx;

        if use_fast_copy {
            args.extend(["-map".into(), "0:v?".into(), "-map".into(), "0:a?".into()]);
            if let Some(sub_idx) = soft_sub_input_idx {
                args.extend(["-map".into(), format!("{}:0", sub_idx)]);
            }
            args.extend([
                "-c:v".into(),
                "copy".into(),
                "-c:a".into(),
                "copy".into(),
                "-avoid_negative_ts".into(),
                "make_zero".into(),
            ]);
            if soft_sub_input_idx.is_some() {
                args.extend([
                    "-c:s".into(),
                    if ext == "mp4" { "mov_text".into() } else { "srt".into() },
                ]);
            }
            if ext == "mp4" {
                args.extend(["-movflags".into(), "+faststart".into()]);
            }
        } else {
            if req.subtitle_burn {
                if let Some(ref sub_path) = subtitle_clean {
                    vf.push(format!("subtitles='{}'", escape_ffmpeg_filter_path(sub_path)));
                }
            }

            if ext != "gif" {
                match req.quality.as_str() {
                    "High (1080p)" => vf.push("scale=-2:'min(1080,ih)'".to_string()),
                    "Medium (720p)" | "Compressed (Small)" => {
                        vf.push("scale=-2:'min(720,ih)'".to_string())
                    }
                    "Discord / WhatsApp (< 25 MB)" => {
                        let dur = expected_out_dur.unwrap_or(60.0).max(1.0);
                        let total_kbps = (23.0 * 8192.0) / dur;
                        let max_h = if total_kbps < 750.0 { 480 } else { 720 };
                        vf.push(format!("scale=-2:'min({},ih)'", max_h));
                    }
                    _ => {}
                }
            }

            let use_complex = overlay_input_idx.is_some()
                || bg_music_input_idx.is_some()
                || !extra_clip_indices.is_empty();

            if use_complex {
                let mut fc_parts: Vec<String> = Vec::new();
                let mut cur_v = "[0:v]".to_string();

                if !vf.is_empty() {
                    fc_parts.push(format!("{}{}[v_base]", cur_v, vf.join(",")));
                    cur_v = "[v_base]".to_string();
                } else {
                    fc_parts.push(format!("{}null[v_base]", cur_v));
                    cur_v = "[v_base]".to_string();
                }

                if let Some(ov_idx) = overlay_input_idx {
                    let scale_pct = req.overlay_scale_pct.clamp(5, 80);
                    let opacity = req.overlay_opacity.clamp(0.1, 1.0);
                    let xy = match (req.overlay_x, req.overlay_y) {
                        (Some(nx), Some(ny)) => format!(
                            "max(0\\,min(W-w\\,W*{:.4}-w/2)):max(0\\,min(H-h\\,H*{:.4}-h/2))",
                            nx.clamp(0.0, 1.0),
                            ny.clamp(0.0, 1.0)
                        ),
                        _ => overlay_xy_expr(&req.overlay_position).to_string(),
                    };
                    let enable_clause = match (req.overlay_start_sec, req.overlay_end_sec) {
                        (Some(s), Some(e)) if e > s => {
                            format!(":enable='between(t,{:.2},{:.2})'", s.max(0.0), e)
                        }
                        (Some(s), None) if s > 0.0 => format!(":enable='gte(t,{:.2})'", s),
                        _ => String::new(),
                    };
                    fc_parts.push(format!(
                        "[{}:v]{}scale2ref=w=main_w*{}/100:h=ow/mdar[ov_s][v_ovbase]",
                        ov_idx, cur_v, scale_pct
                    ));
                    if opacity < 0.99 {
                        fc_parts.push(format!(
                            "[ov_s]format=rgba,colorchannelmixer=aa={:.2}[ov_f]",
                            opacity
                        ));
                    } else {
                        fc_parts.push("[ov_s]format=rgba[ov_f]".to_string());
                    }
                    fc_parts.push(format!(
                        "[v_ovbase][ov_f]overlay={}:shortest=1{}[v_ov]",
                        xy, enable_clause
                    ));
                    cur_v = "[v_ov]".to_string();
                }

                let mut cur_a: Option<String> = if ext == "gif" || (req.mute && bg_music_input_idx.is_none()) {
                    None
                } else if let Some(mus_idx) = bg_music_input_idx {
                    let mus_vol = req.bg_music_volume.clamp(0.05, 1.5);
                    if req.bg_music_replace || req.mute {
                        fc_parts.push(format!(
                            "[{}:a]volume={:.2}[a_mus]",
                            mus_idx, mus_vol
                        ));
                        Some("[a_mus]".to_string())
                    } else {
                        let base_a = if af.is_empty() {
                            "[0:a]anull[a_orig]".to_string()
                        } else {
                            format!("[0:a]{}[a_orig]", af.join(","))
                        };
                        fc_parts.push(base_a);
                        fc_parts.push(format!("[{}:a]volume={:.2}[a_mus]", mus_idx, mus_vol));
                        fc_parts.push(
                            "[a_orig][a_mus]amix=inputs=2:duration=first:dropout_transition=2[a_mix]"
                                .to_string(),
                        );
                        Some("[a_mix]".to_string())
                    }
                } else if !af.is_empty() {
                    fc_parts.push(format!("[0:a]{}[a_proc]", af.join(",")));
                    Some("[a_proc]".to_string())
                } else {
                    Some("[0:a]".to_string())
                };

                if !extra_clip_indices.is_empty() {
                    let total_segs = 1 + extra_clip_indices.len();
                    fc_parts.push(format!("{}setsar=1[c0v]", cur_v));
                    let mut concat_inputs = if let Some(ref a_lbl) = cur_a {
                        format!("[c0v]{}", a_lbl)
                    } else {
                        "[c0v]".to_string()
                    };
                    for (i, &cidx) in extra_clip_indices.iter().enumerate() {
                        let vtag = format!("[c{}v]", i + 1);
                        fc_parts.push(format!(
                            "[{}:v][c0v]scale2ref[c{}vs][c0v_tmp{}];[c0v_tmp{}]nullsink;[c{}vs]setsar=1{}",
                            cidx,
                            i + 1,
                            i,
                            i,
                            i + 1,
                            vtag
                        ));
                        if cur_a.is_some() {
                            concat_inputs.push_str(&format!("{}[{}:a]", vtag, cidx));
                        } else {
                            concat_inputs.push_str(&vtag);
                        }
                    }
                    if cur_a.is_some() {
                        fc_parts.push(format!(
                            "{}concat=n={}:v=1:a=1[v_cat][a_cat]",
                            concat_inputs, total_segs
                        ));
                        cur_v = "[v_cat]".to_string();
                        cur_a = Some("[a_cat]".to_string());
                    } else {
                        fc_parts.push(format!(
                            "{}concat=n={}:v=1:a=0[v_cat]",
                            concat_inputs, total_segs
                        ));
                        cur_v = "[v_cat]".to_string();
                    }
                }

                if ext == "gif" {
                    fc_parts.push(format!(
                        "{}fps=15,scale='min(640,iw)':-1:flags=lanczos,split[s0][s1];[s0]palettegen[p];[s1][p]paletteuse[v_final]",
                        cur_v
                    ));
                    cur_v = "[v_final]".to_string();
                }

                args.extend([
                    "-filter_complex".into(),
                    fc_parts.join(";"),
                    "-map".into(),
                    cur_v,
                ]);
                if ext != "gif" {
                    if let Some(a_lbl) = cur_a {
                        args.extend(["-map".into(), if a_lbl == "[0:a]" { "0:a?".into() } else { a_lbl }]);
                    }
                    if bg_music_input_idx.is_some() {
                        args.push("-shortest".into());
                    }
                }
                if let Some(sub_idx) = soft_sub_input_idx {
                    args.extend(["-map".into(), format!("{}:0", sub_idx)]);
                }
            } else if ext == "gif" {
                vf.push("fps=15,scale='min(640,iw)':-1:flags=lanczos".to_string());
                let filter_str = format!(
                    "{},split[s0][s1];[s0]palettegen[p];[s1][p]paletteuse",
                    vf.join(",")
                );
                args.extend(["-vf".into(), filter_str]);
            } else {
                if !vf.is_empty() {
                    args.extend(["-vf".into(), vf.join(",")]);
                }
                if let Some(sub_idx) = soft_sub_input_idx {
                    args.extend([
                        "-map".into(),
                        "0:v?".into(),
                        "-map".into(),
                        "0:a?".into(),
                        "-map".into(),
                        format!("{}:0", sub_idx),
                    ]);
                }
            }

            if ext == "gif" {
                args.extend(["-loop".into(), "0".into()]);
            } else {
                let is_webm = ext == "webm";
                if req.quality == "Discord / WhatsApp (< 25 MB)" {
                    let dur = expected_out_dur.unwrap_or(60.0).max(1.0);
                    let total_kbps = (23.0 * 8192.0) / dur;
                    let a_kbps = if req.mute && bg_music_input_idx.is_none() {
                        0.0
                    } else if total_kbps < 320.0 {
                        64.0
                    } else {
                        96.0
                    };
                    let v_kbps = (total_kbps - a_kbps).clamp(150.0, 4500.0).round() as u32;
                    if is_webm {
                        args.extend([
                            "-c:v".into(),
                            "libvpx-vp9".into(),
                            "-b:v".into(),
                            format!("{}k", v_kbps),
                            "-deadline".into(),
                            "realtime".into(),
                            "-cpu-used".into(),
                            "5".into(),
                            "-pix_fmt".into(),
                            "yuv420p".into(),
                        ]);
                    } else {
                        args.extend([
                            "-c:v".into(),
                            "libx264".into(),
                            "-preset".into(),
                            "fast".into(),
                            "-b:v".into(),
                            format!("{}k", v_kbps),
                            "-maxrate".into(),
                            format!("{}k", (v_kbps as f64 * 1.15).round() as u32),
                            "-bufsize".into(),
                            format!("{}k", v_kbps * 2),
                            "-pix_fmt".into(),
                            "yuv420p".into(),
                        ]);
                    }
                } else if is_webm {
                    let crf = match req.quality.as_str() {
                        "High (1080p)" => "30",
                        "Medium (720p)" => "33",
                        "Compressed (Small)" => "38",
                        _ => "28",
                    };
                    args.extend([
                        "-c:v".into(),
                        "libvpx-vp9".into(),
                        "-crf".into(),
                        crf.into(),
                        "-b:v".into(),
                        "0".into(),
                        "-deadline".into(),
                        "realtime".into(),
                        "-cpu-used".into(),
                        "4".into(),
                        "-pix_fmt".into(),
                        "yuv420p".into(),
                    ]);
                } else {
                    let crf = match req.quality.as_str() {
                        "High (1080p)" => "20",
                        "Medium (720p)" => "23",
                        "Compressed (Small)" => "28",
                        _ => "19",
                    };
                    args.extend([
                        "-c:v".into(),
                        "libx264".into(),
                        "-preset".into(),
                        "fast".into(),
                        "-crf".into(),
                        crf.into(),
                        "-pix_fmt".into(),
                        "yuv420p".into(),
                    ]);
                }

                if req.mute && bg_music_input_idx.is_none() {
                    args.push("-an".into());
                } else {
                    if !use_complex && !af.is_empty() {
                        args.extend(["-af".into(), af.join(",")]);
                    }
                    if is_webm {
                        args.extend(["-c:a".into(), "libopus".into(), "-b:a".into(), "128k".into()]);
                    } else {
                        args.extend(["-c:a".into(), "aac".into(), "-b:a".into(), "192k".into()]);
                    }
                }

                if soft_sub_input_idx.is_some() {
                    args.extend([
                        "-c:s".into(),
                        if ext == "mp4" { "mov_text".into() } else { "srt".into() },
                    ]);
                }

                if ext == "mp4" {
                    args.extend(["-movflags".into(), "+faststart".into()]);
                }
            }
        }

        args.push(out_path_str.clone());

        let mut cmd = Command::new(&ffmpeg_bin);
        cmd.args(&args)
            .stdin(Stdio::null())
            .stdout(Stdio::null())
            .stderr(Stdio::piped());

        #[cfg(windows)]
        cmd.creation_flags(CREATE_NO_WINDOW);

        let mut child = cmd
            .spawn()
            .map_err(|e| format!("Failed to start FFmpeg: {}", e))?;

        let pid = child.id();
        pids_map.lock().unwrap().insert(req.id.clone(), pid);

        let mut stderr = child.stderr.take().ok_or("Failed to capture FFmpeg output")?;
        let mut last_error_line = String::new();
        let mut line_buf = Vec::new();
        let mut byte_buf = [0u8; 512];

        loop {
            let n = stderr.read(&mut byte_buf).unwrap_or(0);
            if n == 0 {
                break;
            }
            for &b in &byte_buf[..n] {
                if b == b'\r' || b == b'\n' {
                    if !line_buf.is_empty() {
                        let line = String::from_utf8_lossy(&line_buf).trim().to_string();
                        line_buf.clear();
                        if !line.is_empty() {
                            last_error_line = line.clone();
                        }
                        if line.contains("time=") {
                            if let Some(cur_secs) = extract_timestamp_after(&line, "time=") {
                                let pct = expected_out_dur
                                    .map(|tot| ((cur_secs / tot) * 100.0).clamp(1.0, 99.0))
                                    .unwrap_or(50.0);
                                let _ = app.emit(
                                    "editor-progress",
                                    ConvertProgress {
                                        id: req.id.clone(),
                                        status: "exporting".to_string(),
                                        percent: pct,
                                        message: format!("{:.0}%", pct),
                                        output_path: out_path_str.clone(),
                                    },
                                );
                            }
                        }
                    }
                } else {
                    line_buf.push(b);
                }
            }
        }

        let status = child.wait().map_err(|e| e.to_string())?;
        let was_active = pids_map.lock().unwrap().remove(&req.id).is_some();

        if !was_active {
            let _ = std::fs::remove_file(&out_path);
            let _ = app.emit(
                "editor-progress",
                ConvertProgress {
                    id: req.id,
                    status: "cancelled".to_string(),
                    percent: 0.0,
                    message: "Cancelled".to_string(),
                    output_path: String::new(),
                },
            );
        } else if status.success() {
            let out_size = std::fs::metadata(&out_path).map(|m| m.len()).unwrap_or(0);
            let done_msg = if out_size > 0 {
                format!("Done · {}", format_bytes(out_size))
            } else {
                "Done".to_string()
            };
            append_history_item(
                &app,
                HistoryItem {
                    id: req.id.clone(),
                    kind: "convert".to_string(),
                    title: format!("{} (edited)", original_name),
                    detail: format!("{} · {}", req.output_format, format_bytes(out_size)),
                    output_path: out_path_str.clone(),
                    timestamp_ms: now_millis(),
                },
            );
            let _ = app.emit(
                "editor-progress",
                ConvertProgress {
                    id: req.id,
                    status: "done".to_string(),
                    percent: 100.0,
                    message: done_msg,
                    output_path: out_path_str,
                },
            );
        } else {
            let _ = std::fs::remove_file(&out_path);
            let _ = app.emit(
                "editor-progress",
                ConvertProgress {
                    id: req.id,
                    status: "error".to_string(),
                    percent: 0.0,
                    message: if last_error_line.is_empty() {
                        "Export failed".to_string()
                    } else {
                        last_error_line
                    },
                    output_path: String::new(),
                },
            );
        }

        Ok(())
    })
    .await
    .map_err(|e| e.to_string())?
}
