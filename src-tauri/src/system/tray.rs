use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::Arc;
use tauri::{
    menu::{Menu, MenuItem},
    tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent},
    App, AppHandle, Manager,
};

use crate::commands::settings::read_settings;
use crate::models::{TrayMenuState, WindowBehaviorState};

pub(crate) fn tray_labels_for_lang(lang: &str) -> (&'static str, &'static str) {
    match lang {
        "tr" => ("Vidra'yı Aç", "Çıkış"),
        "es" => ("Abrir Vidra", "Salir"),
        "de" => ("Vidra öffnen", "Beenden"),
        "fr" => ("Ouvrir Vidra", "Quitter"),
        _ => ("Open Vidra", "Quit"),
    }
}

pub(crate) fn show_main_window(app: &AppHandle) {
    if let Some(window) = app.get_webview_window("main") {
        let _ = window.unminimize();
        let _ = window.show();
        let _ = window.set_focus();
    }
}

pub(crate) fn setup_tray(
    app: &mut App,
    minimize_to_tray_flag: Arc<AtomicBool>,
) -> Result<(), Box<dyn std::error::Error>> {
    let window = app
        .get_webview_window("main")
        .expect("main window is missing");
    let decoder = png::Decoder::new(std::io::Cursor::new(include_bytes!("../../icons/icon.png")));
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
        minimize_to_tray: minimize_to_tray_flag,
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
}