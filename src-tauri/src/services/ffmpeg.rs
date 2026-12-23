use std::path::Path;
use std::process::{Command, Stdio};

#[cfg(windows)]
use std::os::windows::process::CommandExt;

#[cfg(windows)]
use crate::models::CREATE_NO_WINDOW;
use crate::models::EditorExportRequest;

pub(crate) fn parse_ffmpeg_timestamp(ts: &str) -> Option<f64> {
    let parts: Vec<&str> = ts.trim().split(':').collect();
    if parts.len() != 3 {
        return None;
    }
    let hrs = parts[0].parse::<f64>().ok()?;
    let mins = parts[1].parse::<f64>().ok()?;
    let secs = parts[2].parse::<f64>().ok()?;
    let total = hrs * 3600.0 + mins * 60.0 + secs;
    if total >= 0.0 {
        Some(total)
    } else {
        None
    }
}

pub(crate) fn extract_timestamp_after(line: &str, marker: &str) -> Option<f64> {
    let idx = line.find(marker)?;
    let rest = &line[idx + marker.len()..];
    let token = rest.split([' ', ',']).next()?;
    parse_ffmpeg_timestamp(token)
}

pub(crate) fn probe_media_duration(ffprobe_bin: &Path, input_path: &Path) -> Option<f64> {
    let mut cmd = Command::new(ffprobe_bin);
    cmd.args([
        "-v",
        "error",
        "-show_entries",
        "format=duration",
        "-of",
        "default=noprint_wrappers=1:nokey=1",
    ])
    .arg(input_path)
    .stdin(Stdio::null());

    #[cfg(windows)]
    cmd.creation_flags(CREATE_NO_WINDOW);

    let output = cmd.output().ok()?;
    if !output.status.success() {
        return None;
    }
    let text = String::from_utf8_lossy(&output.stdout);
    let secs = text.trim().parse::<f64>().ok()?;
    if secs.is_finite() && secs > 0.0 {
        Some(secs)
    } else {
        None
    }
}


pub(crate) fn escape_ffmpeg_filter_path(path: &str) -> String {
    path.replace('\\', "/")
        .replace(':', r"\:")
        .replace('\'', r"\'")
        .replace('[', r"\[")
        .replace(']', r"\]")
}

pub(crate) fn escape_ffmpeg_drawtext(text: &str) -> String {
    text.replace('\\', r"\\")
        .replace(':', r"\:")
        .replace('\'', r"\'")
        .replace('%', r"\%")
}

pub(crate) fn overlay_xy_expr(position: &str) -> &'static str {
    match position {
        "top-left" => "20:20",
        "top-right" => "W-w-20:20",
        "bottom-left" => "20:H-h-20",
        "center" => "(W-w)/2:(H-h)/2",
        _ => "W-w-20:H-h-20",
    }
}

pub(crate) fn text_xy_expr(position: &str) -> &'static str {
    match position {
        "top" => "x=(w-text_w)/2:y=36",
        "center" => "x=(w-text_w)/2:y=(h-text_h)/2",
        _ => "x=(w-text_w)/2:y=h-text_h-44",
    }
}

pub(crate) fn sanitize_drawtext_color(color: &str) -> &'static str {
    match color.trim().to_lowercase().as_str() {
        "yellow" | "#facc15" => "#facc15",
        "red" | "#ef4444" => "#ef4444",
        "cyan" | "#22d3ee" => "#22d3ee",
        "black" | "#000000" => "#000000",
        _ => "#ffffff",
    }
}


