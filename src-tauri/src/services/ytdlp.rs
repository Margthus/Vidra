use serde_json::Value;
use std::collections::BTreeSet;
use std::path::{Path, PathBuf};

use crate::models::{AppSettings, SubtitleTrack};
use crate::services::engine_manager::platform_bin_name;

pub(crate) fn normalize_audio_bitrate(val: Option<&str>) -> String {
    match val.map(str::trim).unwrap_or("") {
        "320K" | "320k" => "320K".to_string(),
        "256K" | "256k" => "256K".to_string(),
        "192K" | "192k" => "192K".to_string(),
        "128K" | "128k" => "128K".to_string(),
        _ => "0".to_string(),
    }
}

pub(crate) fn build_video_format_selector(quality: &str, preferred_codec: &str) -> String {
    let codec_filter = match preferred_codec {
        "h264" => Some("[vcodec^=avc]"),
        "vp9" => Some("[vcodec^=vp9]"),
        "av1" => Some("[vcodec^=av01]"),
        _ => None,
    };

    if let Some(h_str) = quality.strip_suffix('p') {
        if let Ok(h) = h_str.parse::<u32>() {
            return match codec_filter {
                Some("[vcodec^=avc]") => format!(
                    "bestvideo[height<={}][vcodec^=avc]+bestaudio[acodec^=mp4a]/bestvideo[height<={}][vcodec^=avc]+bestaudio/bestvideo[height<={}]+bestaudio/best[height<={}]/best",
                    h, h, h, h
                ),
                Some(cf) => format!(
                    "bestvideo[height<={}]{}+bestaudio/bestvideo[height<={}]+bestaudio/best[height<={}]/best",
                    h, cf, h, h
                ),
                None => format!(
                    "bestvideo[height<={}]+bestaudio/best[height<={}]/best",
                    h, h
                ),
            };
        }
    }

    match codec_filter {
        Some("[vcodec^=avc]") => {
            "bestvideo[vcodec^=avc]+bestaudio[acodec^=mp4a]/bestvideo[vcodec^=avc]+bestaudio/bestvideo+bestaudio/best"
                .to_string()
        }
        Some(cf) => format!("bestvideo{}+bestaudio/bestvideo+bestaudio/best", cf),
        None => "bestvideo+bestaudio/best".to_string(),
    }
}

pub(crate) fn append_proxy_args(args: &mut Vec<String>, settings: &AppSettings) {
    let trimmed = settings.proxy_url.trim();
    if !trimmed.is_empty() {
        args.push("--proxy".to_string());
        args.push(trimmed.to_string());
    }
}


pub(crate) fn append_cookies_args(args: &mut Vec<String>, settings: &AppSettings) {
    match settings.cookies_source.as_str() {
        "firefox" => {
            args.push("--cookies-from-browser".to_string());
            args.push("firefox".to_string());
        }
        "file" => {
            let trimmed = settings.cookies_file.trim();
            if !trimmed.is_empty() && Path::new(trimmed).is_file() {
                args.push("--cookies".to_string());
                args.push(trimmed.to_string());
            }
        }
        _ => {}
    }
}


pub(crate) fn ytdlp_title_template(template_id: &str) -> &'static str {
    match template_id {
        "channel_title" => "%(uploader,channel)s - %(title)s",
        "date_title" => "%(upload_date>%Y-%m-%d)s - %(title)s",
        _ => "%(title)s",
    }
}


pub(crate) fn append_js_runtime_args(args: &mut Vec<String>, bin_dir: &Path) {
    let deno_bin = bin_dir.join(platform_bin_name("deno"));
    if deno_bin.exists() {
        args.push("--js-runtimes".to_string());
        args.push(format!("deno:{}", bin_dir.to_string_lossy()));
    }
}

pub(crate) fn append_ffmpeg_location_args(args: &mut Vec<String>, bin_dir: &Path) {
    let ffmpeg_bin = bin_dir.join(platform_bin_name("ffmpeg"));
    if ffmpeg_bin.exists() {
        args.push("--ffmpeg-location".to_string());
        args.push(bin_dir.to_string_lossy().to_string());
    }
}


