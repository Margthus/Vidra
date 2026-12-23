use std::path::PathBuf;
use std::process::Command;
use std::sync::atomic::Ordering;
use std::time::Duration;
use tauri::{AppHandle, Emitter, Manager};

#[cfg(windows)]
use std::os::windows::process::CommandExt;

#[cfg(windows)]
use crate::models::CREATE_NO_WINDOW;
use crate::models::{
    default_concurrent_fragments, default_cookies_source, default_filename_template,
    default_language, default_max_concurrent, default_preferred_codec, default_rate_limit,
    default_sponsorblock_categories, default_sponsorblock_mode, default_theme,
    normalize_concurrent_fragments, normalize_cookies_source, normalize_filename_template,
    normalize_max_concurrent, normalize_preferred_codec, normalize_rate_limit,
    normalize_sponsorblock_categories, normalize_sponsorblock_mode, AllEnginesUpdateInfo,
    AppSettings, EngineStatus, HistoryItem, TrayMenuState, WindowBehaviorState, YtdlpUpdateInfo,
};
use crate::services::engine_manager;
use crate::system::get_data_dir;
use crate::system::notifications::send_queue_finished_notification;
use crate::system::tray::{show_main_window, tray_labels_for_lang};

pub(crate) fn read_settings(app: &AppHandle) -> AppSettings {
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

pub(crate) fn write_settings(app: &AppHandle, settings: &AppSettings) -> Result<(), String> {
    let dir = get_data_dir(app)?;
    let file_path = dir.join("settings.json");
    let json = serde_json::to_string_pretty(settings).map_err(|e| e.to_string())?;
    std::fs::write(file_path, json).map_err(|e| e.to_string())
}

pub(crate) fn read_history(app: &AppHandle) -> Vec<HistoryItem> {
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

pub(crate) fn write_history(app: &AppHandle, items: &[HistoryItem]) -> Result<(), String> {
    let dir = get_data_dir(app)?;
    let file_path = dir.join("history.json");
    let json = serde_json::to_string_pretty(items).map_err(|e| e.to_string())?;
    std::fs::write(file_path, json).map_err(|e| e.to_string())
}

pub(crate) fn append_history_item(app: &AppHandle, item: HistoryItem) {
    let mut items = read_history(app);
    items.insert(0, item);
    if items.len() > 200 {
        items.truncate(200);
    }
    let _ = write_history(app, &items);
    let _ = app.emit("history-updated", ());
}

#[tauri::command]
pub(crate) fn get_settings(app: AppHandle) -> AppSettings {
    read_settings(&app)
}

#[tauri::command]
pub(crate) async fn read_clipboard_text() -> Result<String, String> {
    tokio::task::spawn_blocking(|| {
        let mut clipboard = arboard::Clipboard::new().map_err(|e| e.to_string())?;
        clipboard.get_text().map_err(|e| e.to_string())
    })
        .await
        .map_err(|e| e.to_string())?
}

#[tauri::command]
pub(crate) fn save_settings(app: AppHandle, mut settings: AppSettings) -> Result<AppSettings, String> {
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
pub(crate) fn handle_queue_finished(app: AppHandle, completed_count: usize, action: String) {
    let settings = read_settings(&app);
    send_queue_finished_notification(&app, &settings.language, completed_count);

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
pub(crate) fn cancel_shutdown() -> Result<(), String> {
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
pub(crate) fn get_history(app: AppHandle) -> Vec<HistoryItem> {
    read_history(&app)
}

#[tauri::command]
pub(crate) fn delete_history_item(app: AppHandle, id: String) -> Result<Vec<HistoryItem>, String> {
    let mut items = read_history(&app);
    items.retain(|item| item.id != id);
    write_history(&app, &items)?;
    Ok(items)
}

#[tauri::command]
pub(crate) fn clear_history(app: AppHandle) -> Result<(), String> {
    write_history(&app, &[])
}


#[tauri::command]
pub(crate) async fn check_engines(app: AppHandle) -> Result<EngineStatus, String> {
    engine_manager::check_engines(app).await
}

#[tauri::command]
pub(crate) async fn check_ytdlp_update(app: AppHandle) -> Result<YtdlpUpdateInfo, String> {
    engine_manager::check_ytdlp_update(app).await
}

#[tauri::command]
pub(crate) async fn check_all_engines_update(
    app: AppHandle,
) -> Result<AllEnginesUpdateInfo, String> {
    engine_manager::check_all_engines_update(app).await
}

#[tauri::command]
pub(crate) async fn update_ytdlp(app: AppHandle) -> Result<EngineStatus, String> {
    engine_manager::update_ytdlp(app).await
}

#[tauri::command]
pub(crate) async fn update_engine(app: AppHandle, target: String) -> Result<EngineStatus, String> {
    engine_manager::update_engine(app, target).await
}

#[tauri::command]
pub(crate) async fn setup_engines(
    app: AppHandle,
    force_update: bool,
) -> Result<EngineStatus, String> {
    engine_manager::setup_engines(app, force_update).await
}