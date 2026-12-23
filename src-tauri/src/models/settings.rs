use serde::{Deserialize, Serialize};

#[derive(Serialize, Clone)]
pub struct EngineStatus {
    pub ytdlp_ready: bool,
    pub ytdlp_version: String,
    pub ffmpeg_ready: bool,
    pub ffmpeg_version: String,
    pub deno_ready: bool,
    pub deno_version: String,
    pub bin_dir: String,
}

#[derive(Serialize, Clone)]
pub struct EngineUpdateInfo {
    pub current_version: String,
    pub latest_version: String,
    pub update_available: bool,
}

pub type YtdlpUpdateInfo = EngineUpdateInfo;

#[derive(Serialize, Clone)]
pub struct AllEnginesUpdateInfo {
    pub ytdlp: EngineUpdateInfo,
    pub ffmpeg: EngineUpdateInfo,
    pub deno: EngineUpdateInfo,
}

#[derive(Serialize, Clone)]
pub(crate) struct EngineProgress {
    pub(crate) target: String,
    pub(crate) state: String,
    pub(crate) text: String,
}


pub(crate) fn default_language() -> String {
    "en".to_string()
}

pub(crate) fn default_theme() -> String {
    "system".to_string()
}

pub(crate) fn default_true() -> bool {
    true
}

pub(crate) fn default_max_concurrent() -> u8 {
    2
}

pub(crate) fn default_rate_limit() -> String {
    "5M".to_string()
}

pub(crate) fn default_filename_template() -> String {
    "title".to_string()
}

pub(crate) fn default_sponsorblock_mode() -> String {
    "remove".to_string()
}

pub(crate) fn default_sponsorblock_categories() -> String {
    "sponsor,selfpromo,intro,outro".to_string()
}

pub(crate) fn default_cookies_source() -> String {
    "none".to_string()
}

pub(crate) fn default_concurrent_fragments() -> u8 {
    4
}

pub(crate) fn default_preferred_codec() -> String {
    "auto".to_string()
}

pub(crate) fn normalize_concurrent_fragments(val: u8) -> u8 {
    val.clamp(1, 16)
}

pub(crate) fn normalize_preferred_codec(val: &str) -> String {
    match val.trim().to_lowercase().as_str() {
        "h264" => "h264".to_string(),
        "vp9" => "vp9".to_string(),
        "av1" => "av1".to_string(),
        _ => default_preferred_codec(),
    }
}


pub(crate) fn normalize_sponsorblock_mode(val: &str) -> String {
    match val.trim() {
        "mark" => "mark".to_string(),
        _ => default_sponsorblock_mode(),
    }
}

pub(crate) fn normalize_sponsorblock_categories(val: &str) -> String {
    const ALLOWED: [&str; 8] = [
        "sponsor",
        "selfpromo",
        "intro",
        "outro",
        "interaction",
        "filler",
        "preview",
        "music_offtopic",
    ];
    let mut out = Vec::new();
    for raw in val.split(',') {
        let cat = raw.trim().to_lowercase();
        if ALLOWED.contains(&cat.as_str()) && !out.contains(&cat) {
            out.push(cat);
        }
    }
    if out.is_empty() {
        "sponsor".to_string()
    } else {
        out.join(",")
    }
}

pub(crate) fn normalize_cookies_source(val: &str) -> String {
    match val.trim() {
        "firefox" => "firefox".to_string(),
        "file" => "file".to_string(),
        _ => default_cookies_source(),
    }
}


pub(crate) fn normalize_filename_template(val: &str) -> String {
    match val.trim() {
        "channel_title" => "channel_title".to_string(),
        "date_title" => "date_title".to_string(),
        _ => default_filename_template(),
    }
}


pub(crate) fn normalize_max_concurrent(val: u8) -> u8 {
    val.clamp(1, 5)
}

pub(crate) fn normalize_rate_limit(val: &str) -> String {
    let trimmed = val.trim().to_uppercase();
    if trimmed.is_empty() || trimmed == "UNLIMITED" {
        return default_rate_limit();
    }
    let (num_str, suffix) = if let Some(s) = trimmed.strip_suffix("MB/S") {
        (s.trim(), "M")
    } else if let Some(s) = trimmed.strip_suffix("KB/S") {
        (s.trim(), "K")
    } else if let Some(s) = trimmed.strip_suffix('M') {
        (s.trim(), "M")
    } else if let Some(s) = trimmed.strip_suffix('K') {
        (s.trim(), "K")
    } else {
        (trimmed.as_str(), "M")
    };

    if let Ok(parsed) = num_str.replace(',', ".").parse::<f64>() {
        if parsed.is_finite() && parsed > 0.0 {
            let clamped = parsed.clamp(0.1, 1000.0);
            if clamped.fract().abs() < 1e-6 {
                return format!("{:.0}{}", clamped, suffix);
            } else {
                return format!("{:.1}{}", clamped, suffix);
            }
        }
    }
    default_rate_limit()
}


#[derive(Serialize, Deserialize, Clone)]
pub struct AppSettings {
    pub download_dir: String,
    pub convert_to_download_dir: bool,
    #[serde(default = "default_language")]
    pub language: String,
    #[serde(default = "default_theme")]
    pub theme: String,
    #[serde(default)]
    pub clipboard_monitor_enabled: bool,
    #[serde(default = "default_true")]
    pub minimize_to_tray: bool,
    #[serde(default)]
    pub sponsorblock_enabled: bool,
    #[serde(default = "default_sponsorblock_mode")]
    pub sponsorblock_mode: String,
    #[serde(default = "default_sponsorblock_categories")]
    pub sponsorblock_categories: String,
    #[serde(default = "default_cookies_source")]
    pub cookies_source: String,
    #[serde(default)]
    pub cookies_file: String,
    #[serde(default = "default_concurrent_fragments")]
    pub concurrent_fragments: u8,
    #[serde(default = "default_preferred_codec")]
    pub preferred_codec: String,
    #[serde(default)]
    pub proxy_url: String,
    #[serde(default = "default_max_concurrent")]
    pub max_concurrent_downloads: u8,
    #[serde(default)]
    pub rate_limit_enabled: bool,
    #[serde(default = "default_rate_limit")]
    pub rate_limit: String,
    #[serde(default = "default_true")]
    pub embed_metadata: bool,
    #[serde(default = "default_filename_template")]
    pub filename_template: String,
}

#[derive(Serialize, Deserialize, Clone)]
pub struct HistoryItem {
    pub id: String,
    pub kind: String,
    pub title: String,
    pub detail: String,
    pub output_path: String,
    pub timestamp_ms: u64,
}
