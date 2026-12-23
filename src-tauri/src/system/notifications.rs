use tauri::AppHandle;
use tauri_plugin_notification::NotificationExt;

pub(crate) fn queue_finished_text_for_lang(lang: &str, count: usize) -> String {
    match lang {
        "tr" => format!("{} indirme tamamlandı.", count),
        "es" => format!("{} descargas completadas.", count),
        "de" => format!("{} Downloads abgeschlossen.", count),
        "fr" => format!("{} téléchargements terminés.", count),
        _ => format!("{} download(s) completed.", count),
    }
}

pub(crate) fn send_queue_finished_notification(app: &AppHandle, lang: &str, completed_count: usize) {
    let body = queue_finished_text_for_lang(lang, completed_count);
    let _ = app
        .notification()
        .builder()
        .title("Vidra")
        .body(&body)
        .show();
}