use serde_json::Value;
use std::collections::BTreeSet;
use std::io::{BufRead, BufReader, Read};
use std::path::PathBuf;
use std::process::{Command, Stdio};
use std::sync::{Arc, Mutex};
use tauri::{AppHandle, Emitter, State};

#[cfg(windows)]
use std::os::windows::process::CommandExt;

use crate::commands::settings::{append_history_item, read_settings};
#[cfg(windows)]
use crate::models::CREATE_NO_WINDOW;
use crate::models::{DownloadProgress, HistoryItem, PlaylistEntry, ProcessState, VideoInfo};
use crate::services::engine_manager::resolve_binary;
use crate::services::ffmpeg::extract_timestamp_after;
use crate::services::ytdlp::{
    append_cookies_args, append_ffmpeg_location_args, append_js_runtime_args, append_proxy_args,
    build_video_format_selector, extract_entry_thumbnail, extract_subtitle_tracks, format_bytes,
    format_duration, format_filename_ts, normalize_audio_bitrate, parse_ytdlp_progress,
    read_logged_output_path, sanitize_custom_filename, sanitize_folder_name, ytdlp_title_template,
    StringExtEmpty,
};
use crate::system::{get_bin_dir, kill_pid, now_millis};

#[tauri::command]
pub(crate) async fn fetch_video_info(app: AppHandle, url: String) -> Result<VideoInfo, String> {
    let trimmed = url.trim().to_string();
    if trimmed.is_empty() {
        return Err("Please paste a valid video URL.".to_string());
    }

    let ytdlp_bin = resolve_binary(&app, "yt-dlp");
    let bin_dir = get_bin_dir(&app)?;
    let settings = read_settings(&app);

    tokio::task::spawn_blocking(move || -> Result<VideoInfo, String> {
        let mut cmd = Command::new(&ytdlp_bin);
        cmd.args(["--flat-playlist", "--dump-single-json", "--no-warnings"]);
        let mut args = Vec::new();
        append_cookies_args(&mut args, &settings);
        append_proxy_args(&mut args, &settings);
        append_js_runtime_args(&mut args, &bin_dir);
        cmd.args(args)
            .arg(&trimmed)
            .env("PYTHONUTF8", "1")
            .env("PYTHONIOENCODING", "utf-8")
            .stdin(Stdio::null());

        #[cfg(windows)]
        cmd.creation_flags(CREATE_NO_WINDOW);

        let output = cmd
            .output()
            .map_err(|e| format!("Failed to start yt-dlp: {}", e))?;

        if !output.status.success() {
            let err_msg = String::from_utf8_lossy(&output.stderr).trim().to_string();
            return Err(if err_msg.is_empty() {
                "Could not fetch video info. Check the link.".to_string()
            } else {
                err_msg.lines().last().unwrap_or(&err_msg).to_string()
            });
        }

        let raw_json = String::from_utf8_lossy(&output.stdout);
        let val: Value =
            serde_json::from_str(&raw_json).map_err(|e| format!("JSON parse error: {}", e))?;

        let is_playlist = val["_type"].as_str() == Some("playlist")
            && val["entries"].as_array().map(|a| !a.is_empty()).unwrap_or(false);

        if is_playlist {
            let title = val["title"]
                .as_str()
                .unwrap_or("Untitled Playlist")
                .to_string();

            let channel = val["channel"]
                .as_str()
                .or_else(|| val["uploader"].as_str())
                .unwrap_or("Playlist")
                .to_string();

            let raw_entries = val["entries"].as_array().unwrap();
            let mut entries = Vec::new();
            let mut total_secs: u64 = 0;

            for (i, item) in raw_entries.iter().enumerate() {
                let entry_title = item["title"].as_str().unwrap_or("Untitled Video");
                if entry_title == "[Deleted video]" || entry_title == "[Private video]" {
                    continue;
                }

                let raw_entry_url = item["webpage_url"]
                    .as_str()
                    .or_else(|| item["url"].as_str())
                    .unwrap_or("");

                let entry_url = if raw_entry_url.starts_with("http://")
                    || raw_entry_url.starts_with("https://")
                {
                    raw_entry_url.to_string()
                } else if let Some(id) = item["id"].as_str() {
                    if trimmed.contains("youtu") {
                        format!("https://www.youtube.com/watch?v={}", id)
                    } else if !raw_entry_url.is_empty() {
                        raw_entry_url.to_string()
                    } else {
                        continue;
                    }
                } else {
                    continue;
                };

                let dur_secs = item["duration"]
                    .as_f64()
                    .map(|d| d.round().max(0.0) as u64)
                    .unwrap_or(0);
                total_secs += dur_secs;

                let dur_str = if let Some(ds) = item["duration_string"].as_str() {
                    ds.to_string()
                } else if dur_secs > 0 {
                    format_duration(dur_secs)
                } else {
                    "--:--".to_string()
                };

                entries.push(PlaylistEntry {
                    index: i + 1,
                    url: entry_url,
                    title: entry_title.to_string(),
                    duration: dur_str,
                    duration_secs: dur_secs,
                    thumbnail: extract_entry_thumbnail(item),
                });
            }

            if entries.is_empty() {
                return Err("Playlist has no downloadable videos.".to_string());
            }

            let thumbnail = extract_entry_thumbnail(&val)
                .if_empty_then(|| entries.first().map(|e| e.thumbnail.clone()).unwrap_or_default());

            let duration = if total_secs > 0 {
                format!("{} videos · {}", entries.len(), format_duration(total_secs))
            } else {
                format!("{} videos", entries.len())
            };

            return Ok(VideoInfo {
                url: trimmed,
                title,
                channel,
                duration,
                duration_secs: 0,
                thumbnail,
                qualities: vec![
                    "1080p".to_string(),
                    "720p".to_string(),
                    "480p".to_string(),
                    "360p".to_string(),
                    "Best".to_string(),
                ],
                subtitles: Vec::new(),
                is_playlist: true,
                entries,
            });
        }

        let title = val["title"]
            .as_str()
            .unwrap_or("Untitled Video")
            .to_string();

        let channel = val["channel"]
            .as_str()
            .or_else(|| val["uploader"].as_str())
            .unwrap_or("Unknown Channel")
            .to_string();

        let duration_secs = val["duration"]
            .as_f64()
            .map(|d| d.round().max(0.0) as u64)
            .unwrap_or(0);

        let duration = if let Some(ds) = val["duration_string"].as_str() {
            ds.to_string()
        } else if duration_secs > 0 {
            format_duration(duration_secs)
        } else {
            "Live / N/A".to_string()
        };

        let thumbnail = extract_entry_thumbnail(&val);

        let mut heights = BTreeSet::new();
        if let Some(formats) = val["formats"].as_array() {
            for f in formats {
                if let Some(h) = f["height"].as_u64() {
                    if h >= 144 {
                        heights.insert(h);
                    }
                }
            }
        }

        let mut qualities: Vec<String> = heights.into_iter().rev().map(|h| format!("{}p", h)).collect();
        if qualities.is_empty() {
            qualities.push("Best".to_string());
        }

        let subtitles = extract_subtitle_tracks(&val);

        Ok(VideoInfo {
            url: trimmed,
            title,
            channel,
            duration,
            duration_secs,
            thumbnail,
            qualities,
            subtitles,
            is_playlist: false,
            entries: Vec::new(),
        })
    })
        .await
        .map_err(|e| e.to_string())?
}