pub(crate) fn format_duration(seconds: u64) -> String {
    let hrs = seconds / 3600;
    let mins = (seconds % 3600) / 60;
    let secs = seconds % 60;
    if hrs > 0 {
        format!("{}:{:02}:{:02}", hrs, mins, secs)
    } else {
        format!("{:02}:{:02}", mins, secs)
    }
}

pub(crate) fn format_filename_ts(seconds: u64) -> String {
    let hrs = seconds / 3600;
    let mins = (seconds % 3600) / 60;
    let secs = seconds % 60;
    if hrs > 0 {
        format!("{}h{:02}m{:02}s", hrs, mins, secs)
    } else {
        format!("{:02}m{:02}s", mins, secs)
    }
}

pub(crate) fn format_bytes(bytes: u64) -> String {
    const MB: f64 = 1024.0 * 1024.0;
    const GB: f64 = MB * 1024.0;
    let b = bytes as f64;
    if b >= GB {
        format!("{:.2} GB", b / GB)
    } else if b >= MB {
        format!("{:.1} MB", b / MB)
    } else {
        format!("{:.0} KB", b / 1024.0)
    }
}

pub(crate) fn parse_size_value(value: &str) -> Option<(u64, String)> {
    let digits = value
        .chars()
        .take_while(|ch| ch.is_ascii_digit() || *ch == '.')
        .collect::<String>();
    let amount = digits.parse::<f64>().ok()?;
    let unit = value[digits.len()..].trim().to_uppercase();
    let bytes = match unit.as_str() {
        "B" => amount,
        "KB" | "KIB" => amount * 1024.0,
        "MB" | "MIB" => amount * 1024.0 * 1024.0,
        "GB" | "GIB" => amount * 1024.0 * 1024.0 * 1024.0,
        "TB" | "TIB" => amount * 1024.0 * 1024.0 * 1024.0 * 1024.0,
        _ => return None,
    };
    Some((bytes as u64, unit))
}

pub(crate) fn sanitize_folder_name(name: &str) -> String {
    let cleaned: String = name
        .chars()
        .map(|c| match c {
            '<' | '>' | ':' | '"' | '/' | '\\' | '|' | '?' | '*' => '_',
            c if c.is_control() => '_',
            c => c,
        })
        .collect();
    let trimmed = cleaned.trim().trim_end_matches('.').trim();
    if trimmed.is_empty() {
        "Playlist".to_string()
    } else {
        trimmed.chars().take(120).collect()
    }
}

pub(crate) fn extract_entry_thumbnail(entry: &Value) -> String {
    if let Some(t) = entry["thumbnail"].as_str() {
        if !t.is_empty() {
            return t.to_string();
        }
    }
    if let Some(thumbs) = entry["thumbnails"].as_array() {
        if let Some(last) = thumbs.last() {
            if let Some(u) = last["url"].as_str() {
                return u.to_string();
            }
        }
    }
    String::new()
}

pub(crate) trait StringExtEmpty {
    fn if_empty_then<F: FnOnce() -> String>(self, f: F) -> String;
}

impl StringExtEmpty for String {
    fn if_empty_then<F: FnOnce() -> String>(self, f: F) -> String {
        if self.is_empty() {
            f()
        } else {
            self
        }
    }
}

pub(crate) fn extract_subtitle_tracks(val: &Value) -> Vec<SubtitleTrack> {
    let mut tracks = Vec::new();
    let mut seen_manual = BTreeSet::new();

    if let Some(subs) = val["subtitles"].as_object() {
        for (code, entries) in subs {
            if code == "live_chat" {
                continue;
            }
            let name = entries
                .as_array()
                .and_then(|arr| arr.iter().find_map(|e| e["name"].as_str()))
                .filter(|s| !s.trim().is_empty())
                .unwrap_or(code.as_str());
            seen_manual.insert(code.clone());
            tracks.push(SubtitleTrack {
                code: code.clone(),
                label: name.to_string(),
                is_auto: false,
            });
        }
    }

    if let Some(autos) = val["automatic_captions"].as_object() {
        for (code, entries) in autos {
            if code == "live_chat" || seen_manual.contains(code) {
                continue;
            }
            let is_translated = entries
                .as_array()
                .map(|arr| {
                    arr.iter()
                        .any(|e| e["url"].as_str().unwrap_or("").contains("tlang="))
                })
                .unwrap_or(false);
            if is_translated {
                continue;
            }
            let name = entries
                .as_array()
                .and_then(|arr| arr.iter().find_map(|e| e["name"].as_str()))
                .filter(|s| !s.trim().is_empty())
                .unwrap_or(code.as_str());
            tracks.push(SubtitleTrack {
                code: code.clone(),
                label: format!("{} (Auto)", name),
                is_auto: true,
            });
        }
    }

    let priority = |t: &SubtitleTrack| -> (u8, u8, String) {
        let auto_rank = if t.is_auto { 1 } else { 0 };
        let lang_rank = match t.code.as_str() {
            "tr" | "tr-orig" => 0,
            "en" | "en-orig" | "en-US" | "en-GB" => 1,
            "de" | "es" | "fr" => 2,
            _ => 3,
        };
        (auto_rank, lang_rank, t.label.to_lowercase())
    };
    tracks.sort_by_key(priority);
    tracks
}


