use serde::{Deserialize, Serialize};
use serde_json::Value;
use std::collections::{BTreeSet, HashMap, HashSet};
use std::collections::hash_map::DefaultHasher;
use std::hash::{Hash, Hasher};
use std::io::{BufRead, BufReader, Read, Seek, SeekFrom, Write};
use std::path::{Path, PathBuf};
use std::process::{Command, Stdio};
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::{Arc, Mutex};
use std::time::{Duration, SystemTime, UNIX_EPOCH};
use tauri::{
    menu::{Menu, MenuItem},
    tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent},
    AppHandle, Emitter, Manager, RunEvent, State, WindowEvent, Wry,
};
use tauri_plugin_notification::NotificationExt;
use tauri_plugin_opener::OpenerExt;

#[cfg(windows)]
use std::os::windows::process::CommandExt;

#[cfg(windows)]
const CREATE_NO_WINDOW: u32 = 0x08000000;

struct ProcessState {
    pids: Arc<Mutex<HashMap<String, u32>>>,
}

struct AllowedMediaState {
    paths: Arc<Mutex<HashSet<PathBuf>>>,
}

struct WindowBehaviorState {
    minimize_to_tray: Arc<AtomicBool>,
}

struct TrayMenuState {
    show_item: MenuItem<Wry>,
    quit_item: MenuItem<Wry>,
}

fn tray_labels_for_lang(lang: &str) -> (&'static str, &'static str) {
    match lang {
        "tr" => ("Vidra'yı Aç", "Çıkış"),
        "es" => ("Abrir Vidra", "Salir"),
        "de" => ("Vidra öffnen", "Beenden"),
        "fr" => ("Ouvrir Vidra", "Quitter"),
        _ => ("Open Vidra", "Quit"),
    }
}

fn queue_finished_text_for_lang(lang: &str, count: usize) -> String {
    match lang {
        "tr" => format!("{} indirme tamamlandı.", count),
        "es" => format!("{} descargas completadas.", count),
        "de" => format!("{} Downloads abgeschlossen.", count),
        "fr" => format!("{} téléchargements terminés.", count),
        _ => format!("{} download(s) completed.", count),
    }
}

#[derive(Serialize, Clone)]
pub struct EngineStatus {
    pub ytdlp_ready: bool,
    pub ytdlp_version: String,
    pub ffmpeg_ready: bool,
    pub deno_ready: bool,
    pub bin_dir: String,
}

#[derive(Serialize, Clone)]
pub struct YtdlpUpdateInfo {
    pub current_version: String,
    pub latest_version: String,
    pub update_available: bool,
}

#[derive(Serialize, Clone)]
struct EngineProgress {
    target: String,
    state: String,
    text: String,
}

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
struct DownloadProgress {
    id: String,
    status: String,
    percent: f64,
    speed: String,
    eta: String,
    message: String,
    output_path: String,
}

#[derive(Serialize, Clone)]
struct ConvertProgress {
    id: String,
    status: String,
    percent: f64,
    message: String,
    output_path: String,
}

fn default_language() -> String {
    "en".to_string()
}

fn default_theme() -> String {
    "system".to_string()
}

fn default_true() -> bool {
    true
}

fn default_max_concurrent() -> u8 {
    2
}

fn default_rate_limit() -> String {
    "5M".to_string()
}

fn default_filename_template() -> String {
    "title".to_string()
}

fn default_sponsorblock_mode() -> String {
    "remove".to_string()
}

fn default_sponsorblock_categories() -> String {
    "sponsor,selfpromo,intro,outro".to_string()
}

fn default_cookies_source() -> String {
    "none".to_string()
}

fn default_concurrent_fragments() -> u8 {
    4
}

fn default_preferred_codec() -> String {
    "auto".to_string()
}

fn normalize_concurrent_fragments(val: u8) -> u8 {
    val.clamp(1, 16)
}

fn normalize_preferred_codec(val: &str) -> String {
    match val.trim().to_lowercase().as_str() {
        "h264" => "h264".to_string(),
        "vp9" => "vp9".to_string(),
        "av1" => "av1".to_string(),
        _ => default_preferred_codec(),
    }
}

fn normalize_audio_bitrate(val: Option<&str>) -> String {
    match val.map(str::trim).unwrap_or("") {
        "320K" | "320k" => "320K".to_string(),
        "256K" | "256k" => "256K".to_string(),
        "192K" | "192k" => "192K".to_string(),
        "128K" | "128k" => "128K".to_string(),
        _ => "0".to_string(),
    }
}

