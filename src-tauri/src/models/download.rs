use serde::{Deserialize, Serialize};

#[derive(Serialize, Clone)]
pub struct PlaylistEntry {
    pub index: usize,
    pub url: String,
    pub title: String,
    pub duration: String,
    pub duration_secs: u64,
    pub thumbnail: String,
}

#[derive(Serialize, Clone)]
pub struct SubtitleTrack {
    pub code: String,
    pub label: String,
    pub is_auto: bool,
}

#[derive(Serialize, Clone)]
pub struct VideoInfo {
    pub url: String,
    pub title: String,
    pub channel: String,
    pub duration: String,
    pub duration_secs: u64,
    pub thumbnail: String,
    pub qualities: Vec<String>,
    pub subtitles: Vec<SubtitleTrack>,
    pub is_playlist: bool,
    pub entries: Vec<PlaylistEntry>,
}

#[derive(Serialize, Clone)]
pub(crate) struct DownloadProgress {
    pub(crate) id: String,
    pub(crate) status: String,
    pub(crate) percent: f64,
    pub(crate) speed: String,
    pub(crate) eta: String,
    pub(crate) message: String,
    pub(crate) output_path: String,
}

#[derive(Serialize, Clone)]
pub(crate) struct ConvertProgress {
    pub(crate) id: String,
    pub(crate) status: String,
    pub(crate) percent: f64,
    pub(crate) message: String,
    pub(crate) output_path: String,
}

#[derive(Serialize, Clone)]
pub struct LibraryItem {
    pub path: String,
    pub name: String,
    pub stem: String,
    pub ext: String,
    pub kind: String,
    pub folder: String,
    pub size_label: String,
    pub modified_ms: u64,
}


#[derive(Serialize, Clone)]
pub struct MediaStreamInfo {
    pub url: String,
    pub kind: String,
    pub subtitle_urls: Vec<(String, String)>,
}


pub(crate) fn default_overlay_scale() -> u32 {
    25
}

pub(crate) fn default_overlay_opacity() -> f64 {
    1.0
}

pub(crate) fn default_one_f64() -> f64 {
    1.0
}

pub(crate) fn default_text_size() -> u32 {
    38
}

pub(crate) fn default_text_color() -> String {
    "white".to_string()
}

pub(crate) fn default_music_volume() -> f64 {
    0.35
}


#[derive(Deserialize)]
pub struct EditorExportRequest {
    pub id: String,
    pub input_path: String,
    pub output_format: String,
    pub quality: String,
    pub start_sec: Option<f64>,
    pub end_sec: Option<f64>,
    pub aspect_ratio: String,
    pub rotate_deg: u16,
    pub flip_h: bool,
    pub flip_v: bool,
    pub speed: f64,
    pub volume: f64,
    pub mute: bool,
    pub fast_copy: bool,
    #[serde(default)]
    pub reverse: bool,
    #[serde(default)]
    pub fade_in_sec: f64,
    #[serde(default)]
    pub fade_out_sec: f64,
    #[serde(default)]
    pub brightness: f64,
    #[serde(default = "default_one_f64")]
    pub contrast: f64,
    #[serde(default = "default_one_f64")]
    pub saturation: f64,
    #[serde(default)]
    pub color_preset: String,
    #[serde(default)]
    pub blur: f64,
    #[serde(default)]
    pub stabilize: bool,
    #[serde(default)]
    pub text_content: String,
    #[serde(default = "default_text_size")]
    pub text_size: u32,
    #[serde(default = "default_text_color")]
    pub text_color: String,
    #[serde(default)]
    pub text_position: String,
    #[serde(default)]
    pub text_x: Option<f64>,
    #[serde(default)]
    pub text_y: Option<f64>,
    #[serde(default)]
    pub normalize_audio: bool,
    #[serde(default)]
    pub bg_music_path: Option<String>,
    #[serde(default = "default_music_volume")]
    pub bg_music_volume: f64,
    #[serde(default)]
    pub bg_music_replace: bool,
    #[serde(default)]
    pub extra_clips: Vec<String>,
    #[serde(default)]
    pub subtitle_path: Option<String>,
    #[serde(default)]
    pub subtitle_burn: bool,
    #[serde(default)]
    pub overlay_path: Option<String>,
    #[serde(default)]
    pub overlay_position: String,
    #[serde(default)]
    pub overlay_x: Option<f64>,
    #[serde(default)]
    pub overlay_y: Option<f64>,
    #[serde(default = "default_overlay_scale")]
    pub overlay_scale_pct: u32,
    #[serde(default = "default_overlay_opacity")]
    pub overlay_opacity: f64,
    #[serde(default)]
    pub overlay_start_sec: Option<f64>,
    #[serde(default)]
    pub overlay_end_sec: Option<f64>,
}