pub(crate) fn build_editor_filters(
    req: &EditorExportRequest,
    expected_out_dur: Option<f64>,
) -> (Vec<String>, Vec<String>, bool) {
    let mut vf = Vec::new();
    let mut af = Vec::new();

    match req.aspect_ratio.as_str() {
        "9:16" => vf.push("crop='min(iw,ih*9/16)':'min(ih,iw*16/9)'".to_string()),
        "16:9" => vf.push("crop='min(iw,ih*16/9)':'min(ih,iw*9/16)'".to_string()),
        "1:1" => vf.push("crop='min(iw,ih)':'min(iw,ih)'".to_string()),
        "4:3" => vf.push("crop='min(iw,ih*4/3)':'min(ih,iw*3/4)'".to_string()),
        _ => {}
    }

    match req.rotate_deg % 360 {
        90 => vf.push("transpose=1".to_string()),
        180 => vf.push("transpose=1,transpose=1".to_string()),
        270 => vf.push("transpose=2".to_string()),
        _ => {}
    }

    if req.flip_h {
        vf.push("hflip".to_string());
    }
    if req.flip_v {
        vf.push("vflip".to_string());
    }

    if req.stabilize {
        vf.push("deshake".to_string());
    }

    match req.color_preset.as_str() {
        "bw" => vf.push("hue=s=0".to_string()),
        "sepia" => vf.push("colorchannelmixer=.393:.769:.189:0:.349:.686:.168:0:.272:.534:.131".to_string()),
        "vivid" => vf.push("eq=contrast=1.12:saturation=1.35".to_string()),
        "warm" => vf.push("colorbalance=rs=0.08:gs=0.02:bs=-0.08".to_string()),
        _ => {}
    }

    let br = req.brightness.clamp(-0.5, 0.5);
    let ct = req.contrast.clamp(0.5, 1.8);
    let sat = req.saturation.clamp(0.0, 2.0);
    if br.abs() >= 0.01 || (ct - 1.0).abs() >= 0.01 || (sat - 1.0).abs() >= 0.01 {
        vf.push(format!("eq=brightness={:.2}:contrast={:.2}:saturation={:.2}", br, ct, sat));
    }

    let blur = req.blur.clamp(0.0, 12.0);
    if blur >= 0.5 {
        vf.push(format!("gblur=sigma={:.1}", blur));
    }

    let trimmed_text = req.text_content.trim();
    if !trimmed_text.is_empty() {
        let size = req.text_size.clamp(16, 96);
        let color = sanitize_drawtext_color(&req.text_color);
        let pos = match (req.text_x, req.text_y) {
            (Some(nx), Some(ny)) => format!(
                "x=max(0\\,min(w-text_w\\,w*{:.4}-text_w/2)):y=max(0\\,min(h-text_h\\,h*{:.4}-text_h/2))",
                nx.clamp(0.0, 1.0),
                ny.clamp(0.0, 1.0)
            ),
            _ => text_xy_expr(&req.text_position).to_string(),
        };
        vf.push(format!(
            "drawtext=text='{}':fontsize={}:fontcolor={}:borderw=2:bordercolor=black@0.75:{}",
            escape_ffmpeg_drawtext(trimmed_text),
            size,
            color,
            pos
        ));
    }

    let speed = req.speed.clamp(0.5, 2.0);
    let speed_changed = (speed - 1.0).abs() >= 0.01;
    if speed_changed {
        vf.push(format!("setpts={:.4}*PTS", 1.0 / speed));
        af.push(format!("atempo={:.2}", speed));
    }

    if req.reverse {
        vf.push("reverse".to_string());
        af.push("areverse".to_string());
    }

    let fade_in = req.fade_in_sec.clamp(0.0, 5.0);
    if fade_in >= 0.1 {
        vf.push(format!("fade=t=in:st=0:d={:.2}", fade_in));
        af.push(format!("afade=t=in:st=0:d={:.2}", fade_in));
    }

    let fade_out = req.fade_out_sec.clamp(0.0, 5.0);
    if fade_out >= 0.1 {
        if let Some(dur) = expected_out_dur {
            let st = (dur - fade_out).max(0.0);
            vf.push(format!("fade=t=out:st={:.2}:d={:.2}", st, fade_out));
            af.push(format!("afade=t=out:st={:.2}:d={:.2}", st, fade_out));
        }
    }

    let volume = req.volume.clamp(0.0, 2.0);
    let volume_changed = !req.mute && (volume - 1.0).abs() >= 0.01;
    if volume_changed {
        af.push(format!("volume={:.2}", volume));
    }

    if req.normalize_audio && !req.mute {
        af.push("loudnorm=I=-16:TP=-1.5:LRA=11".to_string());
    }

    let has_overlay = req
        .overlay_path
        .as_deref()
        .map(str::trim)
        .filter(|s| !s.is_empty())
        .is_some();
    let has_bg_music = req
        .bg_music_path
        .as_deref()
        .map(str::trim)
        .filter(|s| !s.is_empty())
        .is_some();
    let has_extra_clips = req.extra_clips.iter().any(|c| !c.trim().is_empty());
    let has_burn_sub = req.subtitle_burn
        && req
            .subtitle_path
            .as_deref()
            .map(str::trim)
            .filter(|s| !s.is_empty())
            .is_some();

    let needs_reencode = !vf.is_empty()
        || !af.is_empty()
        || req.mute
        || has_overlay
        || has_bg_music
        || has_extra_clips
        || has_burn_sub
        || req.output_format.eq_ignore_ascii_case("gif");

    (vf, af, needs_reencode)
}