#[tauri::command]
pub(crate) async fn start_download(
    app: AppHandle,
    state: State<'_, ProcessState>,
    id: String,
    url: String,
    title: String,
    custom_filename: Option<String>,
    mode: String,
    quality: String,
    format: String,
    start_sec: Option<u64>,
    end_sec: Option<u64>,
    subtitle_lang: Option<String>,
    subtitle_auto: Option<bool>,
    audio_bitrate: Option<String>,
    playlist_folder: Option<String>,
    playlist_index: Option<usize>,
) -> Result<(), String> {
    let ytdlp_bin = resolve_binary(&app, "yt-dlp");
    let bin_dir = get_bin_dir(&app)?;
    let settings = read_settings(&app);
    let base_downloads_dir = PathBuf::from(&settings.download_dir);
    let target_dir = match playlist_folder
        .as_deref()
        .map(str::trim)
        .filter(|s| !s.is_empty())
    {
        Some(folder) => base_downloads_dir.join(sanitize_folder_name(folder)),
        None => base_downloads_dir,
    };
    let sponsorblock_enabled = settings.sponsorblock_enabled;
    let sponsorblock_mode = settings.sponsorblock_mode.clone();
    let sponsorblock_categories = settings.sponsorblock_categories.clone();
    let rate_limit_enabled = settings.rate_limit_enabled;
    let rate_limit = settings.rate_limit.clone();
    let embed_metadata = settings.embed_metadata;
    let filename_template = settings.filename_template.clone();
    std::fs::create_dir_all(&target_dir).map_err(|e| e.to_string())?;
    let pids_map = state.pids.clone();

    tokio::task::spawn_blocking(move || -> Result<(), String> {
        let safe_id: String = id
            .chars()
            .map(|c| {
                if c.is_ascii_alphanumeric() || c == '-' || c == '_' {
                    c
                } else {
                    '_'
                }
            })
            .collect();
        let ts = now_millis();
        let filepath_log = std::env::temp_dir().join(format!(
            "vidra_dl_{}_{}_{}.txt",
            std::process::id(),
            safe_id,
            ts
        ));
        let job_temp_dir = std::env::temp_dir().join(format!(
            "vidra_job_{}_{}_{}",
            std::process::id(),
            safe_id,
            ts
        ));
        let _ = std::fs::create_dir_all(&job_temp_dir);
        struct TempDirGuard(PathBuf);
        impl Drop for TempDirGuard {
            fn drop(&mut self) {
                let _ = std::fs::remove_dir_all(&self.0);
            }
        }
        let _temp_dir_guard = TempDirGuard(job_temp_dir.clone());

        let is_trimmed = match (start_sec, end_sec) {
            (Some(s), Some(e)) if e > s => true,
            _ => false,
        };

        let index_prefix = match playlist_index {
            Some(idx) if idx > 0 => format!("{:02} - ", idx),
            _ => String::new(),
        };

        let title_tpl = custom_filename
            .as_deref()
            .and_then(sanitize_custom_filename)
            .unwrap_or_else(|| ytdlp_title_template(&filename_template).to_string());
        let output_template = if is_trimmed {
            format!(
                "{}{} [{}-{}].%(ext)s",
                index_prefix,
                title_tpl,
                format_filename_ts(start_sec.unwrap()),
                format_filename_ts(end_sec.unwrap())
            )
        } else {
            format!("{}{}.%(ext)s", index_prefix, title_tpl)
        };

        let mut args: Vec<String> = vec![
            "--newline".to_string(),
            "--progress".to_string(),
            "--no-color".to_string(),
            "--encoding".to_string(),
            "utf-8".to_string(),
            "--no-playlist".to_string(),
            "--windows-filenames".to_string(),
            "--trim-filenames".to_string(),
            "180".to_string(),
            "--no-mtime".to_string(),
            "-P".to_string(),
            target_dir.to_string_lossy().to_string(),
            "-P".to_string(),
            format!("temp:{}", job_temp_dir.to_string_lossy()),
            "-o".to_string(),
            output_template,
            "--print-to-file".to_string(),
            "after_move:filepath".to_string(),
            filepath_log.to_string_lossy().to_string(),
        ];

        append_ffmpeg_location_args(&mut args, &bin_dir);

        if is_trimmed {
            let s = start_sec.unwrap();
            let e = end_sec.unwrap();
            args.push("--download-sections".to_string());
            args.push(format!("*{}-{}", format_duration(s), format_duration(e)));
            args.push("--force-keyframes-at-cuts".to_string());
        }

        if sponsorblock_enabled {
            if sponsorblock_mode == "mark" {
                args.push("--sponsorblock-mark".to_string());
                args.push(sponsorblock_categories);
            } else if !is_trimmed {
                args.push("--sponsorblock-remove".to_string());
                args.push(sponsorblock_categories);
            }
        }

        if mode != "audio" {
            if let Some(sub_code) = subtitle_lang
                .as_deref()
                .map(str::trim)
                .filter(|s| !s.is_empty())
            {
                if subtitle_auto.unwrap_or(false) {
                    args.push("--write-auto-subs".to_string());
                } else {
                    args.push("--write-subs".to_string());
                }
                args.push("--sub-langs".to_string());
                args.push(sub_code.to_string());
                args.push("--sub-format".to_string());
                args.push("vtt/srt/best".to_string());
                args.push("--sleep-subtitles".to_string());
                args.push("2".to_string());
                args.push("--embed-subs".to_string());
            }
        }

        append_cookies_args(&mut args, &settings);
        append_proxy_args(&mut args, &settings);

        if settings.concurrent_fragments > 1 {
            args.push("--concurrent-fragments".to_string());
            args.push(settings.concurrent_fragments.to_string());
        }

        if rate_limit_enabled && !rate_limit.is_empty() && rate_limit != "unlimited" {
            args.push("--limit-rate".to_string());
            args.push(rate_limit);
        }

        if embed_metadata {
            args.push("--embed-metadata".to_string());
            if !format.eq_ignore_ascii_case("wav") && !format.eq_ignore_ascii_case("webm") {
                args.push("--embed-thumbnail".to_string());
            }
        }

        if mode == "audio" {
            args.push("-x".to_string());
            args.push("--audio-format".to_string());
            args.push(format.to_lowercase());
            args.push("--audio-quality".to_string());
            args.push(normalize_audio_bitrate(audio_bitrate.as_deref()));
        } else {
            let fmt_selector = build_video_format_selector(&quality, &settings.preferred_codec);
            args.push("-f".to_string());
            args.push(fmt_selector);
            args.push("--merge-output-format".to_string());
            args.push(format.to_lowercase());
        }

        append_js_runtime_args(&mut args, &bin_dir);
        args.push(url);

        let mut cmd = Command::new(&ytdlp_bin);
        cmd.args(&args)
            .current_dir(&target_dir)
            .env("PYTHONUTF8", "1")
            .env("PYTHONIOENCODING", "utf-8")
            .stdin(Stdio::null())
            .stdout(Stdio::piped())
            .stderr(Stdio::piped());

        #[cfg(windows)]
        cmd.creation_flags(CREATE_NO_WINDOW);

        let mut child = cmd
            .spawn()
            .map_err(|e| format!("Failed to spawn yt-dlp: {}", e))?;

        let pid = child.id();
        pids_map.lock().unwrap().insert(id.clone(), pid);

        let stdout = child.stdout.take().ok_or("Failed to capture stdout")?;
        let mut stderr = child.stderr.take().ok_or("Failed to capture stderr")?;

        let clip_duration = if is_trimmed {
            end_sec.unwrap().saturating_sub(start_sec.unwrap()).max(1) as f64
        } else {
            0.0
        };

        let stderr_collector = Arc::new(Mutex::new(String::new()));
        let stderr_clone = stderr_collector.clone();
        let app_stderr = app.clone();
        let id_stderr = id.clone();

        std::thread::spawn(move || {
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
                                if is_trimmed && line.contains("time=") && clip_duration > 0.0 {
                                    if let Some(cur_secs) = extract_timestamp_after(&line, "time=") {
                                        let pct = ((cur_secs / clip_duration) * 100.0).clamp(1.0, 98.0);
                                        let _ = app_stderr.emit(
                                            "download-progress",
                                            DownloadProgress {
                                                id: id_stderr.clone(),
                                                status: "downloading".to_string(),
                                                percent: pct,
                                                speed: String::new(),
                                                eta: String::new(),
                                                message: format!("{:.0}%", pct),
                                                output_path: String::new(),
                                            },
                                        );
                                    }
                                } else {
                                    let mut buf = stderr_clone.lock().unwrap();
                                    *buf = line;
                                }
                            }
                        }
                    } else {
                        line_buf.push(b);
                    }
                }
            }
        });

        let reader = BufReader::new(stdout);
        for line in reader.lines().map_while(Result::ok) {
            let trimmed = line.trim();
            if let Some((percent, speed, eta, size_label)) = parse_ytdlp_progress(trimmed) {
                let mut parts = vec![format!("{:.0}%", percent)];
                if !size_label.is_empty() {
                    parts.push(size_label);
                }
                if !speed.is_empty() && speed != "Unknown" {
                    parts.push(speed.clone());
                }
                if !eta.is_empty() && eta != "Unknown" {
                    parts.push(format!("{} left", eta));
                }

                let _ = app.emit(
                    "download-progress",
                    DownloadProgress {
                        id: id.clone(),
                        status: "downloading".to_string(),
                        percent,
                        speed,
                        eta,
                        message: parts.join(" · "),
                        output_path: String::new(),
                    },
                );
            } else if trimmed.starts_with("[youtube]") || trimmed.starts_with("[info]") {
                let _ = app.emit(
                    "download-progress",
                    DownloadProgress {
                        id: id.clone(),
                        status: "downloading".to_string(),
                        percent: 2.0,
                        speed: String::new(),
                        eta: String::new(),
                        message: "Resolving video streams...".to_string(),
                        output_path: String::new(),
                    },
                );
            } else if trimmed.starts_with("[SponsorBlock]") {
                let _ = app.emit(
                    "download-progress",
                    DownloadProgress {
                        id: id.clone(),
                        status: "processing".to_string(),
                        percent: 96.0,
                        speed: String::new(),
                        eta: String::new(),
                        message: "Checking SponsorBlock segments...".to_string(),
                        output_path: String::new(),
                    },
                );
            } else if trimmed.starts_with("[ModifyChapters]") {
                let _ = app.emit(
                    "download-progress",
                    DownloadProgress {
                        id: id.clone(),
                        status: "processing".to_string(),
                        percent: 97.0,
                        speed: String::new(),
                        eta: String::new(),
                        message: "Cutting sponsor segments...".to_string(),
                        output_path: String::new(),
                    },
                );
            } else if trimmed.starts_with("[EmbedSubtitle]") {
                let _ = app.emit(
                    "download-progress",
                    DownloadProgress {
                        id: id.clone(),
                        status: "processing".to_string(),
                        percent: 98.0,
                        speed: String::new(),
                        eta: String::new(),
                        message: "Embedding subtitles...".to_string(),
                        output_path: String::new(),
                    },
                );
            } else if trimmed.starts_with("[Metadata]") || trimmed.starts_with("[EmbedThumbnail]") {
                let _ = app.emit(
                    "download-progress",
                    DownloadProgress {
                        id: id.clone(),
                        status: "processing".to_string(),
                        percent: 99.0,
                        speed: String::new(),
                        eta: String::new(),
                        message: "Embedding metadata & cover art...".to_string(),
                        output_path: String::new(),
                    },
                );
            } else if trimmed.starts_with("[Merger]") || trimmed.starts_with("[ExtractAudio]") {
                let _ = app.emit(
                    "download-progress",
                    DownloadProgress {
                        id: id.clone(),
                        status: "processing".to_string(),
                        percent: 99.0,
                        speed: String::new(),
                        eta: String::new(),
                        message: "Merging & converting with FFmpeg...".to_string(),
                        output_path: String::new(),
                    },
                );
            }
        }

        let status = child.wait().map_err(|e| e.to_string())?;
        let was_active = pids_map.lock().unwrap().remove(&id).is_some();

        if !was_active {
            let _ = std::fs::remove_file(&filepath_log);
            let _ = app.emit(
                "download-progress",
                DownloadProgress {
                    id,
                    status: "cancelled".to_string(),
                    percent: 0.0,
                    speed: String::new(),
                    eta: String::new(),
                    message: "Cancelled".to_string(),
                    output_path: String::new(),
                },
            );
        } else if status.success() {
            let saved_path = read_logged_output_path(&filepath_log, &target_dir);
            let saved_path_str = saved_path.to_string_lossy().to_string();

            let size_label = std::fs::metadata(&saved_path)
                .ok()
                .filter(|m| m.is_file() && m.len() > 0)
                .map(|m| format!(" · {}", format_bytes(m.len())))
                .unwrap_or_default();

            let range_suffix = if is_trimmed {
                format!(
                    " · {}-{}",
                    format_duration(start_sec.unwrap()),
                    format_duration(end_sec.unwrap())
                )
            } else {
                String::new()
            };

            let badge = if mode == "audio" {
                format!("{}{}{}", format, range_suffix, size_label)
            } else {
                format!("{} {}{}{}", quality, format, range_suffix, size_label)
            };

            append_history_item(
                &app,
                HistoryItem {
                    id: id.clone(),
                    kind: "download".to_string(),
                    title,
                    detail: badge,
                    output_path: saved_path_str.clone(),
                    timestamp_ms: now_millis(),
                },
            );

            let _ = app.emit(
                "download-progress",
                DownloadProgress {
                    id,
                    status: "done".to_string(),
                    percent: 100.0,
                    speed: String::new(),
                    eta: String::new(),
                    message: "Done · saved to folder".to_string(),
                    output_path: saved_path_str,
                },
            );
        } else {
            let _ = std::fs::remove_file(&filepath_log);
            let last_err = stderr_collector.lock().unwrap().clone();
            let _ = app.emit(
                "download-progress",
                DownloadProgress {
                    id,
                    status: "error".to_string(),
                    percent: 0.0,
                    speed: String::new(),
                    eta: String::new(),
                    message: if last_err.is_empty() {
                        "Download failed".to_string()
                    } else {
                        last_err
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
pub(crate) async fn read_text_file(path: String) -> Result<String, String> {
    let clean = path.strip_prefix(r"\\?\").unwrap_or(&path).to_string();
    tokio::task::spawn_blocking(move || {
        std::fs::read_to_string(&clean).map_err(|e| e.to_string())
    })
    .await
    .map_err(|e| e.to_string())?
}


#[tauri::command]
pub(crate) fn cancel_task(state: State<'_, ProcessState>, id: String) -> Result<(), String> {
    if let Some(pid) = state.pids.lock().unwrap().remove(&id) {
        kill_pid(pid);
    }
    Ok(())
}