pub(crate) fn parse_ytdlp_progress(line: &str) -> Option<(f64, String, String, String)> {
    let trimmed = line.trim();
    if !trimmed.starts_with("[download]") || !trimmed.contains('%') {
        return None;
    }

    let mut parts = trimmed.splitn(2, '%');
    let before_pct = parts.next()?;
    let after_pct = parts.next().unwrap_or("");
    let pct_str = before_pct.split_whitespace().last()?;
    let percent = pct_str.parse::<f64>().ok()?;

    let size_label = if let Some(after_of) = after_pct.trim().strip_prefix("of ") {
        let size_text = after_of.trim().trim_start_matches('~').trim();
        let total_size = size_text.split_whitespace().next().unwrap_or("");
        if let Some((total_bytes, _unit)) = parse_size_value(total_size) {
            let downloaded_bytes = ((percent.clamp(0.0, 100.0) / 100.0) * total_bytes as f64) as u64;
            let downloaded_label = format_bytes(downloaded_bytes);
            let total_label = format_bytes(total_bytes);
            format!("{} / {}", downloaded_label, total_label)
        } else {
            String::new()
        }
    } else {
        String::new()
    };

    let speed = if let Some(after_at) = trimmed.split(" at ").nth(1) {
        after_at
            .split_whitespace()
            .next()
            .unwrap_or("")
            .to_string()
    } else {
        String::new()
    };

    let eta = if let Some(after_eta) = trimmed.split(" ETA ").nth(1) {
        after_eta
            .split_whitespace()
            .next()
            .unwrap_or("")
            .to_string()
    } else {
        String::new()
    };

    Some((percent, speed, eta, size_label))
}

pub(crate) fn read_logged_output_path(log_path: &Path, fallback_dir: &Path) -> PathBuf {
    let parsed = std::fs::read_to_string(log_path)
        .ok()
        .and_then(|content| {
            content
                .lines()
                .rev()
                .map(str::trim)
                .find(|line| !line.is_empty())
                .map(|line| {
                    let p = PathBuf::from(line);
                    if p.is_absolute() {
                        p
                    } else {
                        fallback_dir.join(p)
                    }
                })
        });
    let _ = std::fs::remove_file(log_path);
    parsed.unwrap_or_else(|| fallback_dir.to_path_buf())
}

pub(crate) fn unique_output_path(dir: &Path, stem: &str, ext: &str) -> PathBuf {
    let first = dir.join(format!("{}.{}", stem, ext));
    if !first.exists() {
        return first;
    }
    let mut counter: usize = 1;
    loop {
        let candidate = dir.join(format!("{} ({}).{}", stem, counter, ext));
        if !candidate.exists() {
            return candidate;
        }
        counter += 1;
    }
}

pub(crate) fn sanitize_custom_filename(name: &str) -> Option<String> {
    let cleaned: String = name
        .chars()
        .map(|c| match c {
            '<' | '>' | ':' | '"' | '/' | '\\' | '|' | '?' | '*' => '_',
            c if c.is_control() => '_',
            c => c,
        })
        .collect();
    let trimmed = cleaned.trim().trim_end_matches('.').trim();
    if trimmed.is_empty() {
        None
    } else {
        Some(trimmed.chars().take(160).collect::<String>().replace('%', "%%"))
    }
}