fn build_video_format_selector(quality: &str, preferred_codec: &str) -> String {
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

fn append_proxy_args(args: &mut Vec<String>, settings: &AppSettings) {
    let trimmed = settings.proxy_url.trim();
    if !trimmed.is_empty() {
        args.push("--proxy".to_string());
        args.push(trimmed.to_string());
    }
}

fn normalize_sponsorblock_mode(val: &str) -> String {
    match val.trim() {
        "mark" => "mark".to_string(),
        _ => default_sponsorblock_mode(),
    }
}

fn normalize_sponsorblock_categories(val: &str) -> String {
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

fn normalize_cookies_source(val: &str) -> String {
    match val.trim() {
        "firefox" => "firefox".to_string(),
        "file" => "file".to_string(),
        _ => default_cookies_source(),
    }
}

fn append_cookies_args(args: &mut Vec<String>, settings: &AppSettings) {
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

fn normalize_filename_template(val: &str) -> String {
    match val.trim() {
        "channel_title" => "channel_title".to_string(),
        "date_title" => "date_title".to_string(),
        _ => default_filename_template(),
    }
}

fn ytdlp_title_template(template_id: &str) -> &'static str {
    match template_id {
        "channel_title" => "%(uploader,channel)s - %(title)s",
        "date_title" => "%(upload_date>%Y-%m-%d)s - %(title)s",
        _ => "%(title)s",
    }
}

fn platform_bin_name(name: &str) -> String {
    #[cfg(windows)]
    {
        format!("{}.exe", name)
    }
    #[cfg(not(windows))]
    {
        name.to_string()
    }
}

fn make_executable(path: &Path) {
    #[cfg(unix)]
    {
        use std::os::unix::fs::PermissionsExt;
        if let Ok(meta) = std::fs::metadata(path) {
            let mut perms = meta.permissions();
            perms.set_mode(0o755);
            let _ = std::fs::set_permissions(path, perms);
        }
    }
    #[cfg(not(unix))]
    {
        let _ = path;
    }
}

fn normalize_max_concurrent(val: u8) -> u8 {
    val.clamp(1, 5)
}

fn normalize_rate_limit(val: &str) -> String {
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

fn append_js_runtime_args(args: &mut Vec<String>, bin_dir: &Path) {
    let deno_bin = bin_dir.join(platform_bin_name("deno"));
    if deno_bin.exists() {
        args.push("--js-runtimes".to_string());
        args.push(format!("deno:{}", bin_dir.to_string_lossy()));
    }
}

fn append_ffmpeg_location_args(args: &mut Vec<String>, bin_dir: &Path) {
    let ffmpeg_bin = bin_dir.join(platform_bin_name("ffmpeg"));
    if ffmpeg_bin.exists() {
        args.push("--ffmpeg-location".to_string());
        args.push(bin_dir.to_string_lossy().to_string());
    }
}

fn extract_zip_binaries(zip_path: &Path, targets: &[(&str, PathBuf)]) -> Result<(), String> {
    let file = std::fs::File::open(zip_path).map_err(|e| e.to_string())?;
    let mut archive = zip::ZipArchive::new(file).map_err(|e| e.to_string())?;
    let mut extracted = vec![false; targets.len()];

    for i in 0..archive.len() {
        let mut entry = archive.by_index(i).map_err(|e| e.to_string())?;
        if entry.is_dir() {
            continue;
        }
        let name = entry.name().to_string();
        for (idx, (target_suffix, dest_path)) in targets.iter().enumerate() {
            if extracted[idx] {
                continue;
            }
            if name.eq_ignore_ascii_case(target_suffix)
                || name.ends_with(&format!("/{}", target_suffix))
                || name.ends_with(&format!("\\{}", target_suffix))
            {
                let mut out = std::fs::File::create(dest_path).map_err(|e| e.to_string())?;
                std::io::copy(&mut entry, &mut out).map_err(|e| e.to_string())?;
                make_executable(dest_path);
                extracted[idx] = true;
                break;
            }
        }
        if extracted.iter().all(|&done| done) {
            break;
        }
    }

    if let Some((missing, _)) = targets
        .iter()
        .zip(extracted.iter())
        .find(|(_, &done)| !done)
        .map(|(t, _)| t)
    {
        return Err(format!("Failed to find {} in archive.", missing));
    }

    Ok(())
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

fn now_millis() -> u64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .unwrap_or_default()
        .as_millis() as u64
}

fn get_data_dir(app: &AppHandle) -> Result<PathBuf, String> {
    let dir = app.path().app_local_data_dir().map_err(|e| e.to_string())?;
    std::fs::create_dir_all(&dir).map_err(|e| e.to_string())?;
    Ok(dir)
}

pub fn get_bin_dir(app: &AppHandle) -> Result<PathBuf, String> {
    let dir = get_data_dir(app)?.join("bin");
    std::fs::create_dir_all(&dir).map_err(|e| e.to_string())?;
    Ok(dir)
}

fn read_settings(app: &AppHandle) -> AppSettings {
    let default_dl = app
        .path()
        .download_dir()
        .unwrap_or_else(|_| PathBuf::from("."))
        .to_string_lossy()
        .to_string();

    if let Ok(dir) = get_data_dir(app) {
        let file_path = dir.join("settings.json");
        if let Ok(content) = std::fs::read_to_string(&file_path) {
            if let Ok(mut parsed) = serde_json::from_str::<AppSettings>(&content) {
                if parsed.download_dir.trim().is_empty() {
                    parsed.download_dir = default_dl;
                }
                if parsed.language.trim().is_empty() {
                    parsed.language = default_language();
                }
                if !matches!(parsed.theme.as_str(), "dark" | "light" | "system") {
                    parsed.theme = default_theme();
                }
                parsed.max_concurrent_downloads =
                    normalize_max_concurrent(parsed.max_concurrent_downloads);
                parsed.rate_limit = normalize_rate_limit(&parsed.rate_limit);
                parsed.filename_template = normalize_filename_template(&parsed.filename_template);
                parsed.sponsorblock_mode = normalize_sponsorblock_mode(&parsed.sponsorblock_mode);
                parsed.sponsorblock_categories =
                    normalize_sponsorblock_categories(&parsed.sponsorblock_categories);
                parsed.cookies_source = normalize_cookies_source(&parsed.cookies_source);
                parsed.concurrent_fragments =
                    normalize_concurrent_fragments(parsed.concurrent_fragments);
                parsed.preferred_codec = normalize_preferred_codec(&parsed.preferred_codec);
                parsed.proxy_url = parsed.proxy_url.trim().to_string();
                return parsed;
            }
        }
    }

    AppSettings {
        download_dir: default_dl,
        convert_to_download_dir: false,
        language: default_language(),
        theme: default_theme(),
        clipboard_monitor_enabled: false,
        minimize_to_tray: true,
        sponsorblock_enabled: false,
        sponsorblock_mode: default_sponsorblock_mode(),
        sponsorblock_categories: default_sponsorblock_categories(),
        cookies_source: default_cookies_source(),
        cookies_file: String::new(),
        concurrent_fragments: default_concurrent_fragments(),
        preferred_codec: default_preferred_codec(),
        proxy_url: String::new(),
        max_concurrent_downloads: default_max_concurrent(),
        rate_limit_enabled: false,
        rate_limit: default_rate_limit(),
        embed_metadata: true,
        filename_template: default_filename_template(),
    }
}

fn write_settings(app: &AppHandle, settings: &AppSettings) -> Result<(), String> {
    let dir = get_data_dir(app)?;
    let file_path = dir.join("settings.json");
    let json = serde_json::to_string_pretty(settings).map_err(|e| e.to_string())?;
    std::fs::write(file_path, json).map_err(|e| e.to_string())
}

fn read_history(app: &AppHandle) -> Vec<HistoryItem> {
    if let Ok(dir) = get_data_dir(app) {
        let file_path = dir.join("history.json");
        if let Ok(content) = std::fs::read_to_string(&file_path) {
            if let Ok(items) = serde_json::from_str::<Vec<HistoryItem>>(&content) {
                return items;
            }
        }
    }
    Vec::new()
}

fn write_history(app: &AppHandle, items: &[HistoryItem]) -> Result<(), String> {
    let dir = get_data_dir(app)?;
    let file_path = dir.join("history.json");
    let json = serde_json::to_string_pretty(items).map_err(|e| e.to_string())?;
    std::fs::write(file_path, json).map_err(|e| e.to_string())
}

fn append_history_item(app: &AppHandle, item: HistoryItem) {
    let mut items = read_history(app);
    items.insert(0, item);
    if items.len() > 200 {
        items.truncate(200);
    }
    let _ = write_history(app, &items);
    let _ = app.emit("history-updated", ());
}

#[tauri::command]
fn get_settings(app: AppHandle) -> AppSettings {
    read_settings(&app)
}

#[tauri::command]
async fn read_clipboard_text() -> Result<String, String> {
    tokio::task::spawn_blocking(|| {
        let mut clipboard = arboard::Clipboard::new().map_err(|e| e.to_string())?;
        clipboard.get_text().map_err(|e| e.to_string())
    })
        .await
        .map_err(|e| e.to_string())?
}

#[tauri::command]
fn save_settings(app: AppHandle, mut settings: AppSettings) -> Result<AppSettings, String> {
    settings.max_concurrent_downloads = normalize_max_concurrent(settings.max_concurrent_downloads);
    settings.rate_limit = normalize_rate_limit(&settings.rate_limit);
    settings.filename_template = normalize_filename_template(&settings.filename_template);
    settings.sponsorblock_mode = normalize_sponsorblock_mode(&settings.sponsorblock_mode);
    settings.sponsorblock_categories =
        normalize_sponsorblock_categories(&settings.sponsorblock_categories);
    settings.cookies_source = normalize_cookies_source(&settings.cookies_source);
    settings.cookies_file = settings.cookies_file.trim().to_string();
    settings.concurrent_fragments = normalize_concurrent_fragments(settings.concurrent_fragments);
    settings.preferred_codec = normalize_preferred_codec(&settings.preferred_codec);
    settings.proxy_url = settings.proxy_url.trim().to_string();

    write_settings(&app, &settings)?;

    if let Some(tray_state) = app.try_state::<TrayMenuState>() {
        let (show_label, quit_label) = tray_labels_for_lang(&settings.language);
        let _ = tray_state.show_item.set_text(show_label);
        let _ = tray_state.quit_item.set_text(quit_label);
    }

    if let Some(win_state) = app.try_state::<WindowBehaviorState>() {
        win_state
            .minimize_to_tray
            .store(settings.minimize_to_tray, Ordering::Relaxed);
    }

    Ok(settings)
}

#[tauri::command]
fn handle_queue_finished(app: AppHandle, completed_count: usize, action: String) {
    let settings = read_settings(&app);
    let body = queue_finished_text_for_lang(&settings.language, completed_count);

    let _ = app
        .notification()
        .builder()
        .title("Vidra")
        .body(&body)
        .show();

    match action.as_str() {
        "sleep" => {
            std::thread::spawn(|| {
                std::thread::sleep(Duration::from_secs(2));
                #[cfg(windows)]
                {
                    let mut cmd = Command::new("rundll32.exe");
                    cmd.args(["powrprof.dll,SetSuspendState", "0,1,0"]);
                    cmd.creation_flags(CREATE_NO_WINDOW);
                    let _ = cmd.spawn();
                }
                #[cfg(target_os = "macos")]
                {
                    let _ = Command::new("pmset").arg("sleepnow").spawn();
                }
                #[cfg(target_os = "linux")]
                {
                    let _ = Command::new("systemctl").arg("suspend").spawn();
                }
            });
        }
        "shutdown" => {
            show_main_window(&app);
            #[cfg(windows)]
            {
                let mut cmd = Command::new("shutdown");
                cmd.args(["/s", "/t", "45"]);
                cmd.creation_flags(CREATE_NO_WINDOW);
                let _ = cmd.spawn();
            }
            #[cfg(target_os = "macos")]
            {
                let _ = Command::new("osascript")
                    .args(["-e", "tell app \"System Events\" to shut down"])
                    .spawn();
            }
            #[cfg(target_os = "linux")]
            {
                let _ = Command::new("shutdown").args(["-h", "+1"]).spawn();
            }
        }
        _ => {}
    }
}

#[tauri::command]
fn cancel_shutdown() -> Result<(), String> {
    #[cfg(windows)]
    {
        let mut cmd = Command::new("shutdown");
        cmd.arg("/a");
        cmd.creation_flags(CREATE_NO_WINDOW);
        let _ = cmd.output();
    }
    #[cfg(target_os = "linux")]
    {
        let _ = Command::new("shutdown").arg("-c").output();
    }
    Ok(())
}

#[tauri::command]
fn get_history(app: AppHandle) -> Vec<HistoryItem> {
    read_history(&app)
}

#[tauri::command]
fn delete_history_item(app: AppHandle, id: String) -> Result<Vec<HistoryItem>, String> {
    let mut items = read_history(&app);
    items.retain(|item| item.id != id);
    write_history(&app, &items)?;
    Ok(items)
}

#[tauri::command]
fn clear_history(app: AppHandle) -> Result<(), String> {
    write_history(&app, &[])
}

pub fn resolve_binary(app: &AppHandle, name: &str) -> PathBuf {
    if let Ok(dir) = get_bin_dir(app) {
        let local_exe = dir.join(platform_bin_name(name));
        if local_exe.exists() {
            return local_exe;
        }
    }
    PathBuf::from(name)
}

fn check_command_version(bin: &Path, arg: &str) -> Option<String> {
    let mut cmd = Command::new(bin);
    cmd.arg(arg).stdin(Stdio::null());
    #[cfg(windows)]
    cmd.creation_flags(CREATE_NO_WINDOW);

    let output = cmd.output().ok()?;
    if output.status.success() {
        let out = String::from_utf8_lossy(&output.stdout).trim().to_string();
        let first_line = out.lines().next().unwrap_or("").trim().to_string();
        Some(first_line)
    } else {
        None
    }
}

fn parse_version_parts(ver: &str) -> Option<Vec<u64>> {
    let clean = ver.trim().trim_start_matches('v');
    if clean.is_empty() {
        return None;
    }
    let mut parts = Vec::new();
    for segment in clean.split('.') {
        let num = segment.parse::<u64>().ok()?;
        parts.push(num);
    }
    if parts.is_empty() {
        None
    } else {
        Some(parts)
    }
}

fn is_newer_version(current: &str, latest: &str) -> bool {
    let cur_clean = current.trim().trim_start_matches('v');
    let lat_clean = latest.trim().trim_start_matches('v');
    if cur_clean.is_empty() || lat_clean.is_empty() {
        return false;
    }
    match (parse_version_parts(cur_clean), parse_version_parts(lat_clean)) {
        (Some(cur_parts), Some(lat_parts)) => lat_parts > cur_parts,
        _ => lat_clean != cur_clean,
    }
}

#[tauri::command]
async fn check_engines(app: AppHandle) -> Result<EngineStatus, String> {
    let bin_dir = get_bin_dir(&app)?;
    let ytdlp_bin = resolve_binary(&app, "yt-dlp");
    let local_ffmpeg = bin_dir.join(platform_bin_name("ffmpeg"));
    let local_ffprobe = bin_dir.join(platform_bin_name("ffprobe"));
    let ffmpeg_bin = resolve_binary(&app, "ffmpeg");
    let ffprobe_bin = if local_ffmpeg.exists() {
        local_ffprobe
    } else {
        resolve_binary(&app, "ffprobe")
    };
    let deno_bin = bin_dir.join(platform_bin_name("deno"));

    tokio::task::spawn_blocking(move || {
        let ytdlp_ver = check_command_version(&ytdlp_bin, "--version");
        let ffmpeg_ver = check_command_version(&ffmpeg_bin, "-version");
        let ffprobe_ver = check_command_version(&ffprobe_bin, "-version");
        let deno_ready = deno_bin.exists() && check_command_version(&deno_bin, "--version").is_some();

        EngineStatus {
            ytdlp_ready: ytdlp_ver.is_some(),
            ytdlp_version: ytdlp_ver.unwrap_or_default(),
            ffmpeg_ready: ffmpeg_ver.is_some() && ffprobe_ver.is_some(),
            deno_ready,
            bin_dir: bin_dir.to_string_lossy().to_string(),
        }
    })
    .await
    .map_err(|e| e.to_string())
}

#[tauri::command]
async fn check_ytdlp_update(app: AppHandle) -> Result<YtdlpUpdateInfo, String> {
    let ytdlp_bin = resolve_binary(&app, "yt-dlp");
    let current_version = tokio::task::spawn_blocking(move || {
        check_command_version(&ytdlp_bin, "--version").unwrap_or_default()
    })
    .await
    .map_err(|e| e.to_string())?;

    if current_version.is_empty() {
        return Ok(YtdlpUpdateInfo {
            current_version: String::new(),
            latest_version: String::new(),
            update_available: false,
        });
    }

    let client = reqwest::Client::builder()
        .user_agent("Vidra-App/0.6.0")
        .timeout(Duration::from_secs(10))
        .build()
        .map_err(|e| e.to_string())?;

    let resp = client
        .get("https://api.github.com/repos/yt-dlp/yt-dlp/releases/latest")
        .send()
        .await
        .map_err(|e| e.to_string())?;

    if !resp.status().is_success() {
        return Err(format!("GitHub API HTTP error: {}", resp.status()));
    }

    let body = resp.text().await.map_err(|e| e.to_string())?;
    let json: Value = serde_json::from_str(&body).map_err(|e| e.to_string())?;
    let latest_version = json["tag_name"]
        .as_str()
        .unwrap_or("")
        .trim()
        .trim_start_matches('v')
        .to_string();

    let update_available =
        !latest_version.is_empty() && is_newer_version(&current_version, &latest_version);

    Ok(YtdlpUpdateInfo {
        current_version,
        latest_version,
        update_available,
    })
}

#[tauri::command]
async fn update_ytdlp(app: AppHandle) -> Result<EngineStatus, String> {
    let ytdlp_bin = resolve_binary(&app, "yt-dlp");

    let _ = app.emit(
        "engine-progress",
        EngineProgress {
            target: "ytdlp".to_string(),
            state: "downloading".to_string(),
            text: "Updating yt-dlp...".to_string(),
        },
    );

    let _ = tokio::task::spawn_blocking(move || {
        let mut cmd = Command::new(&ytdlp_bin);
        cmd.arg("-U").stdin(Stdio::null());
        #[cfg(windows)]
        cmd.creation_flags(CREATE_NO_WINDOW);
        let _ = cmd.output();
    })
    .await;

    check_engines(app).await
}

async fn download_file_with_progress(
    app: &AppHandle,
    url: &str,
    dest: &Path,
    target: &str,
    label: &str,
) -> Result<(), String> {
    let client = reqwest::Client::builder()
        .user_agent("Vidra-App/0.1")
        .build()
        .map_err(|e| e.to_string())?;

    let mut resp = client.get(url).send().await.map_err(|e| e.to_string())?;
    if !resp.status().is_success() {
        return Err(format!("HTTP error: {}", resp.status()));
    }

    let total = resp.content_length().unwrap_or(0);
    let mut downloaded: u64 = 0;
    let mut last_pct: u64 = 999;

    let mut file = std::fs::File::create(dest).map_err(|e| e.to_string())?;

    while let Some(chunk) = resp.chunk().await.map_err(|e| e.to_string())? {
        file.write_all(&chunk).map_err(|e| e.to_string())?;
        downloaded += chunk.len() as u64;

        if total > 0 {
            let pct = (downloaded * 100) / total;
            if pct != last_pct {
                last_pct = pct;
                let _ = app.emit(
                    "engine-progress",
                    EngineProgress {
                        target: target.to_string(),
                        state: "downloading".to_string(),
                        text: format!("Downloading {} ({}%)", label, pct),
                    },
                );
            }
        }
    }

    file.flush().map_err(|e| e.to_string())?;
    Ok(())
}

#[tauri::command]
async fn setup_engines(app: AppHandle, force_update: bool) -> Result<EngineStatus, String> {
    let bin_dir = get_bin_dir(&app)?;
    let status = check_engines(app.clone()).await?;

    let should_download_ytdlp = if !status.ytdlp_ready {
        true
    } else if force_update {
        check_ytdlp_update(app.clone())
            .await
            .map(|info| info.update_available)
            .unwrap_or(false)
    } else {
        false
    };

    if should_download_ytdlp {
        let _ = app.emit(
            "engine-progress",
            EngineProgress {
                target: "ytdlp".to_string(),
                state: "downloading".to_string(),
                text: "Downloading yt-dlp...".to_string(),
            },
        );

        let ytdlp_dest = bin_dir.join(platform_bin_name("yt-dlp"));
        let ytdlp_url = if cfg!(windows) {
            "https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp.exe"
        } else if cfg!(target_os = "macos") {
            "https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp_macos"
        } else {
            "https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp"
        };

        if let Err(e) =
            download_file_with_progress(&app, ytdlp_url, &ytdlp_dest, "ytdlp", "yt-dlp").await
        {
            let _ = app.emit(
                "engine-progress",
                EngineProgress {
                    target: "ytdlp".to_string(),
                    state: "error".to_string(),
                    text: "yt-dlp failed".to_string(),
                },
            );
            return Err(e);
        }
        make_executable(&ytdlp_dest);
    }

    if !status.ffmpeg_ready {
        let _ = app.emit(
            "engine-progress",
            EngineProgress {
                target: "ffmpeg".to_string(),
                state: "downloading".to_string(),
                text: "Downloading FFmpeg (0%)".to_string(),
            },
        );

        let ffmpeg_bin_name = platform_bin_name("ffmpeg");
        let ffprobe_bin_name = platform_bin_name("ffprobe");
        let ffmpeg_dest = bin_dir.join(&ffmpeg_bin_name);
        let ffprobe_dest = bin_dir.join(&ffprobe_bin_name);

        if cfg!(target_os = "linux") {
            let tar_path = bin_dir.join("ffmpeg_temp.tar.xz");
            let ffmpeg_url =
                "https://github.com/BtbN/FFmpeg-Builds/releases/download/latest/ffmpeg-master-latest-linux64-gpl.tar.xz";
            download_file_with_progress(&app, ffmpeg_url, &tar_path, "ffmpeg", "FFmpeg").await?;

            let _ = app.emit(
                "engine-progress",
                EngineProgress {
                    target: "ffmpeg".to_string(),
                    state: "downloading".to_string(),
                    text: "Extracting FFmpeg...".to_string(),
                },
            );

            let tar_clone = tar_path.clone();
            let bin_clone = bin_dir.clone();
            let ffmpeg_dest_clone = ffmpeg_dest.clone();
            let ffprobe_dest_clone = ffprobe_dest.clone();

            tokio::task::spawn_blocking(move || -> Result<(), String> {
                let status = Command::new("tar")
                    .args([
                        "-xf",
                        &tar_clone.to_string_lossy(),
                        "--wildcards",
                        "--strip-components=2",
                        "-C",
                        &bin_clone.to_string_lossy(),
                        "*/bin/ffmpeg",
                        "*/bin/ffprobe",
                    ])
                    .stdin(Stdio::null())
                    .status()
                    .map_err(|e| e.to_string())?;
                let _ = std::fs::remove_file(&tar_clone);
                if !status.success() {
                    return Err("Failed to extract FFmpeg archive.".to_string());
                }
                make_executable(&ffmpeg_dest_clone);
                make_executable(&ffprobe_dest_clone);
                Ok(())
            })
            .await
            .map_err(|e| e.to_string())??;
        } else if cfg!(windows) {
            let zip_path = bin_dir.join("ffmpeg_temp.zip");
            let ffmpeg_url =
                "https://github.com/BtbN/FFmpeg-Builds/releases/download/latest/ffmpeg-master-latest-win64-gpl.zip";

            download_file_with_progress(&app, ffmpeg_url, &zip_path, "ffmpeg", "FFmpeg").await?;

            let _ = app.emit(
                "engine-progress",
                EngineProgress {
                    target: "ffmpeg".to_string(),
                    state: "downloading".to_string(),
                    text: "Extracting FFmpeg...".to_string(),
                },
            );

            let zip_clone = zip_path.clone();
            let ffmpeg_dest_clone = ffmpeg_dest.clone();
            let ffprobe_dest_clone = ffprobe_dest.clone();
            let ffmpeg_suffix = ffmpeg_bin_name.clone();
            let ffprobe_suffix = ffprobe_bin_name.clone();

            tokio::task::spawn_blocking(move || -> Result<(), String> {
                let res = extract_zip_binaries(
                    &zip_clone,
                    &[
                        (&ffmpeg_suffix, ffmpeg_dest_clone),
                        (&ffprobe_suffix, ffprobe_dest_clone),
                    ],
                );
                let _ = std::fs::remove_file(&zip_clone);
                res
            })
            .await
            .map_err(|e| e.to_string())??;
        } else {
            let need_ffmpeg = check_command_version(&ffmpeg_dest, "-version").is_none();
            let need_ffprobe = check_command_version(&ffprobe_dest, "-version").is_none();

            if need_ffmpeg {
                let zip_path = bin_dir.join("ffmpeg_temp.zip");
                let ffmpeg_url = "https://evermeet.cx/ffmpeg/getrelease/zip";
                download_file_with_progress(&app, ffmpeg_url, &zip_path, "ffmpeg", "FFmpeg")
                    .await?;

                let _ = app.emit(
                    "engine-progress",
                    EngineProgress {
                        target: "ffmpeg".to_string(),
                        state: "downloading".to_string(),
                        text: "Extracting FFmpeg...".to_string(),
                    },
                );

                let zip_clone = zip_path.clone();
                let dest_clone = ffmpeg_dest.clone();
                let target_suffix = ffmpeg_bin_name.clone();

                tokio::task::spawn_blocking(move || -> Result<(), String> {
                    let res = extract_zip_binaries(&zip_clone, &[(&target_suffix, dest_clone)]);
                    let _ = std::fs::remove_file(&zip_clone);
                    res
                })
                .await
                .map_err(|e| e.to_string())??;
            }

            if need_ffprobe {
                let zip_path = bin_dir.join("ffprobe_temp.zip");
                let ffprobe_url = "https://evermeet.cx/ffmpeg/getrelease/ffprobe/zip";
                download_file_with_progress(&app, ffprobe_url, &zip_path, "ffmpeg", "FFprobe")
                    .await?;

                let _ = app.emit(
                    "engine-progress",
                    EngineProgress {
                        target: "ffmpeg".to_string(),
                        state: "downloading".to_string(),
                        text: "Extracting FFprobe...".to_string(),
                    },
                );

                let zip_clone = zip_path.clone();
                let dest_clone = ffprobe_dest.clone();
                let target_suffix = ffprobe_bin_name.clone();

                tokio::task::spawn_blocking(move || -> Result<(), String> {
                    let res = extract_zip_binaries(&zip_clone, &[(&target_suffix, dest_clone)]);
                    let _ = std::fs::remove_file(&zip_clone);
                    res
                })
                .await
                .map_err(|e| e.to_string())??;
            }
        }
    }

    if !status.deno_ready {
        let _ = app.emit(
            "engine-progress",
            EngineProgress {
                target: "deno".to_string(),
                state: "downloading".to_string(),
                text: "Downloading Deno (0%)".to_string(),
            },
        );

        let zip_path = bin_dir.join("deno_temp.zip");
        let deno_bin_name = platform_bin_name("deno");
        let deno_dest = bin_dir.join(&deno_bin_name);
        let deno_url = if cfg!(windows) {
            "https://github.com/denoland/deno/releases/latest/download/deno-x86_64-pc-windows-msvc.zip"
        } else if cfg!(all(target_os = "macos", target_arch = "aarch64")) {
            "https://github.com/denoland/deno/releases/latest/download/deno-aarch64-apple-darwin.zip"
        } else if cfg!(target_os = "macos") {
            "https://github.com/denoland/deno/releases/latest/download/deno-x86_64-apple-darwin.zip"
        } else {
            "https://github.com/denoland/deno/releases/latest/download/deno-x86_64-unknown-linux-gnu.zip"
        };

        if let Err(e) =
            download_file_with_progress(&app, deno_url, &zip_path, "deno", "Deno").await
        {
            let _ = app.emit(
                "engine-progress",
                EngineProgress {
                    target: "deno".to_string(),
                    state: "error".to_string(),
                    text: "Deno failed".to_string(),
                },
            );
            return Err(e);
        }

        let _ = app.emit(
            "engine-progress",
            EngineProgress {
                target: "deno".to_string(),
                state: "downloading".to_string(),
                text: "Extracting Deno...".to_string(),
            },
        );

        let zip_clone = zip_path.clone();
        let dest_clone = deno_dest.clone();
        let target_suffix = deno_bin_name.clone();

        tokio::task::spawn_blocking(move || -> Result<(), String> {
            let file = std::fs::File::open(&zip_clone).map_err(|e| e.to_string())?;
            let mut archive = zip::ZipArchive::new(file).map_err(|e| e.to_string())?;

            for i in 0..archive.len() {
                let mut entry = archive.by_index(i).map_err(|e| e.to_string())?;
                let name = entry.name();
                if name.eq_ignore_ascii_case(&target_suffix)
                    || name.ends_with(&format!("/{}", target_suffix))
                    || name.ends_with(&format!("\\{}", target_suffix))
                {
                    let mut out = std::fs::File::create(&dest_clone).map_err(|e| e.to_string())?;
                    std::io::copy(&mut entry, &mut out).map_err(|e| e.to_string())?;
                    break;
                }
            }
            let _ = std::fs::remove_file(&zip_clone);
            make_executable(&dest_clone);
            Ok(())
        })
        .await
        .map_err(|e| e.to_string())??;
    }

    check_engines(app).await
}

fn format_duration(seconds: u64) -> String {
    let hrs = seconds / 3600;
    let mins = (seconds % 3600) / 60;
    let secs = seconds % 60;
    if hrs > 0 {
        format!("{}:{:02}:{:02}", hrs, mins, secs)
    } else {
        format!("{:02}:{:02}", mins, secs)
    }
}

fn format_filename_ts(seconds: u64) -> String {
    let hrs = seconds / 3600;
    let mins = (seconds % 3600) / 60;
    let secs = seconds % 60;
    if hrs > 0 {
        format!("{}h{:02}m{:02}s", hrs, mins, secs)
    } else {
        format!("{:02}m{:02}s", mins, secs)
    }
}

fn format_bytes(bytes: u64) -> String {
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

fn parse_size_value(value: &str) -> Option<(u64, String)> {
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

fn sanitize_folder_name(name: &str) -> String {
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

fn extract_entry_thumbnail(entry: &Value) -> String {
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

trait StringExtEmpty {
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

fn extract_subtitle_tracks(val: &Value) -> Vec<SubtitleTrack> {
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

#[tauri::command]
async fn fetch_video_info(app: AppHandle, url: String) -> Result<VideoInfo, String> {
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

fn parse_ytdlp_progress(line: &str) -> Option<(f64, String, String, String)> {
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

fn read_logged_output_path(log_path: &Path, fallback_dir: &Path) -> PathBuf {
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

fn unique_output_path(dir: &Path, stem: &str, ext: &str) -> PathBuf {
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

fn sanitize_custom_filename(name: &str) -> Option<String> {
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

#[tauri::command]
async fn start_download(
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

fn parse_ffmpeg_timestamp(ts: &str) -> Option<f64> {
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

fn extract_timestamp_after(line: &str, marker: &str) -> Option<f64> {
    let idx = line.find(marker)?;
    let rest = &line[idx + marker.len()..];
    let token = rest.split([' ', ',']).next()?;
    parse_ffmpeg_timestamp(token)
}

fn probe_media_duration(ffprobe_bin: &Path, input_path: &Path) -> Option<f64> {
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

#[tauri::command]
async fn get_media_duration(app: AppHandle, path: String) -> Result<u64, String> {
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
async fn read_text_file(path: String) -> Result<String, String> {
    let clean = path.strip_prefix(r"\\?\").unwrap_or(&path).to_string();
    tokio::task::spawn_blocking(move || {
        std::fs::read_to_string(&clean).map_err(|e| e.to_string())
    })
    .await
    .map_err(|e| e.to_string())?
}

#[tauri::command]
async fn start_conversion(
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

fn kill_pid(pid: u32) {
    #[cfg(windows)]
    {
        let mut cmd = Command::new("taskkill");
        cmd.args(["/PID", &pid.to_string(), "/T", "/F"]);
        cmd.creation_flags(CREATE_NO_WINDOW);
        let _ = cmd.output();
    }
    #[cfg(unix)]
    {
        let _ = Command::new("kill")
            .args(["-9", &pid.to_string()])
            .output();
    }
}

fn kill_all_processes(app: &AppHandle) {
    if let Some(state) = app.try_state::<ProcessState>() {
        let pids: Vec<u32> = {
            let mut map = state.pids.lock().unwrap_or_else(|e| e.into_inner());
            map.drain().map(|(_, pid)| pid).collect()
        };
        for pid in pids {
            kill_pid(pid);
        }
    }
}

#[tauri::command]
fn cancel_task(state: State<'_, ProcessState>, id: String) -> Result<(), String> {
    if let Some(pid) = state.pids.lock().unwrap().remove(&id) {
        kill_pid(pid);
    }
    Ok(())
}

#[tauri::command]
fn open_downloads_folder(app: AppHandle) -> Result<(), String> {
    let settings = read_settings(&app);
    let downloads_dir = PathBuf::from(&settings.download_dir);
    let _ = std::fs::create_dir_all(&downloads_dir);
    #[cfg(windows)]
    {
        Command::new("explorer")
            .arg(&downloads_dir)
            .spawn()
            .map_err(|e| e.to_string())?;
    }
    #[cfg(target_os = "macos")]
    {
        Command::new("open")
            .arg(&downloads_dir)
            .spawn()
            .map_err(|e| e.to_string())?;
    }
    #[cfg(target_os = "linux")]
    {
        Command::new("xdg-open")
            .arg(&downloads_dir)
            .spawn()
            .map_err(|e| e.to_string())?;
    }
    Ok(())
}

#[tauri::command]
fn reveal_file(path: String) -> Result<(), String> {
    let clean_path = path.strip_prefix(r"\\?\").unwrap_or(&path);
    let target = Path::new(clean_path);

    #[cfg(windows)]
    {
        if target.is_file() {
            Command::new("explorer")
                .raw_arg(format!("/select,\"{}\"", clean_path))
                .spawn()
                .map_err(|e| e.to_string())?;
        } else if target.is_dir() {
            Command::new("explorer")
                .arg(clean_path)
                .spawn()
                .map_err(|e| e.to_string())?;
        } else if let Some(parent) = target.parent() {
            if parent.exists() {
                Command::new("explorer")
                    .arg(parent)
                    .spawn()
                    .map_err(|e| e.to_string())?;
            } else {
                return Err("File or folder no longer exists.".to_string());
            }
        } else {
            return Err("File or folder no longer exists.".to_string());
        }
    }
    #[cfg(target_os = "macos")]
    {
        if target.is_file() {
            Command::new("open")
                .args(["-R", clean_path])
                .spawn()
                .map_err(|e| e.to_string())?;
        } else if target.is_dir() {
            Command::new("open")
                .arg(clean_path)
                .spawn()
                .map_err(|e| e.to_string())?;
        } else if let Some(parent) = target.parent().filter(|p| p.exists()) {
            Command::new("open")
                .arg(parent)
                .spawn()
                .map_err(|e| e.to_string())?;
        } else {
            return Err("File or folder no longer exists.".to_string());
        }
    }
    #[cfg(target_os = "linux")]
    {
        let open_target = if target.is_file() {
            target.parent().unwrap_or(target)
        } else if target.is_dir() {
            target
        } else if let Some(parent) = target.parent().filter(|p| p.exists()) {
            parent
        } else {
            return Err("File or folder no longer exists.".to_string());
        };
        Command::new("xdg-open")
            .arg(open_target)
            .spawn()
            .map_err(|e| e.to_string())?;
    }
    Ok(())
}

#[tauri::command]
fn open_file(app: AppHandle, path: String) -> Result<(), String> {
    let clean_path = path.strip_prefix(r"\\?\").unwrap_or(&path);
    let target = Path::new(clean_path);
    if !target.exists() {
        return Err("File no longer exists.".to_string());
    }
    app.opener()
        .open_path(clean_path, None::<&str>)
        .map_err(|e| e.to_string())
}

#[tauri::command]
fn get_file_sizes(paths: Vec<String>) -> HashMap<String, String> {
    let mut map = HashMap::new();
    for p in paths {
        let clean = p.strip_prefix(r"\\?\").unwrap_or(&p);
        if let Ok(meta) = std::fs::metadata(clean) {
            if meta.is_file() && meta.len() > 0 {
                map.insert(p, format_bytes(meta.len()));
            }
        }
    }
    map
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

fn classify_media_ext(ext_lower: &str) -> Option<&'static str> {
    match ext_lower {
        "mp4" | "mkv" | "webm" | "mov" | "avi" | "flv" | "wmv" | "m4v" => Some("video"),
        "mp3" | "m4a" | "wav" | "flac" | "ogg" | "aac" | "opus" => Some("audio"),
        _ => None,
    }
}

fn build_library_item(path: &Path, root_dir: &Path) -> Option<LibraryItem> {
    let meta = std::fs::metadata(path).ok()?;
    if !meta.is_file() {
        return None;
    }
    let ext_raw = path.extension()?.to_str()?;
    let ext_lower = ext_raw.to_ascii_lowercase();
    let kind = classify_media_ext(&ext_lower)?;

    let name = path.file_name()?.to_str()?.to_string();
    let stem = path.file_stem()?.to_str()?.to_string();
    let modified_ms = meta
        .modified()
        .ok()
        .and_then(|t| t.duration_since(UNIX_EPOCH).ok())
        .map(|d| d.as_millis() as u64)
        .unwrap_or(0);

    let folder = path
        .parent()
        .and_then(|p| p.strip_prefix(root_dir).ok())
        .map(|rel| rel.to_string_lossy().to_string())
        .unwrap_or_default();

    Some(LibraryItem {
        path: path.to_string_lossy().to_string(),
        name,
        stem,
        ext: ext_lower.to_ascii_uppercase(),
        kind: kind.to_string(),
        folder,
        size_label: format_bytes(meta.len()),
        modified_ms,
    })
}

fn scan_library_dir(dir: &Path, root_dir: &Path, depth: u8, out: &mut Vec<LibraryItem>) {
    let entries = match std::fs::read_dir(dir) {
        Ok(e) => e,
        Err(_) => return,
    };

    for entry in entries.flatten() {
        let path = entry.path();
        if path.is_file() {
            if let Some(item) = build_library_item(&path, root_dir) {
                out.push(item);
            }
        } else if path.is_dir() && depth < 1 {
            scan_library_dir(&path, root_dir, depth + 1, out);
        }
    }
}

#[tauri::command]
async fn list_library_files(app: AppHandle) -> Result<Vec<LibraryItem>, String> {
    let settings = read_settings(&app);
    let root_dir = PathBuf::from(&settings.download_dir);

    tokio::task::spawn_blocking(move || {
        if !root_dir.exists() {
            return Vec::new();
        }
        let mut items = Vec::new();
        scan_library_dir(&root_dir, &root_dir, 0, &mut items);
        items.sort_by(|a, b| b.modified_ms.cmp(&a.modified_ms));
        items
    })
    .await
    .map_err(|e| e.to_string())
}

fn encode_base64(bytes: &[u8]) -> String {
    const TABLE: &[u8; 64] = b"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    let mut out = String::with_capacity(((bytes.len() + 2) / 3) * 4);
    for chunk in bytes.chunks(3) {
        let b0 = chunk[0] as u32;
        let b1 = if chunk.len() > 1 { chunk[1] as u32 } else { 0 };
        let b2 = if chunk.len() > 2 { chunk[2] as u32 } else { 0 };
        let triple = (b0 << 16) | (b1 << 8) | b2;

        out.push(TABLE[((triple >> 18) & 0x3F) as usize] as char);
        out.push(TABLE[((triple >> 12) & 0x3F) as usize] as char);
        if chunk.len() > 1 {
            out.push(TABLE[((triple >> 6) & 0x3F) as usize] as char);
        } else {
            out.push('=');
        }
        if chunk.len() > 2 {
            out.push(TABLE[(triple & 0x3F) as usize] as char);
        } else {
            out.push('=');
        }
    }
    out
}

#[tauri::command]
async fn get_library_thumbnail(app: AppHandle, path: String) -> Result<String, String> {
    let ffmpeg_bin = resolve_binary(&app, "ffmpeg");
    let thumbs_dir = get_data_dir(&app)?.join("thumbs");
    std::fs::create_dir_all(&thumbs_dir).map_err(|e| e.to_string())?;

    tokio::task::spawn_blocking(move || -> Result<String, String> {
        let clean = path.strip_prefix(r"\\?\").unwrap_or(&path);
        let target = Path::new(clean);
        let meta = std::fs::metadata(target).map_err(|e| e.to_string())?;
        let modified = meta
            .modified()
            .ok()
            .and_then(|t| t.duration_since(UNIX_EPOCH).ok())
            .map(|d| d.as_millis() as u64)
            .unwrap_or(0);

        let mut hasher = DefaultHasher::new();
        clean.hash(&mut hasher);
        meta.len().hash(&mut hasher);
        modified.hash(&mut hasher);
        let cache_path = thumbs_dir.join(format!("{:016x}.jpg", hasher.finish()));

        if !cache_path.exists() {
            let mut cmd = Command::new(&ffmpeg_bin);
            cmd.args([
                "-y",
                "-ss",
                "00:00:02",
                "-i",
                clean,
                "-frames:v",
                "1",
                "-vf",
                "scale=360:-2",
                "-q:v",
                "6",
            ])
            .arg(&cache_path)
            .stdin(Stdio::null())
            .stdout(Stdio::null())
            .stderr(Stdio::null());
            #[cfg(windows)]
            cmd.creation_flags(CREATE_NO_WINDOW);
            let _ = cmd.status();

            if !cache_path.exists() || std::fs::metadata(&cache_path).map(|m| m.len()).unwrap_or(0) == 0 {
                let mut fallback = Command::new(&ffmpeg_bin);
                fallback
                    .args([
                        "-y",
                        "-i",
                        clean,
                        "-frames:v",
                        "1",
                        "-vf",
                        "scale=360:-2",
                        "-q:v",
                        "6",
                    ])
                    .arg(&cache_path)
                    .stdin(Stdio::null())
                    .stdout(Stdio::null())
                    .stderr(Stdio::null());
                #[cfg(windows)]
                fallback.creation_flags(CREATE_NO_WINDOW);
                let _ = fallback.status();
            }
        }

        let bytes = std::fs::read(&cache_path).map_err(|e| e.to_string())?;
        if bytes.is_empty() {
            return Err("Thumbnail could not be generated.".to_string());
        }
        Ok(format!("data:image/jpeg;base64,{}", encode_base64(&bytes)))
    })
    .await
    .map_err(|e| e.to_string())?
}

fn validate_new_stem(new_stem: &str) -> Result<String, String> {
    let trimmed = new_stem.trim().trim_end_matches('.');
    if trimmed.is_empty() {
        return Err("Filename cannot be empty.".to_string());
    }
    if trimmed.contains("..")
        || trimmed.chars().any(|c| {
            matches!(c, '<' | '>' | ':' | '"' | '/' | '\\' | '|' | '?' | '*') || c.is_control()
        })
    {
        return Err("Filename contains invalid characters.".to_string());
    }
    Ok(trimmed.to_string())
}

fn is_subtitle_ext(ext: &str) -> bool {
    matches!(
        ext.to_ascii_lowercase().as_str(),
        "vtt" | "srt" | "ass" | "ssa" | "sub" | "sbv" | "ttml" | "lrc" | "srv1" | "srv2" | "srv3"
    )
}

fn find_sidecar_subtitles(media_path: &Path) -> Vec<PathBuf> {
    let mut matches = Vec::new();
    let Some(parent) = media_path.parent() else {
        return matches;
    };
    let Some(stem) = media_path.file_stem().and_then(|s| s.to_str()) else {
        return matches;
    };
    let stem_lower = stem.to_lowercase();
    let prefix_lower = format!("{}.", stem_lower);

    let Ok(entries) = std::fs::read_dir(parent) else {
        return matches;
    };
    for entry in entries.flatten() {
        let p = entry.path();
        if !p.is_file() || p == media_path {
            continue;
        }
        let Some(ext) = p.extension().and_then(|e| e.to_str()) else {
            continue;
        };
        if !is_subtitle_ext(ext) {
            continue;
        }
        let Some(cand_stem) = p.file_stem().and_then(|s| s.to_str()) else {
            continue;
        };
        let cand_lower = cand_stem.to_lowercase();
        if cand_lower == stem_lower || cand_lower.starts_with(&prefix_lower) {
            matches.push(p);
        }
    }
    matches
}

#[tauri::command]
fn rename_library_file(app: AppHandle, path: String, new_stem: String) -> Result<LibraryItem, String> {
    let clean_stem = validate_new_stem(&new_stem)?;
    let clean_path = path.strip_prefix(r"\\?\").unwrap_or(&path);
    let old_path = PathBuf::from(clean_path);
    if !old_path.is_file() {
        return Err("File no longer exists.".to_string());
    }

    let parent = old_path.parent().ok_or("Invalid file path.")?;
    let old_stem = old_path
        .file_stem()
        .and_then(|s| s.to_str())
        .unwrap_or("")
        .to_string();
    let ext = old_path
        .extension()
        .and_then(|e| e.to_str())
        .unwrap_or("");
    let new_name = if ext.is_empty() {
        clean_stem.clone()
    } else {
        format!("{}.{}", clean_stem, ext)
    };
    let new_path = parent.join(new_name);

    if new_path == old_path {
        let root_dir = PathBuf::from(read_settings(&app).download_dir);
        return build_library_item(&old_path, &root_dir)
            .ok_or_else(|| "Could not read file info.".to_string());
    }

    if new_path.exists() {
        return Err("A file with that name already exists.".to_string());
    }

    let sidecars = find_sidecar_subtitles(&old_path);
    std::fs::rename(&old_path, &new_path).map_err(|e| e.to_string())?;

    for sub_path in sidecars {
        if let Some(sub_name) = sub_path.file_name().and_then(|s| s.to_str()) {
            if sub_name.len() >= old_stem.len()
                && sub_name[..old_stem.len()].eq_ignore_ascii_case(&old_stem)
            {
                let suffix = &sub_name[old_stem.len()..];
                let new_sub = parent.join(format!("{}{}", clean_stem, suffix));
                if !new_sub.exists() {
                    let _ = std::fs::rename(&sub_path, &new_sub);
                }
            }
        }
    }

    let root_dir = PathBuf::from(read_settings(&app).download_dir);
    build_library_item(&new_path, &root_dir).ok_or_else(|| "Could not read renamed file.".to_string())
}

#[derive(Serialize, Clone)]
pub struct MediaStreamInfo {
    pub url: String,
    pub kind: String,
    pub subtitle_urls: Vec<(String, String)>,
}

fn percent_encode_path(input: &str) -> String {
    let mut out = String::with_capacity(input.len() * 2);
    for b in input.as_bytes() {
        match b {
            b'A'..=b'Z' | b'a'..=b'z' | b'0'..=b'9' | b'-' | b'_' | b'.' | b'~' => {
                out.push(*b as char);
            }
            _ => {
                out.push_str(&format!("%{:02X}", b));
            }
        }
    }
    out
}

fn percent_decode_str(input: &str) -> Option<String> {
    let bytes = input.as_bytes();
    let mut out = Vec::with_capacity(bytes.len());
    let mut i = 0;
    while i < bytes.len() {
        if bytes[i] == b'%' {
            if i + 2 >= bytes.len() {
                return None;
            }
            let hex = std::str::from_utf8(&bytes[i + 1..i + 3]).ok()?;
            let val = u8::from_str_radix(hex, 16).ok()?;
            out.push(val);
            i += 3;
        } else if bytes[i] == b'+' {
            out.push(b' ');
            i += 1;
        } else {
            out.push(bytes[i]);
            i += 1;
        }
    }
    String::from_utf8(out).ok()
}

fn media_mime_type(path: &Path) -> &'static str {
    match path
        .extension()
        .and_then(|e| e.to_str())
        .map(|s| s.to_ascii_lowercase())
        .as_deref()
    {
        Some("mp4") | Some("m4v") => "video/mp4",
        Some("webm") => "video/webm",
        Some("mkv") => "video/x-matroska",
        Some("mov") => "video/quicktime",
        Some("avi") => "video/x-msvideo",
        Some("mp3") => "audio/mpeg",
        Some("m4a") | Some("aac") => "audio/mp4",
        Some("wav") => "audio/wav",
        Some("flac") => "audio/flac",
        Some("ogg") | Some("opus") => "audio/ogg",
        Some("vtt") => "text/vtt; charset=utf-8",
        Some("srt") => "text/plain; charset=utf-8",
        Some("png") => "image/png",
        Some("jpg") | Some("jpeg") => "image/jpeg",
        Some("webp") => "image/webp",
        Some("gif") => "image/gif",
        _ => "application/octet-stream",
    }
}

fn parse_byte_range(header_val: &str, total_len: u64) -> Option<(u64, u64)> {
    if total_len == 0 {
        return None;
    }
    let spec = header_val.trim().strip_prefix("bytes=")?;
    let first = spec.split(',').next()?.trim();
    let (start_str, end_str) = first.split_once('-')?;

    let (start, mut end) = if start_str.is_empty() {
        let suffix_len = end_str.trim().parse::<u64>().ok()?;
        if suffix_len == 0 {
            return None;
        }
        let s = total_len.saturating_sub(suffix_len);
        (s, total_len - 1)
    } else {
        let s = start_str.trim().parse::<u64>().ok()?;
        if s >= total_len {
            return None;
        }
        let e = if end_str.trim().is_empty() {
            const MAX_CHUNK: u64 = 2 * 1024 * 1024;
            (s + MAX_CHUNK - 1).min(total_len - 1)
        } else {
            end_str.trim().parse::<u64>().ok()?.min(total_len - 1)
        };
        (s, e)
    };

    if end < start {
        end = start;
    }
    Some((start, end))
}

fn make_vidramedia_url(path: &Path) -> String {
    let encoded = percent_encode_path(&path.to_string_lossy());
    #[cfg(windows)]
    {
        format!("http://vidramedia.localhost/?path={}", encoded)
    }
    #[cfg(not(windows))]
    {
        format!("vidramedia://localhost/?path={}", encoded)
    }
}

fn handle_vidramedia_request(
    app: &AppHandle,
    request: tauri::http::Request<Vec<u8>>,
) -> tauri::http::Response<Vec<u8>> {
    let empty_resp = |status: u16| {
        tauri::http::Response::builder()
            .status(status)
            .body(Vec::new())
            .unwrap()
    };

    let Some(query) = request.uri().query() else {
        return empty_resp(400);
    };
    let Some(raw_path) = query
        .split('&')
        .find_map(|pair| pair.strip_prefix("path="))
    else {
        return empty_resp(400);
    };
    let Some(decoded_path) = percent_decode_str(raw_path) else {
        return empty_resp(400);
    };

    let settings = read_settings(app);
    let Ok(file_canon) = std::fs::canonicalize(Path::new(&decoded_path)) else {
        return empty_resp(404);
    };
    let in_download_dir = std::fs::canonicalize(Path::new(&settings.download_dir))
        .map(|root| file_canon.starts_with(&root))
        .unwrap_or(false);
    let in_allowed = app
        .try_state::<AllowedMediaState>()
        .map(|st| st.paths.lock().unwrap().contains(&file_canon))
        .unwrap_or(false);
    if (!in_download_dir && !in_allowed) || !file_canon.is_file() {
        return empty_resp(403);
    }

    let Ok(mut file) = std::fs::File::open(&file_canon) else {
        return empty_resp(404);
    };
    let Ok(meta) = file.metadata() else {
        return empty_resp(500);
    };
    let total_len = meta.len();
    let mime = media_mime_type(&file_canon);

    if let Some(range_header) = request
        .headers()
        .get("range")
        .and_then(|v| v.to_str().ok())
    {
        let Some((start, end)) = parse_byte_range(range_header, total_len) else {
            return tauri::http::Response::builder()
                .status(416)
                .header("Content-Range", format!("bytes */{}", total_len))
                .body(Vec::new())
                .unwrap();
        };
        let chunk_len = (end - start + 1) as usize;
        if file.seek(SeekFrom::Start(start)).is_err() {
            return empty_resp(500);
        }
        let mut buf = vec![0u8; chunk_len];
        if file.read_exact(&mut buf).is_err() {
            return empty_resp(500);
        }
        return tauri::http::Response::builder()
            .status(206)
            .header("Content-Type", mime)
            .header("Accept-Ranges", "bytes")
            .header("Content-Range", format!("bytes {}-{}/{}", start, end, total_len))
            .header("Content-Length", chunk_len.to_string())
            .header("Access-Control-Allow-Origin", "*")
            .body(buf)
            .unwrap();
    }

    let mut buf = Vec::with_capacity(total_len.min(16 * 1024 * 1024) as usize);
    if file.read_to_end(&mut buf).is_err() {
        return empty_resp(500);
    }
    tauri::http::Response::builder()
        .status(200)
        .header("Content-Type", mime)
        .header("Accept-Ranges", "bytes")
        .header("Content-Length", buf.len().to_string())
        .header("Access-Control-Allow-Origin", "*")
        .body(buf)
        .unwrap()
}

#[tauri::command]
fn get_media_stream_info(
    _app: AppHandle,
    allowed_media: State<'_, AllowedMediaState>,
    path: String,
) -> Result<Option<MediaStreamInfo>, String> {
    let clean_path = path.strip_prefix(r"\\?\").unwrap_or(&path);
    let target = Path::new(clean_path);
    if !target.is_file() {
        return Err("File no longer exists.".to_string());
    }

    let Ok(file_canon) = std::fs::canonicalize(target) else {
        return Ok(None);
    };

    let ext = file_canon
        .extension()
        .and_then(|e| e.to_str())
        .unwrap_or("")
        .to_ascii_lowercase();
    let is_supported_media = matches!(
        ext.as_str(),
        "mp4" | "m4v" | "webm" | "mkv" | "mov" | "avi" | "flv" | "wmv" | "mp3" | "m4a" | "wav" | "flac" | "ogg" | "opus" | "aac" | "png" | "jpg" | "jpeg" | "webp" | "gif"
    );
    if !is_supported_media {
        return Ok(None);
    }

    {
        let mut set = allowed_media.paths.lock().unwrap();
        set.insert(file_canon.clone());
    }

    let kind = if matches!(ext.as_str(), "mp3" | "m4a" | "wav" | "flac" | "ogg" | "opus" | "aac") {
        "audio".to_string()
    } else {
        "video".to_string()
    };

    let mut subtitle_urls = Vec::new();
    for sub in find_sidecar_subtitles(&file_canon) {
        if sub
            .extension()
            .and_then(|e| e.to_str())
            .map(|e| e.eq_ignore_ascii_case("vtt"))
            .unwrap_or(false)
        {
            if let Ok(sub_canon) = std::fs::canonicalize(&sub) {
                allowed_media.paths.lock().unwrap().insert(sub_canon.clone());
                let label = sub_canon
                    .file_stem()
                    .and_then(|s| s.to_str())
                    .and_then(|s| s.rsplit('.').next())
                    .unwrap_or("Subtitle")
                    .to_string();
                subtitle_urls.push((label, make_vidramedia_url(&sub_canon)));
            }
        }
    }

    Ok(Some(MediaStreamInfo {
        url: make_vidramedia_url(&file_canon),
        kind,
        subtitle_urls,
    }))
}

fn default_overlay_scale() -> u32 {
    25
}

fn default_overlay_opacity() -> f64 {
    1.0
}

fn default_one_f64() -> f64 {
    1.0
}

fn default_text_size() -> u32 {
    38
}

fn default_text_color() -> String {
    "white".to_string()
}

fn default_music_volume() -> f64 {
    0.35
}

fn escape_ffmpeg_filter_path(path: &str) -> String {
    path.replace('\\', "/")
        .replace(':', r"\:")
        .replace('\'', r"\'")
        .replace('[', r"\[")
        .replace(']', r"\]")
}

fn escape_ffmpeg_drawtext(text: &str) -> String {
    text.replace('\\', r"\\")
        .replace(':', r"\:")
        .replace('\'', r"\'")
        .replace('%', r"\%")
}

fn overlay_xy_expr(position: &str) -> &'static str {
    match position {
        "top-left" => "20:20",
        "top-right" => "W-w-20:20",
        "bottom-left" => "20:H-h-20",
        "center" => "(W-w)/2:(H-h)/2",
        _ => "W-w-20:H-h-20",
    }
}

fn text_xy_expr(position: &str) -> &'static str {
    match position {
        "top" => "x=(w-text_w)/2:y=36",
        "center" => "x=(w-text_w)/2:y=(h-text_h)/2",
        _ => "x=(w-text_w)/2:y=h-text_h-44",
    }
}

fn sanitize_drawtext_color(color: &str) -> &'static str {
    match color.trim().to_lowercase().as_str() {
        "yellow" | "#facc15" => "#facc15",
        "red" | "#ef4444" => "#ef4444",
        "cyan" | "#22d3ee" => "#22d3ee",
        "black" | "#000000" => "#000000",
        _ => "#ffffff",
    }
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

fn build_editor_filters(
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

#[tauri::command]
async fn capture_video_snapshot(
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
async fn export_edited_video(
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

#[tauri::command]
fn delete_library_file(path: String) -> Result<(), String> {
    let clean_path = path.strip_prefix(r"\\?\").unwrap_or(&path);
    let target = Path::new(clean_path);
    if !target.is_file() {
        return Err("File no longer exists.".to_string());
    }
    let sidecars = find_sidecar_subtitles(target);
    std::fs::remove_file(target).map_err(|e| e.to_string())?;
    for sub_path in sidecars {
        let _ = std::fs::remove_file(sub_path);
    }
    Ok(())
}

fn show_main_window(app: &tauri::AppHandle) {
    if let Some(window) = app.get_webview_window("main") {
        let _ = window.unminimize();
        let _ = window.show();
        let _ = window.set_focus();
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let minimize_to_tray_flag = Arc::new(AtomicBool::new(true));
    let minimize_flag_for_event = minimize_to_tray_flag.clone();

    let app = tauri::Builder::default()
        .register_uri_scheme_protocol("vidramedia", |ctx, request| {
            handle_vidramedia_request(ctx.app_handle(), request)
        })
        .plugin(tauri_plugin_single_instance::init(|app, _args, _cwd| {
            show_main_window(app);
        }))
        .setup(move |app| {
            let window = app
                .get_webview_window("main")
                .expect("main window is missing");
            let decoder =
                png::Decoder::new(std::io::Cursor::new(include_bytes!("../icons/icon.png")));
            let mut reader = decoder.read_info()?;
            let buffer_size = reader
                .output_buffer_size()
                .ok_or_else(|| std::io::Error::other("Invalid application icon dimensions"))?;
            let mut icon_data = vec![0; buffer_size];
            let icon_info = reader.next_frame(&mut icon_data)?;
            let icon = tauri::image::Image::new(
                &icon_data[..icon_info.buffer_size()],
                icon_info.width,
                icon_info.height,
            );
            window.set_icon(icon.clone())?;

            let settings = read_settings(app.handle());
            minimize_to_tray_flag.store(settings.minimize_to_tray, Ordering::Relaxed);

            app.manage(WindowBehaviorState {
                minimize_to_tray: minimize_to_tray_flag.clone(),
            });

            let (show_label, quit_label) = tray_labels_for_lang(&settings.language);
            let show_item = MenuItem::with_id(app, "show", show_label, true, None::<&str>)?;
            let quit_item = MenuItem::with_id(app, "quit", quit_label, true, None::<&str>)?;
            let menu = Menu::with_items(app, &[&show_item, &quit_item])?;

            app.manage(TrayMenuState {
                show_item,
                quit_item,
            });

            TrayIconBuilder::new()
                .icon(icon)
                .tooltip("Vidra")
                .menu(&menu)
                .show_menu_on_left_click(false)
                .on_menu_event(|app, event| match event.id.as_ref() {
                    "show" => show_main_window(app),
                    "quit" => app.exit(0),
                    _ => {}
                })
                .on_tray_icon_event(|tray, event| {
                    if let TrayIconEvent::Click {
                        button: MouseButton::Left,
                        button_state: MouseButtonState::Up,
                        ..
                    } = event
                    {
                        show_main_window(tray.app_handle());
                    }
                })
                .build(app)?;

            Ok(())
        })
        .on_window_event(move |window, event| {
            if let WindowEvent::CloseRequested { api, .. } = event {
                if minimize_flag_for_event.load(Ordering::Relaxed) {
                    api.prevent_close();
                    let _ = window.hide();
                }
            }
        })
        .manage(ProcessState {
            pids: Arc::new(Mutex::new(HashMap::new())),
        })
        .manage(AllowedMediaState {
            paths: Arc::new(Mutex::new(HashSet::new())),
        })
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_notification::init())
        .plugin(tauri_plugin_updater::Builder::new().build())
        .plugin(tauri_plugin_process::init())
        .invoke_handler(tauri::generate_handler![
            check_engines,
            check_ytdlp_update,
            update_ytdlp,
            setup_engines,
            get_settings,
            read_clipboard_text,
            save_settings,
            handle_queue_finished,
            cancel_shutdown,
            get_history,
            delete_history_item,
            clear_history,
            fetch_video_info,
            start_download,
            start_conversion,
            export_edited_video,
            capture_video_snapshot,
            cancel_task,
            open_downloads_folder,
            reveal_file,
            open_file,
            get_file_sizes,
            get_media_duration,
            read_text_file,
            list_library_files,
            get_library_thumbnail,
            get_media_stream_info,
            rename_library_file,
            delete_library_file
        ])
        .build(tauri::generate_context!())
        .expect("error while building tauri application");

    app.run(|app_handle, event| {
        if matches!(event, RunEvent::ExitRequested { .. } | RunEvent::Exit) {
            kill_all_processes(app_handle);
        }
    });
}

#[cfg(test)]
mod tests {
    use super::{
        append_ffmpeg_location_args, append_js_runtime_args, extract_zip_binaries,
        is_newer_version, unique_output_path, AppSettings,
    };

    #[test]
    fn unique_output_path_increments_suffix_when_files_exist() {
        let temp_dir = std::env::temp_dir().join(format!(
            "vidra_unique_out_test_{}",
            std::process::id()
        ));
        let _ = std::fs::remove_dir_all(&temp_dir);
        std::fs::create_dir_all(&temp_dir).unwrap();

        let first = unique_output_path(&temp_dir, "song", "mp3");
        assert_eq!(first, temp_dir.join("song.mp3"));
        std::fs::write(&first, b"").unwrap();

        let second = unique_output_path(&temp_dir, "song", "mp3");
        assert_eq!(second, temp_dir.join("song (1).mp3"));
        std::fs::write(&second, b"").unwrap();

        let third = unique_output_path(&temp_dir, "song", "mp3");
        assert_eq!(third, temp_dir.join("song (2).mp3"));

        let _ = std::fs::remove_dir_all(&temp_dir);
    }

    #[test]
    fn js_runtime_args_are_added_when_deno_exists_in_bin_dir() {
        let temp_dir = std::env::temp_dir().join(format!(
            "vidra_deno_test_{}",
            std::process::id()
        ));
        let _ = std::fs::create_dir_all(&temp_dir);
        let deno_path = temp_dir.join(super::platform_bin_name("deno"));

        let mut args_without = Vec::new();
        let _ = std::fs::remove_file(&deno_path);
        append_js_runtime_args(&mut args_without, &temp_dir);
        assert!(args_without.is_empty());

        std::fs::write(&deno_path, b"").unwrap();
        let mut args_with = Vec::new();
        append_js_runtime_args(&mut args_with, &temp_dir);
        assert_eq!(
            args_with,
            [
                "--js-runtimes".to_string(),
                format!("deno:{}", temp_dir.to_string_lossy())
            ]
        );

        let _ = std::fs::remove_file(&deno_path);
        let _ = std::fs::remove_dir(&temp_dir);
    }

    #[test]
    fn version_comparison_detects_newer_ytdlp_releases() {
        assert!(is_newer_version("2025.03.21", "2025.04.10"));
        assert!(is_newer_version("2025.03.21", "v2025.03.22"));
        assert!(!is_newer_version("2025.03.21", "2025.03.21"));
        assert!(!is_newer_version("2025.04.10", "2025.03.21"));
        assert!(!is_newer_version("2025.03.21.232805", "2025.03.21"));
    }

    #[test]
    fn validate_new_stem_rejects_invalid_characters() {
        assert_eq!(super::validate_new_stem("My Video").unwrap(), "My Video");
        assert!(super::validate_new_stem("   ").is_err());
        assert!(super::validate_new_stem("bad/name").is_err());
        assert!(super::validate_new_stem("bad:name").is_err());
    }

    #[test]
    fn existing_settings_deserialize_with_defaults() {
        let settings: AppSettings = serde_json::from_str(
            r#"{"download_dir":"C:\\Downloads","convert_to_download_dir":false,"language":"en","theme":"dark","cookies_browser":"chrome"}"#,
        )
            .unwrap();
        assert!(!settings.clipboard_monitor_enabled);
        assert!(settings.minimize_to_tray);
        assert!(!settings.sponsorblock_enabled);
        assert_eq!(settings.max_concurrent_downloads, 2);
        assert!(!settings.rate_limit_enabled);
        assert_eq!(settings.rate_limit, "5M");
        assert!(settings.embed_metadata);
        assert_eq!(settings.filename_template, "title");
    }

    #[test]
    fn normalize_rate_limit_accepts_custom_speeds() {
        assert_eq!(super::normalize_rate_limit("5"), "5M");
        assert_eq!(super::normalize_rate_limit("2.5"), "2.5M");
        assert_eq!(super::normalize_rate_limit("12M"), "12M");
        assert_eq!(super::normalize_rate_limit("500K"), "500K");
        assert_eq!(super::normalize_rate_limit("invalid"), "5M");
    }

    #[test]
    fn ffmpeg_location_args_are_added_only_when_local_ffmpeg_exists() {
        let temp_dir = std::env::temp_dir().join(format!(
            "vidra_ffmpeg_loc_test_{}",
            std::process::id()
        ));
        let _ = std::fs::remove_dir_all(&temp_dir);
        std::fs::create_dir_all(&temp_dir).unwrap();

        let mut args_without = Vec::new();
        append_ffmpeg_location_args(&mut args_without, &temp_dir);
        assert!(args_without.is_empty());

        let ffmpeg_path = temp_dir.join(super::platform_bin_name("ffmpeg"));
        std::fs::write(&ffmpeg_path, b"").unwrap();
        let mut args_with = Vec::new();
        append_ffmpeg_location_args(&mut args_with, &temp_dir);
        assert_eq!(
            args_with,
            [
                "--ffmpeg-location".to_string(),
                temp_dir.to_string_lossy().to_string()
            ]
        );

        let _ = std::fs::remove_dir_all(&temp_dir);
    }

    #[test]
    fn extract_zip_binaries_extracts_both_ffmpeg_and_ffprobe() {
        use std::io::Write;

        let temp_dir = std::env::temp_dir().join(format!(
            "vidra_zip_extract_test_{}",
            std::process::id()
        ));
        let _ = std::fs::remove_dir_all(&temp_dir);
        std::fs::create_dir_all(&temp_dir).unwrap();

        let zip_path = temp_dir.join("bundle.zip");
        {
            let file = std::fs::File::create(&zip_path).unwrap();
            let mut zip = zip::ZipWriter::new(file);
            let options = zip::write::SimpleFileOptions::default();
            zip.start_file("ffmpeg-master/bin/ffmpeg.exe", options).unwrap();
            zip.write_all(b"ffmpeg-bytes").unwrap();
            zip.start_file("ffmpeg-master/bin/ffprobe.exe", options).unwrap();
            zip.write_all(b"ffprobe-bytes").unwrap();
            zip.finish().unwrap();
        }

        let ffmpeg_out = temp_dir.join("ffmpeg.exe");
        let ffprobe_out = temp_dir.join("ffprobe.exe");
        extract_zip_binaries(
            &zip_path,
            &[
                ("ffmpeg.exe", ffmpeg_out.clone()),
                ("ffprobe.exe", ffprobe_out.clone()),
            ],
        )
        .unwrap();

        assert_eq!(std::fs::read(&ffmpeg_out).unwrap(), b"ffmpeg-bytes");
        assert_eq!(std::fs::read(&ffprobe_out).unwrap(), b"ffprobe-bytes");

        let _ = std::fs::remove_dir_all(&temp_dir);
    }

    #[test]
    fn subtitle_extraction_prefers_manual_and_filters_live_chat() {
        let json: serde_json::Value = serde_json::json!({
            "subtitles": {
                "live_chat": [{"name": "Live Chat"}],
                "tr": [{"name": "Turkish"}],
                "en": [{"name": "English"}]
            },
            "automatic_captions": {
                "tr": [{"name": "Turkish", "url": "https://www.youtube.com/api/timedtext?lang=tr"}],
                "de": [{"name": "German", "url": "https://www.youtube.com/api/timedtext?lang=de"}],
                "es": [{"name": "Spanish", "url": "https://www.youtube.com/api/timedtext?lang=tr&tlang=es"}]
            }
        });
        let tracks = super::extract_subtitle_tracks(&json);
        assert_eq!(tracks.len(), 3);
        assert_eq!(tracks[0].code, "tr");
        assert!(!tracks[0].is_auto);
        assert_eq!(tracks[1].code, "en");
        assert!(!tracks[1].is_auto);
        assert_eq!(tracks[2].code, "de");
        assert!(tracks[2].is_auto);
    }

    #[test]
    fn sponsorblock_and_cookies_normalization_defaults_safely() {
        assert_eq!(
            super::normalize_sponsorblock_categories("sponsor, invalid, outro, sponsor"),
            "sponsor,outro"
        );
        assert_eq!(super::normalize_sponsorblock_categories("bad"), "sponsor");
        assert_eq!(super::normalize_sponsorblock_mode("mark"), "mark");
        assert_eq!(super::normalize_sponsorblock_mode("other"), "remove");
        assert_eq!(super::normalize_cookies_source("firefox"), "firefox");
        assert_eq!(super::normalize_cookies_source("file"), "file");
        assert_eq!(super::normalize_cookies_source("chrome"), "none");
    }

    #[test]
    fn delete_library_file_removes_matching_sidecar_subtitles() {
        let temp_dir = std::env::temp_dir().join(format!(
            "vidra_sidecar_del_test_{}",
            std::process::id()
        ));
        let _ = std::fs::remove_dir_all(&temp_dir);
        std::fs::create_dir_all(&temp_dir).unwrap();

        let video = temp_dir.join("My Video.mp4");
        let sub_tr = temp_dir.join("My Video.tr-orig.vtt");
        let sub_en = temp_dir.join("My Video.en.srt");
        let other_sub = temp_dir.join("My Video 2.tr.vtt");

        std::fs::write(&video, b"vid").unwrap();
        std::fs::write(&sub_tr, b"tr").unwrap();
        std::fs::write(&sub_en, b"en").unwrap();
        std::fs::write(&other_sub, b"other").unwrap();

        super::delete_library_file(video.to_string_lossy().to_string()).unwrap();

        assert!(!video.exists());
        assert!(!sub_tr.exists());
        assert!(!sub_en.exists());
        assert!(other_sub.exists());

        let _ = std::fs::remove_dir_all(&temp_dir);
    }

    #[test]
    fn video_format_selector_respects_codec_and_height() {
        let h264 = super::build_video_format_selector("1080p", "h264");
        assert!(h264.contains("height<=1080") && h264.contains("vcodec^=avc"));

        let av1 = super::build_video_format_selector("720p", "av1");
        assert!(av1.contains("height<=720") && av1.contains("vcodec^=av01"));

        let auto = super::build_video_format_selector("Best", "auto");
        assert_eq!(auto, "bestvideo+bestaudio/best");

        assert_eq!(super::normalize_audio_bitrate(Some("320K")), "320K");
        assert_eq!(super::normalize_audio_bitrate(Some("128k")), "128K");
        assert_eq!(super::normalize_audio_bitrate(None), "0");
        assert_eq!(super::normalize_concurrent_fragments(0), 1);
        assert_eq!(super::normalize_concurrent_fragments(99), 16);
    }

    #[test]
    fn vidramedia_range_and_percent_encoding_work_correctly() {
        let original = r"C:\Users\Test\Downloads\Video (1) #Türkçe.mp4";
        let encoded = super::percent_encode_path(original);
        let decoded = super::percent_decode_str(&encoded).unwrap();
        assert_eq!(decoded, original);

        assert_eq!(super::parse_byte_range("bytes=0-1023", 5000), Some((0, 1023)));
        assert_eq!(super::parse_byte_range("bytes=100-", 500), Some((100, 499)));
        assert_eq!(super::parse_byte_range("bytes=-100", 500), Some((400, 499)));
        assert_eq!(super::parse_byte_range("bytes=600-", 500), None);
    }

    #[test]
    fn editor_filter_builder_handles_crop_rotate_speed_and_volume() {
        let req = super::EditorExportRequest {
            id: "ed-1".to_string(),
            input_path: "test.mp4".to_string(),
            output_format: "MP4".to_string(),
            quality: "Same quality".to_string(),
            start_sec: Some(2.0),
            end_sec: Some(10.0),
            aspect_ratio: "9:16".to_string(),
            rotate_deg: 90,
            flip_h: true,
            flip_v: false,
            speed: 1.5,
            volume: 1.5,
            mute: false,
            fast_copy: false,
            reverse: true,
            fade_in_sec: 1.0,
            fade_out_sec: 1.0,
            brightness: 0.1,
            contrast: 1.1,
            saturation: 1.2,
            color_preset: "vivid".to_string(),
            blur: 2.0,
            stabilize: true,
            text_content: "Hello Vidra!".to_string(),
            text_size: 40,
            text_color: "yellow".to_string(),
            text_position: "bottom".to_string(),
            text_x: None,
            text_y: None,
            normalize_audio: true,
            bg_music_path: None,
            bg_music_volume: 0.35,
            bg_music_replace: false,
            extra_clips: Vec::new(),
            subtitle_path: None,
            subtitle_burn: false,
            overlay_path: Some("logo.png".to_string()),
            overlay_position: "top-right".to_string(),
            overlay_x: None,
            overlay_y: None,
            overlay_scale_pct: 25,
            overlay_opacity: 0.85,
            overlay_start_sec: None,
            overlay_end_sec: None,
        };
        let (vf, af, needs_reencode) = super::build_editor_filters(&req, Some(10.0));
        assert!(needs_reencode);
        assert!(vf.iter().any(|f| f.contains("crop=")));
        assert!(vf.iter().any(|f| f == "transpose=1"));
        assert!(vf.iter().any(|f| f == "hflip"));
        assert!(vf.iter().any(|f| f == "deshake"));
        assert!(vf.iter().any(|f| f.starts_with("drawtext=")));
        assert!(vf.iter().any(|f| f == "reverse"));
        assert!(af.iter().any(|f| f.starts_with("loudnorm=")));
        assert!(af.iter().any(|f| f == "areverse"));
        assert_eq!(
            super::escape_ffmpeg_filter_path(r"C:\Users\Test\sub's [1].srt"),
            r"C\:/Users/Test/sub\'s \[1\].srt"
        );
        assert_eq!(super::overlay_xy_expr("top-right"), "W-w-20:20");
    }
}