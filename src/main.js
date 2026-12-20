const { getCurrentWindow } = window.__TAURI__.window;
const { invoke } = window.__TAURI__.core;
const { listen } = window.__TAURI__.event;
const { open } = window.__TAURI__.dialog;
const appWindow = getCurrentWindow();

const ICON_CANCEL = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`;
const ICON_DONE = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>`;
const ICON_RETRY = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>`;
const ICON_FOLDER = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>`;
const ICON_ARROW_UP = `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="18 15 12 9 6 15"/></svg>`;
const ICON_ARROW_DOWN = `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>`;
const ICON_GRIP = `<svg width="12" height="16" viewBox="0 0 12 16" fill="currentColor"><circle cx="3.5" cy="3" r="1.2"/><circle cx="8.5" cy="3" r="1.2"/><circle cx="3.5" cy="8" r="1.2"/><circle cx="8.5" cy="8" r="1.2"/><circle cx="3.5" cy="13" r="1.2"/><circle cx="8.5" cy="13" r="1.2"/></svg>`;

const TRANSLATIONS = {
  en: {
    nav_download: "Download",
    nav_convert: "Convert",
    nav_history: "History",
    nav_settings: "Settings",
    fetch: "Fetch",
    fetching: "Fetching...",
    preview_placeholder_title: "Video title appears here",
    preview_placeholder_meta: "Channel name · 12:34",
    trim_full_video: "Full video",
    trim_reset_title: "Reset to full video",
    mode_video: "Video",
    mode_audio: "Audio",
    btn_download: "Download",
    playlist_badge: "PLAYLIST",
    select_all: "Select all",
    deselect_all: "Deselect all",
    selected_count: "{selected} / {total} selected",
    queued_waiting: "Queued...",
    queue: "Queue",
    post_action_none: "After queue: Do nothing",
    post_action_sleep: "After queue: Sleep",
    post_action_shutdown: "After queue: Shut down",
    shutdown_popup_title: "Shutting Down",
    shutdown_popup_desc: "All downloads finished. Your computer will shut down in {seconds} seconds.",
    btn_cancel_shutdown: "Cancel Shutdown",
    pause_all: "Pause all",
    resume_all: "Resume all",
    paused: "Paused",
    move_up_title: "Move up",
    move_down_title: "Move down",
    drag_reorder_title: "Hold and drag to reorder",
    cancel_all: "Cancel all",
    clear_finished: "Clear finished",
    empty_download_queue: "No active downloads. Paste a link above and click Fetch.",
    convert_heading: "Convert files",
    convert_sub: "Change the format of any video or audio file on your computer.",
    drop_title: "Drop files here",
    drop_sub: 'or <span class="accent-link">browse your computer</span> · MP4, MKV, MOV, MP3, WAV, FLAC and more',
    convert_to: "CONVERT TO",
    quality_same: "Same quality",
    quality_high: "High (1080p)",
    quality_medium: "Medium (720p)",
    quality_compressed: "Compressed (Small)",
    btn_convert: "Convert",
    empty_convert_queue: "No active conversions. Select files above, choose a format, and click Convert.",
    history_heading: "History",
    history_sub: "Your completed downloads and conversions.",
    clear_history: "Clear history",
    filter_all: "All",
    filter_downloads: "Downloads",
    filter_conversions: "Conversions",
    empty_history: "No history records found for this view.",
    badge_download: "Download",
    badge_convert: "Convert",
    settings_heading: "Settings",
    settings_sub: "Configure folders, output behavior, and media engines.",
    settings_group_general: "General & Appearance",
    settings_group_downloads: "Downloads & Network",
    settings_group_storage: "Folders & Media Engines",
    settings_lang_label: "Language",
    settings_lang_desc: "Choose the interface language.",
    settings_theme_label: "Theme",
    settings_theme_desc: "Choose the app appearance.",
    theme_dark: "Dark",
    theme_light: "Light",
    theme_system: "System default",
    settings_minimize_tray_label: "Minimize to system tray on close",
    settings_minimize_tray_desc: "Keep Vidra running in the background when clicking the close button.",
    settings_cookies_browser_label: "Browser Cookies",
    settings_cookies_browser_desc: "Use cookies from a browser to access videos.",
    cookies_none: "None",
    settings_clipboard_monitor_label: "Clipboard link detection",
    settings_clipboard_monitor_desc: "Fill the URL field when a video link is copied.",
    settings_sponsorblock_label: "Skip sponsors (SponsorBlock)",
    settings_sponsorblock_desc: "Automatically cut sponsor segments, intros, and outros from YouTube videos.",
    settings_concurrent_label: "Concurrent Downloads",
    settings_concurrent_desc: "Maximum number of simultaneous video or playlist downloads.",
    settings_rate_limit_label: "Download Speed Limit",
    settings_rate_limit_desc: "Cap bandwidth per download so your connection stays responsive.",
    rate_limit_unlimited: "Unlimited",
    settings_dl_label: "Download Folder",
    btn_open: "Open",
    btn_change_folder: "Change Folder",
    settings_conv_loc_label: "Converted Files Location",
    settings_conv_loc_desc: "Choose where converted video and audio files are saved.",
    conv_loc_same: "Same folder as original",
    conv_loc_downloads: "Save to Download folder",
    settings_engines_label: "Media Engines (yt-dlp & FFmpeg)",
    btn_update_engines: "Update Engines",
    ytdlp_missing: "yt-dlp missing",
    ytdlp_checking: "Checking...",
    ffmpeg_checking: "Checking...",
    ytdlp_up_to_date: "Up to date",
    ytdlp_update_available: "Update available",
    ytdlp_updating: "Updating yt-dlp...",
    update_popup_title: "Update Available",
    update_popup_desc: "A new version of yt-dlp is available ({current} → {latest}). Would you like to update now?",
    btn_later: "Later",
    btn_update_now: "Update",
    btn_updating: "Updating...",
    app_update_title: "App Update Available",
    app_update_desc: "Vidra v{version} is available. Would you like to update now?",
    app_update_downloading: "Downloading update ({percent}%)...",
    app_update_installing: "Installing update and restarting...",
    ffmpeg_ready: "FFmpeg is ready",
    ffmpeg_missing: "FFmpeg missing",
    deno_checking: "Checking...",
    deno_ready: "Deno is ready",
    deno_missing: "Deno missing",
    not_installed: "Not installed",
    folder_label: "Folder",
    starting_download: "Starting download...",
    starting_ffmpeg: "Starting FFmpeg...",
    cancelled: "Cancelled",
    done: "Done",
    done_saved: "Done · saved to folder",
    cancel_title: "Cancel",
    retry_title: "Retry",
    open_folder_title: "Open download folder",
    show_in_folder_title: "Show in folder",
    remove_file_title: "Remove file",
    remove_history_title: "Remove from history",
  },
  tr: {
    nav_download: "İndir",
    nav_convert: "Dönüştür",
    nav_history: "Geçmiş",
    nav_settings: "Ayarlar",
    fetch: "Getir",
    fetching: "Getiriliyor...",
    preview_placeholder_title: "Video başlığı burada görünür",
    preview_placeholder_meta: "Kanal adı · 12:34",
    trim_full_video: "Tam video",
    trim_reset_title: "Tam videoya sıfırla",
    mode_video: "Video",
    mode_audio: "Ses",
    btn_download: "İndir",
    playlist_badge: "OYNATMA LİSTESİ",
    select_all: "Tümünü seç",
    deselect_all: "Seçimi kaldır",
    selected_count: "{selected} / {total} seçildi",
    queued_waiting: "Sırada bekliyor...",
    queue: "Kuyruk",
    post_action_none: "Kuyruk bitince: Hiçbir şey yapma",
    post_action_sleep: "Kuyruk bitince: Uyku modu",
    post_action_shutdown: "Kuyruk bitince: Bilgisayarı kapat",
    shutdown_popup_title: "Bilgisayar Kapatılıyor",
    shutdown_popup_desc: "Tüm indirmeler tamamlandı. Bilgisayarınız {seconds} saniye içinde kapatılacak.",
    btn_cancel_shutdown: "Kapatmayı İptal Et",
    pause_all: "Hepsini duraklat",
    resume_all: "Devam ettir",
    paused: "Duraklatıldı",
    move_up_title: "Yukarı taşı",
    move_down_title: "Aşağı taşı",
    drag_reorder_title: "Sıralamak için basılı tutup sürükleyin",
    cancel_all: "Hepsini iptal et",
    clear_finished: "Bitenleri temizle",
    empty_download_queue: "Aktif indirme yok. Yukarıya bir bağlantı yapıştırıp Getir'e tıklayın.",
    convert_heading: "Dosyaları dönüştür",
    convert_sub: "Bilgisayarınızdaki herhangi bir video veya ses dosyasının formatını değiştirin.",
    drop_title: "Dosyaları buraya bırakın",
    drop_sub: 'veya <span class="accent-link">bilgisayarınıza göz atın</span> · MP4, MKV, MOV, MP3, WAV, FLAC ve daha fazlası',
    convert_to: "HEDEF FORMAT",
    quality_same: "Aynı kalite",
    quality_high: "Yüksek (1080p)",
    quality_medium: "Orta (720p)",
    quality_compressed: "Sıkıştırılmış (Küçük)",
    btn_convert: "Dönüştür",
    empty_convert_queue: "Aktif dönüştürme yok. Dosyaları seçin, format belirleyin ve Dönüştür'e basın.",
    history_heading: "Geçmiş",
    history_sub: "Tamamlanan indirme ve dönüştürme işlemleriniz.",
    clear_history: "Geçmişi temizle",
    filter_all: "Tümü",
    filter_downloads: "İndirmeler",
    filter_conversions: "Dönüştürmeler",
    empty_history: "Bu görünümde geçmiş kaydı bulunamadı.",
    badge_download: "İndirme",
    badge_convert: "Dönüştürme",
    settings_heading: "Ayarlar",
    settings_sub: "Klasörleri, çıktı konumunu ve medya motorlarını yapılandırın.",
    settings_group_general: "Genel ve Görünüm",
    settings_group_downloads: "İndirme ve Ağ",
    settings_group_storage: "Klasörler ve Medya Motorları",
    settings_lang_label: "Dil",
    settings_lang_desc: "Arayüz dilini seçin.",
    settings_theme_label: "Tema",
    settings_theme_desc: "Uygulama görünümünü seçin.",
    theme_dark: "Koyu",
    theme_light: "Açık",
    theme_system: "Sistem varsayılanı",
    settings_minimize_tray_label: "Kapatınca sistem tepsisine küçült",
    settings_minimize_tray_desc: "Kapatma tuşuna basıldığında Vidra arka planda çalışmaya devam etsin.",
    settings_cookies_browser_label: "Tarayıcı Çerezleri",
    settings_cookies_browser_desc: "Videolara erişmek için tarayıcı çerezlerini kullanın.",
    cookies_none: "Kullanma",
    settings_clipboard_monitor_label: "Pano bağlantı algılama",
    settings_clipboard_monitor_desc: "Video bağlantısı kopyalandığında URL alanını doldurun.",
    settings_sponsorblock_label: "Sponsorları atla (SponsorBlock)",
    settings_sponsorblock_desc: "YouTube videolarındaki sponsorlu bölümleri, giriş ve çıkışları otomatik kesip atar.",
    settings_concurrent_label: "Eşzamanlı İndirme Sayısı",
    settings_concurrent_desc: "Aynı anda indirilecek maksimum video veya oynatma listesi öğesi.",
    settings_rate_limit_label: "İndirme Hız Limiti",
    settings_rate_limit_desc: "İnternet bağlantınızın yavaşlamaması için indirme başına hız sınırı koyun.",
    rate_limit_unlimited: "Sınırsız",
    settings_dl_label: "İndirme Klasörü",
    btn_open: "Aç",
    btn_change_folder: "Klasör Değiştir",
    settings_conv_loc_label: "Dönüştürülen Dosyaların Konumu",
    settings_conv_loc_desc: "Dönüştürülen video ve ses dosyalarının kaydedileceği yeri seçin.",
    conv_loc_same: "Orijinal dosyayla aynı klasör",
    conv_loc_downloads: "İndirme klasörüne kaydet",
    settings_engines_label: "Medya Motorları (yt-dlp & FFmpeg)",
    btn_update_engines: "Motorları Güncelle",
    ytdlp_missing: "yt-dlp eksik",
    ytdlp_checking: "Kontrol ediliyor...",
    ffmpeg_checking: "Kontrol ediliyor...",
    ytdlp_up_to_date: "Güncel",
    ytdlp_update_available: "Güncelleme var",
    ytdlp_updating: "yt-dlp güncelleniyor...",
    update_popup_title: "Güncelleme Mevcut",
    update_popup_desc: "Yeni bir yt-dlp sürümü mevcut ({current} → {latest}). Şimdi güncellemek ister misiniz?",
    btn_later: "Sonra",
    btn_update_now: "Güncelle",
    btn_updating: "Güncelleniyor...",
    app_update_title: "Uygulama Güncellemesi Mevcut",
    app_update_desc: "Vidra v{version} sürümü mevcut. Şimdi güncellemek ister misiniz?",
    app_update_downloading: "Güncelleme indiriliyor (%{percent})...",
    app_update_installing: "Güncelleme kuruluyor ve yeniden başlatılıyor...",
    ffmpeg_ready: "FFmpeg hazır",
    ffmpeg_missing: "FFmpeg eksik",
    deno_checking: "Kontrol ediliyor...",
    deno_ready: "Deno hazır",
    deno_missing: "Deno eksik",
    not_installed: "Kurulu değil",
    folder_label: "Klasör",
    starting_download: "İndirme başlatılıyor...",
    starting_ffmpeg: "FFmpeg başlatılıyor...",
    cancelled: "İptal edildi",
    done: "Tamamlandı",
    done_saved: "Tamamlandı · klasöre kaydedildi",
    cancel_title: "İptal et",
    retry_title: "Yeniden dene",
    open_folder_title: "İndirme klasörünü aç",
    show_in_folder_title: "Klasörde göster",
    remove_file_title: "Dosyayı kaldır",
    remove_history_title: "Geçmişten sil",
  },
  es: {
    nav_download: "Descargar",
    nav_convert: "Convertir",
    nav_history: "Historial",
    nav_settings: "Ajustes",
    fetch: "Obtener",
    fetching: "Obteniendo...",
    preview_placeholder_title: "El título del video aparecerá aquí",
    preview_placeholder_meta: "Nombre del canal · 12:34",
    trim_full_video: "Video completo",
    trim_reset_title: "Restablecer al video completo",
    mode_video: "Video",
    mode_audio: "Audio",
    btn_download: "Descargar",
    playlist_badge: "LISTA",
    select_all: "Seleccionar todo",
    deselect_all: "Deseleccionar todo",
    selected_count: "{selected} / {total} seleccionados",
    queued_waiting: "En cola...",
    queue: "Cola",
    post_action_none: "Al terminar: No hacer nada",
    post_action_sleep: "Al terminar: Suspender",
    post_action_shutdown: "Al terminar: Apagar PC",
    shutdown_popup_title: "Apagando el equipo",
    shutdown_popup_desc: "Todas las descargas finalizaron. Tu equipo se apagará en {seconds} segundos.",
    btn_cancel_shutdown: "Cancelar apagado",
    pause_all: "Pausar todo",
    resume_all: "Reanudar todo",
    paused: "Pausado",
    move_up_title: "Subir",
    move_down_title: "Bajar",
    drag_reorder_title: "Mantén pulsado y arrastra para reordenar",
    cancel_all: "Cancelar todo",
    clear_finished: "Limpiar completados",
    empty_download_queue: "No hay descargas activas. Pega un enlace arriba y haz clic en Obtener.",
    convert_heading: "Convertir archivos",
    convert_sub: "Cambia el formato de cualquier archivo de video o audio en tu equipo.",
    drop_title: "Arrastra archivos aquí",
    drop_sub: 'o <span class="accent-link">explora tu equipo</span> · MP4, MKV, MOV, MP3, WAV, FLAC y más',
    convert_to: "CONVERTIR A",
    quality_same: "Misma calidad",
    quality_high: "Alta (1080p)",
    quality_medium: "Media (720p)",
    quality_compressed: "Comprimida (Ligero)",
    btn_convert: "Convertir",
    empty_convert_queue: "No hay conversiones activas. Selecciona archivos, elige un formato y pulsa Convertir.",
    history_heading: "Historial",
    history_sub: "Tus descargas y conversiones completadas.",
    clear_history: "Borrar historial",
    filter_all: "Todo",
    filter_downloads: "Descargas",
    filter_conversions: "Conversiones",
    empty_history: "No se encontraron registros en esta vista.",
    badge_download: "Descarga",
    badge_convert: "Conversión",
    settings_heading: "Ajustes",
    settings_sub: "Configura carpetas, destino de salida y motores multimedia.",
    settings_group_general: "General y apariencia",
    settings_group_downloads: "Descargas y red",
    settings_group_storage: "Carpetas y motores multimedia",
    settings_lang_label: "Idioma",
    settings_lang_desc: "Elige el idioma de la interfaz.",
    settings_theme_label: "Tema",
    settings_theme_desc: "Elige la apariencia de la aplicación.",
    theme_dark: "Oscuro",
    theme_light: "Claro",
    theme_system: "Predeterminado del sistema",
    settings_minimize_tray_label: "Minimizar a la bandeja al cerrar",
    settings_minimize_tray_desc: "Mantener Vidra en segundo plano al pulsar el botón cerrar.",
    settings_cookies_browser_label: "Cookies del navegador",
    settings_cookies_browser_desc: "Usa cookies del navegador para acceder a videos.",
    cookies_none: "Ninguno",
    settings_clipboard_monitor_label: "Detección de enlaces del portapapeles",
    settings_clipboard_monitor_desc: "Rellena el campo URL al copiar un enlace de video.",
    settings_sponsorblock_label: "Omitir patrocinios (SponsorBlock)",
    settings_sponsorblock_desc: "Recorta automáticamente segmentos patrocinados, intros y outros de YouTube.",
    settings_concurrent_label: "Descargas simultáneas",
    settings_concurrent_desc: "Número máximo de descargas al mismo tiempo.",
    settings_rate_limit_label: "Límite de velocidad",
    settings_rate_limit_desc: "Limita el ancho de banda por descarga.",
    rate_limit_unlimited: "Ilimitado",
    settings_dl_label: "Carpeta de descargas",
    btn_open: "Abrir",
    btn_change_folder: "Cambiar carpeta",
    settings_conv_loc_label: "Ubicación de archivos convertidos",
    settings_conv_loc_desc: "Elige dónde se guardan los archivos convertidos.",
    conv_loc_same: "Misma carpeta que el original",
    conv_loc_downloads: "Guardar en carpeta de descargas",
    settings_engines_label: "Motores multimedia (yt-dlp y FFmpeg)",
    btn_update_engines: "Actualizar motores",
    ytdlp_missing: "Falta yt-dlp",
    ytdlp_checking: "Comprobando...",
    ffmpeg_checking: "Comprobando...",
    ytdlp_up_to_date: "Actualizado",
    ytdlp_update_available: "Actualización disponible",
    ytdlp_updating: "Actualizando yt-dlp...",
    update_popup_title: "Actualización disponible",
    update_popup_desc: "Hay una nueva versión de yt-dlp disponible ({current} → {latest}). ¿Deseas actualizar ahora?",
    btn_later: "Más tarde",
    btn_update_now: "Actualizar",
    btn_updating: "Actualizando...",
    app_update_title: "Actualización de la aplicación",
    app_update_desc: "Vidra v{version} está disponible. ¿Deseas actualizar ahora?",
    app_update_downloading: "Descargando actualización ({percent}%)...",
    app_update_installing: "Instalando actualización y reiniciando...",
    ffmpeg_ready: "FFmpeg listo",
    ffmpeg_missing: "Falta FFmpeg",
    deno_checking: "Comprobando...",
    deno_ready: "Deno listo",
    deno_missing: "Falta Deno",
    not_installed: "No instalado",
    folder_label: "Carpeta",
    starting_download: "Iniciando descarga...",
    starting_ffmpeg: "Iniciando FFmpeg...",
    cancelled: "Cancelado",
    done: "Listo",
    done_saved: "Listo · guardado en carpeta",
    cancel_title: "Cancelar",
    retry_title: "Reintentar",
    open_folder_title: "Abrir carpeta de descargas",
    show_in_folder_title: "Mostrar en carpeta",
    remove_file_title: "Quitar archivo",
    remove_history_title: "Eliminar del historial",
  },
  de: {
    nav_download: "Herunterladen",
    nav_convert: "Konvertieren",
    nav_history: "Verlauf",
    nav_settings: "Einstellungen",
    fetch: "Abrufen",
    fetching: "Wird abgerufen...",
    preview_placeholder_title: "Videotitel erscheint hier",
    preview_placeholder_meta: "Kanalname · 12:34",
    trim_full_video: "Gesamtes Video",
    trim_reset_title: "Auf gesamtes Video zurücksetzen",
    mode_video: "Video",
    mode_audio: "Audio",
    btn_download: "Herunterladen",
    playlist_badge: "PLAYLIST",
    select_all: "Alle auswählen",
    deselect_all: "Auswahl aufheben",
    selected_count: "{selected} / {total} ausgewählt",
    queued_waiting: "In Warteschlange...",
    queue: "Warteschlange",
    post_action_none: "Danach: Nichts tun",
    post_action_sleep: "Danach: Energiesparmodus",
    post_action_shutdown: "Danach: Herunterfahren",
    shutdown_popup_title: "Computer wird heruntergefahren",
    shutdown_popup_desc: "Alle Downloads sind abgeschlossen. Dein Computer wird in {seconds} Sekunden heruntergefahren.",
    btn_cancel_shutdown: "Herunterfahren abbrechen",
    pause_all: "Alle pausieren",
    resume_all: "Fortsetzen",
    paused: "Pausiert",
    move_up_title: "Nach oben",
    move_down_title: "Nach unten",
    drag_reorder_title: "Gedrückt halten und ziehen zum Sortieren",
    cancel_all: "Alle abbrechen",
    clear_finished: "Fertige entfernen",
    empty_download_queue: "Keine aktiven Downloads. Link oben einfügen und auf Abrufen klicken.",
    convert_heading: "Dateien konvertieren",
    convert_sub: "Ändere das Format beliebiger Video- oder Audiodateien auf deinem Computer.",
    drop_title: "Dateien hier ablegen",
    drop_sub: 'oder <span class="accent-link">Computer durchsuchen</span> · MP4, MKV, MOV, MP3, WAV, FLAC und mehr',
    convert_to: "KONVERTIEREN IN",
    quality_same: "Gleiche Qualität",
    quality_high: "Hoch (1080p)",
    quality_medium: "Mittel (720p)",
    quality_compressed: "Komprimiert (Klein)",
    btn_convert: "Konvertieren",
    empty_convert_queue: "Keine aktiven Konvertierungen. Dateien auswählen, Format wählen und Konvertieren klicken.",
    history_heading: "Verlauf",
    history_sub: "Deine abgeschlossenen Downloads und Konvertierungen.",
    clear_history: "Verlauf löschen",
    filter_all: "Alle",
    filter_downloads: "Downloads",
    filter_conversions: "Konvertierungen",
    empty_history: "Keine Einträge für diese Ansicht gefunden.",
    badge_download: "Download",
    badge_convert: "Konvertierung",
    settings_heading: "Einstellungen",
    settings_sub: "Ordner, Speicherort und Medien-Engines konfigurieren.",
    settings_group_general: "Allgemein & Erscheinungsbild",
    settings_group_downloads: "Downloads & Netzwerk",
    settings_group_storage: "Ordner & Medien-Engines",
    settings_lang_label: "Sprache",
    settings_lang_desc: "Sprache der Benutzeroberfläche auswählen.",
    settings_theme_label: "Design",
    settings_theme_desc: "Erscheinungsbild der App auswählen.",
    theme_dark: "Dunkel",
    theme_light: "Hell",
    theme_system: "Systemstandard",
    settings_minimize_tray_label: "Beim Schließen in Infobereich minimieren",
    settings_minimize_tray_desc: "Vidra beim Klicken auf Schließen im Hintergrund weiterlaufen lassen.",
    settings_cookies_browser_label: "Browser-Cookies",
    settings_cookies_browser_desc: "Browser-Cookies verwenden, um auf Videos zuzugreifen.",
    cookies_none: "Keine",
    settings_clipboard_monitor_label: "Link-Erkennung in der Zwischenablage",
    settings_clipboard_monitor_desc: "Beim Kopieren eines Videolinks das URL-Feld ausfüllen.",
    settings_sponsorblock_label: "Sponsoren überspringen (SponsorBlock)",
    settings_sponsorblock_desc: "Sponsorensegmente, Intros und Outros automatisch aus YouTube-Videos entfernen.",
    settings_concurrent_label: "Gleichzeitige Downloads",
    settings_concurrent_desc: "Maximale Anzahl gleichzeitiger Downloads.",
    settings_rate_limit_label: "Geschwindigkeitslimit",
    settings_rate_limit_desc: "Bandbreite pro Download begrenzen.",
    rate_limit_unlimited: "Unbegrenzt",
    settings_dl_label: "Download-Ordner",
    btn_open: "Öffnen",
    btn_change_folder: "Ordner ändern",
    settings_conv_loc_label: "Speicherort konvertierter Dateien",
    settings_conv_loc_desc: "Festlegen, wo konvertierte Dateien gespeichert werden.",
    conv_loc_same: "Gleicher Ordner wie Original",
    conv_loc_downloads: "Im Download-Ordner speichern",
    settings_engines_label: "Medien-Engines (yt-dlp & FFmpeg)",
    btn_update_engines: "Engines aktualisieren",
    ytdlp_missing: "yt-dlp fehlt",
    ytdlp_checking: "Wird geprüft...",
    ffmpeg_checking: "Wird geprüft...",
    ytdlp_up_to_date: "Aktuell",
    ytdlp_update_available: "Update verfügbar",
    ytdlp_updating: "yt-dlp wird aktualisiert...",
    update_popup_title: "Update verfügbar",
    update_popup_desc: "Eine neue Version von yt-dlp ist verfügbar ({current} → {latest}). Möchtest du jetzt aktualisieren?",
    btn_later: "Später",
    btn_update_now: "Aktualisieren",
    btn_updating: "Wird aktualisiert...",
    app_update_title: "App-Update verfügbar",
    app_update_desc: "Vidra v{version} ist verfügbar. Möchtest du jetzt aktualisieren?",
    app_update_downloading: "Update wird heruntergeladen ({percent}%)...",
    app_update_installing: "Update wird installiert und neu gestartet...",
    ffmpeg_ready: "FFmpeg bereit",
    ffmpeg_missing: "FFmpeg fehlt",
    deno_checking: "Wird geprüft...",
    deno_ready: "Deno bereit",
    deno_missing: "Deno fehlt",
    not_installed: "Nicht installiert",
    folder_label: "Ordner",
    starting_download: "Download wird gestartet...",
    starting_ffmpeg: "FFmpeg wird gestartet...",
    cancelled: "Abgebrochen",
    done: "Fertig",
    done_saved: "Fertig · im Ordner gespeichert",
    cancel_title: "Abbrechen",
    retry_title: "Erneut versuchen",
    open_folder_title: "Download-Ordner öffnen",
    show_in_folder_title: "Im Ordner anzeigen",
    remove_file_title: "Datei entfernen",
    remove_history_title: "Aus Verlauf entfernen",
  },
  fr: {
    nav_download: "Télécharger",
    nav_convert: "Convertir",
    nav_history: "Historique",
    nav_settings: "Paramètres",
    fetch: "Analyser",
    fetching: "Analyse...",
    preview_placeholder_title: "Le titre de la vidéo apparaît ici",
    preview_placeholder_meta: "Nom de la chaîne · 12:34",
    trim_full_video: "Vidéo complète",
    trim_reset_title: "Réinitialiser à la vidéo complète",
    mode_video: "Vidéo",
    mode_audio: "Audio",
    btn_download: "Télécharger",
    playlist_badge: "PLAYLIST",
    select_all: "Tout sélectionner",
    deselect_all: "Tout désélectionner",
    selected_count: "{selected} / {total} sélectionnés",
    queued_waiting: "En attente...",
    queue: "File d'attente",
    post_action_none: "À la fin : Ne rien faire",
    post_action_sleep: "À la fin : Veille",
    post_action_shutdown: "À la fin : Éteindre le PC",
    shutdown_popup_title: "Arrêt de l'ordinateur",
    shutdown_popup_desc: "Tous les téléchargements sont terminés. Votre ordinateur s'éteindra dans {seconds} secondes.",
    btn_cancel_shutdown: "Annuler l'arrêt",
    pause_all: "Tout mettre en pause",
    resume_all: "Tout reprendre",
    paused: "En pause",
    move_up_title: "Monter",
    move_down_title: "Descendre",
    drag_reorder_title: "Maintenir et glisser pour réorganiser",
    cancel_all: "Tout annuler",
    clear_finished: "Effacer terminés",
    empty_download_queue: "Aucun téléchargement actif. Collez un lien ci-dessus et cliquez sur Analyser.",
    convert_heading: "Convertir des fichiers",
    convert_sub: "Modifiez le format de n'importe quel fichier vidéo ou audio sur votre ordinateur.",
    drop_title: "Déposez vos fichiers ici",
    drop_sub: 'ou <span class="accent-link">parcourez votre ordinateur</span> · MP4, MKV, MOV, MP3, WAV, FLAC et plus',
    convert_to: "CONVERTIR EN",
    quality_same: "Même qualité",
    quality_high: "Haute (1080p)",
    quality_medium: "Moyenne (720p)",
    quality_compressed: "Compressée (Léger)",
    btn_convert: "Convertir",
    empty_convert_queue: "Aucune conversion active. Sélectionnez des fichiers, choisissez un format et cliquez sur Convertir.",
    history_heading: "Historique",
    history_sub: "Vos téléchargements et conversions terminés.",
    clear_history: "Vider l'historique",
    filter_all: "Tout",
    filter_downloads: "Téléchargements",
    filter_conversions: "Conversions",
    empty_history: "Aucun élément trouvé pour cette vue.",
    badge_download: "Téléchargement",
    badge_convert: "Conversion",
    settings_heading: "Paramètres",
    settings_sub: "Configurez les dossiers, le répertoire de sortie et les moteurs.",
    settings_group_general: "Général et apparence",
    settings_group_downloads: "Téléchargements et réseau",
    settings_group_storage: "Dossiers et moteurs multimédias",
    settings_lang_label: "Langue",
    settings_lang_desc: "Choisissez la langue de l'interface.",
    settings_theme_label: "Thème",
    settings_theme_desc: "Choisissez l'apparence de l'application.",
    theme_dark: "Sombre",
    theme_light: "Clair",
    theme_system: "Par défaut du système",
    settings_minimize_tray_label: "Réduire dans la zone de notification à la fermeture",
    settings_minimize_tray_desc: "Garder Vidra en arrière-plan lors du clic sur fermer.",
    settings_cookies_browser_label: "Cookies du navigateur",
    settings_cookies_browser_desc: "Utilisez les cookies du navigateur pour accéder aux vidéos.",
    cookies_none: "Aucun",
    settings_clipboard_monitor_label: "Détection des liens du presse-papiers",
    settings_clipboard_monitor_desc: "Remplir le champ URL lorsqu'un lien vidéo est copié.",
    settings_sponsorblock_label: "Ignorer les sponsors (SponsorBlock)",
    settings_sponsorblock_desc: "Couper automatiquement les sponsors, intros et outros des vidéos YouTube.",
    settings_concurrent_label: "Téléchargements simultanés",
    settings_concurrent_desc: "Nombre maximum de téléchargements en parallèle.",
    settings_rate_limit_label: "Limite de vitesse",
    settings_rate_limit_desc: "Limiter la bande passante par téléchargement.",
    rate_limit_unlimited: "Illimité",
    settings_dl_label: "Dossier de téléchargement",
    btn_open: "Ouvrir",
    btn_change_folder: "Changer de dossier",
    settings_conv_loc_label: "Emplacement des fichiers convertis",
    settings_conv_loc_desc: "Choisissez où enregistrer les fichiers convertis.",
    conv_loc_same: "Même dossier que l'original",
    conv_loc_downloads: "Enregistrer dans le dossier de téléchargement",
    settings_engines_label: "Moteurs multimédias (yt-dlp & FFmpeg)",
    btn_update_engines: "Mettre à jour",
    ytdlp_missing: "yt-dlp manquant",
    ytdlp_checking: "Vérification...",
    ffmpeg_checking: "Vérification...",
    ytdlp_up_to_date: "À jour",
    ytdlp_update_available: "Mise à jour disponible",
    ytdlp_updating: "Mise à jour de yt-dlp...",
    update_popup_title: "Mise à jour disponible",
    update_popup_desc: "Une nouvelle version de yt-dlp est disponible ({current} → {latest}). Voulez-vous mettre à jour maintenant ?",
    btn_later: "Plus tard",
    btn_update_now: "Mettre à jour",
    btn_updating: "Mise à jour...",
    app_update_title: "Mise à jour disponible",
    app_update_desc: "Vidra v{version} est disponible. Voulez-vous mettre à jour maintenant ?",
    app_update_downloading: "Téléchargement de la mise à jour ({percent}%)...",
    app_update_installing: "Installation de la mise à jour et redémarrage...",
    ffmpeg_ready: "FFmpeg prêt",
    ffmpeg_missing: "FFmpeg manquant",
    deno_checking: "Vérification...",
    deno_ready: "Deno prêt",
    deno_missing: "Deno manquant",
    not_installed: "Non installé",
    folder_label: "Dossier",
    starting_download: "Démarrage du téléchargement...",
    starting_ffmpeg: "Démarrage de FFmpeg...",
    cancelled: "Annulé",
    done: "Terminé",
    done_saved: "Terminé · enregistré dans le dossier",
    cancel_title: "Annuler",
    retry_title: "Réessayer",
    open_folder_title: "Ouvrir le dossier de téléchargement",
    show_in_folder_title: "Afficher dans le dossier",
    remove_file_title: "Retirer le fichier",
    remove_history_title: "Supprimer de l'historique",
  },
};

let currentLang = "en";
let lastEngineStatus = null;
let ytdlpUpdateState = "checking";
let pendingUpdateInfo = null;
let isUpdatingYtdlp = false;
let pendingAppUpdate = null;
let isInstallingAppUpdate = false;
let currentVideoInfo = null;
let stagedConvertFiles = [];
let allHistoryItems = [];
let activeHistoryFilter = "all";

let trimMaxSec = 0;
let trimStartSec = 0;
let trimEndSec = 0;

function t(key) {
  return (TRANSLATIONS[currentLang] && TRANSLATIONS[currentLang][key]) || TRANSLATIONS.en[key] || key;
}

const systemThemeQuery = window.matchMedia("(prefers-color-scheme: light)");

function applyTheme(theme) {
  const validTheme = ["dark", "light", "system"].includes(theme) ? theme : "system";
  document.documentElement.dataset.theme = validTheme;
  document.documentElement.dataset.colorScheme =
      validTheme === "system" ? (systemThemeQuery.matches ? "light" : "dark") : validTheme;
}

function escapeHtml(str) {
  return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
}

function formatDate(ms) {
  if (!ms) return "";
  const d = new Date(ms);
  const pad = (n) => String(n).padStart(2, "0");
  return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function formatSecs(totalSec) {
  const s = Math.max(0, Math.floor(totalSec));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  const pad = (n) => String(n).padStart(2, "0");
  if (hrs > 0) {
    return `${hrs}:${pad(mins)}:${pad(secs)}`;
  }
  return `${pad(mins)}:${pad(secs)}`;
}

function parseTimeString(str) {
  const clean = String(str).trim();
  if (!clean) return null;
  if (/^\d+$/.test(clean)) {
    return parseInt(clean, 10);
  }
  const parts = clean.split(":").map((p) => p.trim());
  if (parts.some((p) => !/^\d+$/.test(p))) return null;
  if (parts.length === 2) {
    return parseInt(parts[0], 10) * 60 + parseInt(parts[1], 10);
  }
  if (parts.length === 3) {
    return parseInt(parts[0], 10) * 3600 + parseInt(parts[1], 10) * 60 + parseInt(parts[2], 10);
  }
  return null;
}

function applyLanguage(lang) {
  currentLang = TRANSLATIONS[lang] ? lang : "en";
  document.documentElement.lang = currentLang;

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.dataset.i18n;
    if (key === "preview_placeholder_title" && currentVideoInfo) return;
    if (key === "preview_placeholder_meta" && currentVideoInfo) return;
    if ((key === "ytdlp_checking" || key === "ffmpeg_checking" || key === "deno_checking") && lastEngineStatus) return;
    if (key === "btn_update_now" && (isUpdatingYtdlp || isInstallingAppUpdate)) {
      if ((el.id === "btn-update-now" && isUpdatingYtdlp) || (el.id === "btn-app-update-now" && isInstallingAppUpdate)) {
        el.textContent = t("btn_updating");
        return;
      }
    }
    el.textContent = t(key);
  });

  document.querySelectorAll("[data-i18n-html]").forEach((el) => {
    el.innerHTML = t(el.dataset.i18nHtml);
  });

  const btnTrimReset = document.getElementById("btn-trim-reset");
  if (btnTrimReset) {
    btnTrimReset.title = t("trim_reset_title");
  }

  updateTrimDisplay();
  updatePlaylistSelectionUI();

  const btnConvertLabel = document.getElementById("btn-convert-label");
  if (btnConvertLabel) {
    btnConvertLabel.textContent =
        stagedConvertFiles.length > 1
            ? `${t("btn_convert")} (${stagedConvertFiles.length})`
            : t("btn_convert");
  }

  if (lastEngineStatus) {
    applyEngineStatus(lastEngineStatus);
  }

  if (pendingUpdateInfo) {
    renderUpdateModalText();
  }

  if (pendingAppUpdate) {
    renderAppUpdateModalText();
  }

  if (shutdownCountdownTimer !== null) {
    renderShutdownModalText();
  }

  renderHistory();
}

// Üst Pencere Kontrolleri ve Sürükleme
const titlebar = document.querySelector(".titlebar");
titlebar.addEventListener("mousedown", (e) => {
  if (e.button === 0 && e.detail === 1 && !e.target.closest(".window-controls")) {
    appWindow.startDragging().catch(() => {});
  }
});

document.getElementById("btn-minimize").addEventListener("click", () => {
  appWindow.minimize();
});

document.getElementById("btn-maximize").addEventListener("click", () => {
  appWindow.toggleMaximize();
});

document.getElementById("btn-close").addEventListener("click", () => {
  appWindow.close();
});

// Sol Menü Sekme Geçişleri
const navItems = document.querySelectorAll(".nav-item");
const tabPanels = document.querySelectorAll(".tab-panel");
const navBadgeDownload = document.getElementById("nav-badge-download");
const navBadgeConvert = document.getElementById("nav-badge-convert");

function renderEmptyBoxHtml(iconSvg, message) {
  return `<div class="empty-queue-box"><div class="empty-state-icon">${iconSvg}</div><span>${escapeHtml(message)}</span></div>`;
}

const ICON_EMPTY_DOWNLOAD = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`;
const ICON_EMPTY_CONVERT = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>`;
const ICON_EMPTY_HISTORY = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`;

function switchTab(tabName) {
  navItems.forEach((b) => b.classList.toggle("active", b.dataset.tab === tabName));
  tabPanels.forEach((p) => p.classList.toggle("active", p.id === `tab-${tabName}`));
}

navItems.forEach((btn) => {
  btn.addEventListener("click", () => switchTab(btn.dataset.tab));
});

// Video / Audio Geçiş Butonları
const segBtns = document.querySelectorAll(".seg-btn");
const formatSelect = document.getElementById("select-format");
const qualitySelect = document.getElementById("select-quality");
let currentMode = "video";

segBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    segBtns.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    currentMode = btn.dataset.mode;

    if (currentMode === "audio") {
      qualitySelect.style.display = "none";
      formatSelect.innerHTML = `
        <option value="MP3">MP3</option>
        <option value="M4A">M4A</option>
        <option value="WAV">WAV</option>
        <option value="FLAC">FLAC</option>
      `;
    } else {
      qualitySelect.style.display = "inline-block";
      formatSelect.innerHTML = `
        <option value="MP4">MP4</option>
        <option value="MKV">MKV</option>
        <option value="WebM">WebM</option>
      `;
    }
  });
});

// Convert Format Hapları
const formatPills = document.querySelectorAll(".format-pill");
const convertQualitySelect = document.getElementById("convert-quality");
let selectedConvertFormat = "MP4";

formatPills.forEach((pill) => {
  pill.addEventListener("click", () => {
    formatPills.forEach((p) => p.classList.remove("active"));
    pill.classList.add("active");
    selectedConvertFormat = pill.dataset.fmt;

    if (selectedConvertFormat === "MP3" || selectedConvertFormat === "WAV") {
      convertQualitySelect.value = "Same quality";
      convertQualitySelect.style.display = "none";
    } else {
      convertQualitySelect.style.display = "inline-block";
    }
  });
});

// Motor Durumu (yt-dlp, FFmpeg & Deno)
const ytdlpDot = document.getElementById("ytdlp-dot");
const ytdlpText = document.getElementById("ytdlp-status-text");
const ytdlpStatusRow = ytdlpDot ? ytdlpDot.closest(".status-row") : null;
const ffmpegDot = document.getElementById("ffmpeg-dot");
const ffmpegText = document.getElementById("ffmpeg-status-text");
const denoDot = document.getElementById("deno-dot");
const denoText = document.getElementById("deno-status-text");
const settingsEngineInfo = document.getElementById("settings-engine-info");
const btnUpdateEngines = document.getElementById("btn-update-engines");

const updateModal = document.getElementById("update-modal");
const updateModalDesc = document.getElementById("update-modal-desc");
const btnUpdateLater = document.getElementById("btn-update-later");
const btnUpdateNow = document.getElementById("btn-update-now");

function setIndicator(target, state, text) {
  const dot = target === "ytdlp" ? ytdlpDot : target === "deno" ? denoDot : ffmpegDot;
  const label = target === "ytdlp" ? ytdlpText : target === "deno" ? denoText : ffmpegText;
  if (!dot || !label) return;
  dot.className = "status-dot " + (state === "ready" ? "green" : state === "error" ? "red" : "yellow");
  label.textContent = text;
}

function renderUpdateModalText() {
  if (!pendingUpdateInfo || !updateModalDesc) return;
  updateModalDesc.textContent = t("update_popup_desc")
      .replace("{current}", pendingUpdateInfo.current_version)
      .replace("{latest}", pendingUpdateInfo.latest_version);
}

function showUpdateModal(info) {
  pendingUpdateInfo = info;
  renderUpdateModalText();
  if (updateModal) {
    updateModal.style.display = "flex";
  }
}

function hideUpdateModal() {
  if (updateModal) {
    updateModal.style.display = "none";
  }
}

function applyEngineStatus(status) {
  lastEngineStatus = status;
  if (status.ytdlp_ready) {
    if (ytdlpUpdateState === "up_to_date") {
      setIndicator("ytdlp", "ready", `yt-dlp (${status.ytdlp_version}) · ${t("ytdlp_up_to_date")}`);
    } else if (ytdlpUpdateState === "available") {
      setIndicator("ytdlp", "checking", `yt-dlp (${status.ytdlp_version}) · ${t("ytdlp_update_available")}`);
    } else if (ytdlpUpdateState === "checking") {
      setIndicator("ytdlp", "checking", `yt-dlp (${status.ytdlp_version}) · ${t("ytdlp_checking")}`);
    } else {
      setIndicator("ytdlp", "ready", `yt-dlp (${status.ytdlp_version})`);
    }
  } else {
    setIndicator("ytdlp", "error", t("ytdlp_missing"));
  }

  if (ytdlpStatusRow) {
    ytdlpStatusRow.classList.toggle("clickable", ytdlpUpdateState === "available" && Boolean(pendingUpdateInfo));
  }

  if (status.ffmpeg_ready) {
    setIndicator("ffmpeg", "ready", t("ffmpeg_ready"));
  } else {
    setIndicator("ffmpeg", "error", t("ffmpeg_missing"));
  }

  if (status.deno_ready) {
    setIndicator("deno", "ready", t("deno_ready"));
  } else {
    setIndicator("deno", "error", t("deno_missing"));
  }

  if (settingsEngineInfo) {
    settingsEngineInfo.textContent = `yt-dlp: ${status.ytdlp_ready ? status.ytdlp_version : t("not_installed")} · ${t("folder_label")}: ${status.bin_dir}`;
  }
}

listen("engine-progress", (event) => {
  const { target, state, text } = event.payload;
  const displayText = text === "Updating yt-dlp..." ? t("ytdlp_updating") : text;
  setIndicator(target, state, displayText);
});

async function checkYtdlpUpdateInBackground() {
  try {
    const info = await invoke("check_ytdlp_update");
    if (!lastEngineStatus || !lastEngineStatus.ytdlp_ready) return;

    if (info.update_available) {
      ytdlpUpdateState = "available";
      applyEngineStatus(lastEngineStatus);
      showUpdateModal(info);
    } else if (info.latest_version) {
      ytdlpUpdateState = "up_to_date";
      pendingUpdateInfo = null;
      applyEngineStatus(lastEngineStatus);
    } else {
      ytdlpUpdateState = "unknown";
      applyEngineStatus(lastEngineStatus);
    }
  } catch {
    ytdlpUpdateState = "unknown";
    if (lastEngineStatus) {
      applyEngineStatus(lastEngineStatus);
    }
  }
}

async function runYtdlpUpdateFromPopup() {
  if (isUpdatingYtdlp) return;
  isUpdatingYtdlp = true;
  btnUpdateNow.disabled = true;
  btnUpdateLater.disabled = true;
  btnUpdateEngines.disabled = true;
  btnUpdateNow.textContent = t("btn_updating");

  try {
    const prevVersion = pendingUpdateInfo ? pendingUpdateInfo.current_version : "";
    const targetVersion = pendingUpdateInfo ? pendingUpdateInfo.latest_version : "";
    const status = await invoke("update_ytdlp");
    const didUpdate =
        status.ytdlp_ready &&
        (!targetVersion || status.ytdlp_version !== prevVersion || status.ytdlp_version === targetVersion);
    if (didUpdate) {
      ytdlpUpdateState = "up_to_date";
      pendingUpdateInfo = null;
    } else if (status.ytdlp_ready && pendingUpdateInfo) {
      ytdlpUpdateState = "available";
    } else {
      ytdlpUpdateState = "unknown";
    }
    applyEngineStatus(status);
    hideUpdateModal();
  } catch {
    if (lastEngineStatus) {
      applyEngineStatus(lastEngineStatus);
    }
    hideUpdateModal();
  } finally {
    isUpdatingYtdlp = false;
    btnUpdateNow.disabled = false;
    btnUpdateLater.disabled = false;
    btnUpdateEngines.disabled = false;
    btnUpdateNow.textContent = t("btn_update_now");
  }
}

if (btnUpdateLater) {
  btnUpdateLater.addEventListener("click", () => {
    if (!isUpdatingYtdlp) hideUpdateModal();
  });
}

if (btnUpdateNow) {
  btnUpdateNow.addEventListener("click", runYtdlpUpdateFromPopup);
}

if (updateModal) {
  updateModal.addEventListener("click", (e) => {
    if (e.target === updateModal && !isUpdatingYtdlp) {
      hideUpdateModal();
    }
  });
}

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    if (shutdownModal && shutdownModal.style.display !== "none") {
      cancelScheduledShutdown();
    } else if (appUpdateModal && appUpdateModal.style.display !== "none" && !isInstallingAppUpdate) {
      hideAppUpdateModal();
    } else if (updateModal && updateModal.style.display !== "none" && !isUpdatingYtdlp) {
      hideUpdateModal();
    }
  }
});

if (ytdlpStatusRow) {
  ytdlpStatusRow.addEventListener("click", () => {
    if (ytdlpUpdateState === "available" && pendingUpdateInfo && !isUpdatingYtdlp) {
      showUpdateModal(pendingUpdateInfo);
    }
  });
}

async function initEngines(forceUpdate = false) {
  btnUpdateEngines.disabled = true;
  try {
    let status = await invoke("check_engines");
    const ytdlpWasReady = status.ytdlp_ready;
    const needsSetup = !status.ytdlp_ready || !status.ffmpeg_ready || !status.deno_ready || forceUpdate;

    if (needsSetup) {
      applyEngineStatus(status);
      status = await invoke("setup_engines", { forceUpdate });
      const ytdlpJustDownloaded = !ytdlpWasReady || forceUpdate;
      if (ytdlpJustDownloaded) {
        ytdlpUpdateState = status.ytdlp_ready ? "up_to_date" : "unknown";
        pendingUpdateInfo = null;
        hideUpdateModal();
        applyEngineStatus(status);
      } else {
        ytdlpUpdateState = "checking";
        applyEngineStatus(status);
        checkYtdlpUpdateInBackground();
      }
    } else {
      ytdlpUpdateState = "checking";
      applyEngineStatus(status);
      checkYtdlpUpdateInBackground();
    }
  } catch (err) {
    console.error("Engine setup error:", err);
  } finally {
    btnUpdateEngines.disabled = false;
  }
}

btnUpdateEngines.addEventListener("click", () => initEngines(true));
initEngines(false);

// ==========================================
// UYGULAMA OTOMATİK GÜNCELLEME (TAURI UPDATER)
// ==========================================
const appUpdateModal = document.getElementById("app-update-modal");
const appUpdateModalDesc = document.getElementById("app-update-modal-desc");
const appUpdateProgressWrap = document.getElementById("app-update-progress-wrap");
const appUpdateProgressFill = document.getElementById("app-update-progress-fill");
const appUpdateProgressText = document.getElementById("app-update-progress-text");
const btnAppUpdateLater = document.getElementById("btn-app-update-later");
const btnAppUpdateNow = document.getElementById("btn-app-update-now");

function renderAppUpdateModalText() {
  if (!pendingAppUpdate || !appUpdateModalDesc) return;
  const ver = String(pendingAppUpdate.version || "").replace(/^v/, "");
  appUpdateModalDesc.textContent = t("app_update_desc").replace("{version}", ver);
}

function showAppUpdateModal(update) {
  pendingAppUpdate = update;
  renderAppUpdateModalText();
  if (appUpdateProgressWrap) appUpdateProgressWrap.style.display = "none";
  if (appUpdateProgressFill) appUpdateProgressFill.style.width = "0%";
  if (appUpdateProgressText) appUpdateProgressText.textContent = "";
  if (appUpdateModal) {
    appUpdateModal.style.display = "flex";
  }
}

function hideAppUpdateModal() {
  if (appUpdateModal) {
    appUpdateModal.style.display = "none";
  }
}

async function installAppUpdate() {
  if (!pendingAppUpdate || isInstallingAppUpdate) return;
  isInstallingAppUpdate = true;
  if (btnAppUpdateNow) {
    btnAppUpdateNow.disabled = true;
    btnAppUpdateNow.textContent = t("btn_updating");
  }
  if (btnAppUpdateLater) btnAppUpdateLater.disabled = true;
  if (appUpdateProgressWrap) appUpdateProgressWrap.style.display = "block";
  if (appUpdateProgressFill) appUpdateProgressFill.style.width = "0%";
  if (appUpdateProgressText) {
    appUpdateProgressText.textContent = t("app_update_downloading").replace("{percent}", "0");
  }

  let totalBytes = 0;
  let downloadedBytes = 0;

  try {
    await pendingAppUpdate.downloadAndInstall((event) => {
      if (!event) return;
      if (event.event === "Started") {
        totalBytes = Number(event.data && event.data.contentLength) || 0;
        downloadedBytes = 0;
      } else if (event.event === "Progress") {
        downloadedBytes += Number(event.data && event.data.chunkLength) || 0;
        if (totalBytes > 0) {
          const pct = Math.min(100, Math.round((downloadedBytes / totalBytes) * 100));
          if (appUpdateProgressFill) appUpdateProgressFill.style.width = `${pct}%`;
          if (appUpdateProgressText) {
            appUpdateProgressText.textContent = t("app_update_downloading").replace("{percent}", String(pct));
          }
        }
      } else if (event.event === "Finished") {
        if (appUpdateProgressFill) appUpdateProgressFill.style.width = "100%";
        if (appUpdateProgressText) appUpdateProgressText.textContent = t("app_update_installing");
      }
    });

    if (window.__TAURI__ && window.__TAURI__.process && window.__TAURI__.process.relaunch) {
      await window.__TAURI__.process.relaunch();
    }
  } catch {
    hideAppUpdateModal();
  } finally {
    isInstallingAppUpdate = false;
    if (btnAppUpdateNow) {
      btnAppUpdateNow.disabled = false;
      btnAppUpdateNow.textContent = t("btn_update_now");
    }
    if (btnAppUpdateLater) btnAppUpdateLater.disabled = false;
  }
}

if (btnAppUpdateLater) {
  btnAppUpdateLater.addEventListener("click", () => {
    if (!isInstallingAppUpdate) hideAppUpdateModal();
  });
}

if (btnAppUpdateNow) {
  btnAppUpdateNow.addEventListener("click", installAppUpdate);
}

if (appUpdateModal) {
  appUpdateModal.addEventListener("click", (e) => {
    if (e.target === appUpdateModal && !isInstallingAppUpdate) {
      hideAppUpdateModal();
    }
  });
}

async function checkAppUpdateInBackground() {
  try {
    if (!window.__TAURI__ || !window.__TAURI__.updater || !window.__TAURI__.updater.check) {
      return;
    }
    const update = await window.__TAURI__.updater.check();
    if (update) {
      showAppUpdateModal(update);
    }
  } catch {
    // Sessizce yoksay
  }
}

checkAppUpdateInBackground();

// ==========================================
// SETTINGS YÖNETİMİ
// ==========================================
const selectLanguage = document.getElementById("select-language");
const settingsDownloadPath = document.getElementById("settings-download-path");
const btnOpenDownloadDir = document.getElementById("btn-open-download-dir");
const btnChangeDownloadDir = document.getElementById("btn-change-download-dir");
const selectConvertOutputMode = document.getElementById("select-convert-output-mode");
const selectTheme = document.getElementById("select-theme");
const selectCookiesBrowser = document.getElementById("select-cookies-browser");
const clipboardMonitorToggle = document.getElementById("toggle-clipboard-monitor");
const minimizeTrayToggle = document.getElementById("toggle-minimize-tray");
const sponsorblockToggle = document.getElementById("toggle-sponsorblock");
const selectMaxConcurrent = document.getElementById("select-max-concurrent");
const selectRateLimit = document.getElementById("select-rate-limit");

let currentSettings = {
  download_dir: "",
  convert_to_download_dir: false,
  language: "en",
  theme: "system",
  cookies_browser: "none",
  clipboard_monitor_enabled: false,
  minimize_to_tray: true,
  sponsorblock_enabled: false,
  max_concurrent_downloads: 2,
  rate_limit: "unlimited",
};

let clipboardMonitorInterval = null;
let clipboardMonitorEnabled = false;
let clipboardMonitorGeneration = 0;
let clipboardReadInProgress = false;
let lastClipboardText = null;
let lastClipboardUrl = null;
let clipboardReadErrorLogged = false;

async function checkClipboardForVideoLink() {
  if (!clipboardMonitorEnabled || clipboardReadInProgress) return;
  const generation = clipboardMonitorGeneration;
  clipboardReadInProgress = true;

  try {
    const text = await invoke("read_clipboard_text");
    if (!clipboardMonitorEnabled || generation !== clipboardMonitorGeneration) return;
    clipboardReadErrorLogged = false;
    const copiedText = text.trim();
    if (copiedText === lastClipboardText) return;
    lastClipboardText = copiedText;

    let copiedUrl;
    try {
      copiedUrl = new URL(copiedText);
    } catch {
      return;
    }

    if (!["http:", "https:"].includes(copiedUrl.protocol) || !copiedUrl.hostname.includes(".")) return;

    const currentUrl = urlInput.value.trim();
    if (currentUrl && currentUrl !== lastClipboardUrl) return;

    urlInput.value = copiedText;
    lastClipboardUrl = copiedText;
  } catch (err) {
    if (clipboardMonitorEnabled && generation === clipboardMonitorGeneration && !clipboardReadErrorLogged) {
      console.error("Clipboard read error:", err);
      clipboardReadErrorLogged = true;
    }
  } finally {
    clipboardReadInProgress = false;
  }
}

function setClipboardMonitorEnabled(enabled) {
  clipboardMonitorEnabled = enabled === true;
  clipboardMonitorGeneration += 1;
  if (clipboardMonitorInterval !== null) {
    clearInterval(clipboardMonitorInterval);
    clipboardMonitorInterval = null;
  }

  lastClipboardText = null;
  if (!clipboardMonitorEnabled) return;

  checkClipboardForVideoLink();
  clipboardMonitorInterval = setInterval(checkClipboardForVideoLink, 1000);
}

systemThemeQuery.addEventListener("change", () => {
  if (currentSettings.theme === "system") applyTheme("system");
});

async function loadSettings() {
  try {
    currentSettings = await invoke("get_settings");
    const lang = currentSettings.language || "en";
    currentSettings.theme = ["dark", "light", "system"].includes(currentSettings.theme)
        ? currentSettings.theme
        : "system";
    currentSettings.cookies_browser = ["none", "chrome", "edge", "firefox", "brave", "opera"]
        .includes(currentSettings.cookies_browser)
        ? currentSettings.cookies_browser
        : "none";
    currentSettings.clipboard_monitor_enabled = currentSettings.clipboard_monitor_enabled === true;
    currentSettings.minimize_to_tray = currentSettings.minimize_to_tray !== false;
    currentSettings.sponsorblock_enabled = currentSettings.sponsorblock_enabled === true;
    currentSettings.max_concurrent_downloads = Math.min(
        5,
        Math.max(1, Number(currentSettings.max_concurrent_downloads) || 2)
    );
    currentSettings.rate_limit = ["unlimited", "1M", "2M", "5M", "10M", "25M"].includes(
        currentSettings.rate_limit
    )
        ? currentSettings.rate_limit
        : "unlimited";

    selectLanguage.value = TRANSLATIONS[lang] ? lang : "en";
    selectTheme.value = currentSettings.theme;
    selectCookiesBrowser.value = currentSettings.cookies_browser;
    clipboardMonitorToggle.checked = currentSettings.clipboard_monitor_enabled;
    minimizeTrayToggle.checked = currentSettings.minimize_to_tray;
    sponsorblockToggle.checked = currentSettings.sponsorblock_enabled;
    selectMaxConcurrent.value = String(currentSettings.max_concurrent_downloads);
    selectRateLimit.value = currentSettings.rate_limit;

    applyLanguage(selectLanguage.value);
    applyTheme(currentSettings.theme);
    setClipboardMonitorEnabled(currentSettings.clipboard_monitor_enabled);
    settingsDownloadPath.textContent = currentSettings.download_dir;
    selectConvertOutputMode.value = currentSettings.convert_to_download_dir ? "downloads" : "same";
    pumpDownloadQueue();
  } catch (err) {
    console.error("Settings load error:", err);
  }
}

selectLanguage.addEventListener("change", async () => {
  currentSettings.language = selectLanguage.value;
  applyLanguage(currentSettings.language);
  currentSettings = await invoke("save_settings", { settings: currentSettings });
});

selectTheme.addEventListener("change", async () => {
  currentSettings.theme = selectTheme.value;
  applyTheme(currentSettings.theme);
  currentSettings = await invoke("save_settings", { settings: currentSettings });
});

minimizeTrayToggle.addEventListener("change", async () => {
  currentSettings.minimize_to_tray = minimizeTrayToggle.checked;
  currentSettings = await invoke("save_settings", { settings: currentSettings });
});

selectCookiesBrowser.addEventListener("change", async () => {
  currentSettings.cookies_browser = selectCookiesBrowser.value;
  currentSettings = await invoke("save_settings", { settings: currentSettings });
});

clipboardMonitorToggle.addEventListener("change", async () => {
  currentSettings.clipboard_monitor_enabled = clipboardMonitorToggle.checked;
  setClipboardMonitorEnabled(currentSettings.clipboard_monitor_enabled);
  currentSettings = await invoke("save_settings", { settings: currentSettings });
});

sponsorblockToggle.addEventListener("change", async () => {
  currentSettings.sponsorblock_enabled = sponsorblockToggle.checked;
  currentSettings = await invoke("save_settings", { settings: currentSettings });
});

selectMaxConcurrent.addEventListener("change", async () => {
  currentSettings.max_concurrent_downloads = Math.min(
      5,
      Math.max(1, Number(selectMaxConcurrent.value) || 2)
  );
  currentSettings = await invoke("save_settings", { settings: currentSettings });
  pumpDownloadQueue();
});

selectRateLimit.addEventListener("change", async () => {
  currentSettings.rate_limit = selectRateLimit.value;
  currentSettings = await invoke("save_settings", { settings: currentSettings });
});

btnOpenDownloadDir.addEventListener("click", () => {
  invoke("open_downloads_folder");
});

btnChangeDownloadDir.addEventListener("click", async () => {
  const selectedDir = await open({
    directory: true,
    multiple: false,
    defaultPath: currentSettings.download_dir || undefined,
  });

  if (selectedDir && typeof selectedDir === "string") {
    currentSettings.download_dir = selectedDir;
    currentSettings = await invoke("save_settings", { settings: currentSettings });
    settingsDownloadPath.textContent = currentSettings.download_dir;
  }
});

selectConvertOutputMode.addEventListener("change", async () => {
  currentSettings.convert_to_download_dir = selectConvertOutputMode.value === "downloads";
  currentSettings = await invoke("save_settings", { settings: currentSettings });
});

loadSettings();

// ==========================================
// HISTORY YÖNETİMİ
// ==========================================
const historyListEl = document.getElementById("history-list");
const btnClearHistory = document.getElementById("btn-clear-history");
const filterPills = document.querySelectorAll(".filter-pill");

function renderHistory() {
  if (!historyListEl) return;

  const filtered = allHistoryItems.filter((item) => {
    if (activeHistoryFilter === "all") return true;
    return item.kind === activeHistoryFilter;
  });

  if (filtered.length === 0) {
    historyListEl.innerHTML = renderEmptyBoxHtml(ICON_EMPTY_HISTORY, t("empty_history"));
    return;
  }

  historyListEl.innerHTML = filtered
      .map((item) => {
        const badgeLabel = item.kind === "download" ? t("badge_download") : t("badge_convert");
        const timeStr = formatDate(item.timestamp_ms);
        return `
        <div class="history-card" data-id="${escapeHtml(item.id)}">
          <div class="history-left">
            <span class="history-kind-badge ${escapeHtml(item.kind)}">${escapeHtml(badgeLabel)}</span>
            <div class="history-meta-wrap">
              <div class="history-title" title="${escapeHtml(item.title)}">${escapeHtml(item.title)}</div>
              <div class="history-sub">${escapeHtml(item.detail)}${timeStr ? ` · ${timeStr}` : ""}</div>
            </div>
          </div>
          <div class="history-actions">
            <button type="button" class="action-square-btn btn-history-open" data-path="${escapeHtml(item.output_path)}" title="${escapeHtml(t("show_in_folder_title"))}">${ICON_FOLDER}</button>
            <button type="button" class="action-square-btn btn-history-del" data-id="${escapeHtml(item.id)}" title="${escapeHtml(t("remove_history_title"))}">${ICON_CANCEL}</button>
          </div>
        </div>
      `;
      })
      .join("");

  historyListEl.querySelectorAll(".btn-history-open").forEach((btn) => {
    btn.addEventListener("click", () => {
      const p = btn.dataset.path;
      if (p) {
        invoke("reveal_file", { path: p }).catch((err) => alert(String(err)));
      }
    });
  });

  historyListEl.querySelectorAll(".btn-history-del").forEach((btn) => {
    btn.addEventListener("click", async () => {
      allHistoryItems = await invoke("delete_history_item", { id: btn.dataset.id });
      renderHistory();
    });
  });
}

async function loadHistory() {
  try {
    allHistoryItems = await invoke("get_history");
    renderHistory();
  } catch (err) {
    console.error("History load error:", err);
  }
}

filterPills.forEach((pill) => {
  pill.addEventListener("click", () => {
    filterPills.forEach((p) => p.classList.remove("active"));
    pill.classList.add("active");
    activeHistoryFilter = pill.dataset.filter;
    renderHistory();
  });
});

btnClearHistory.addEventListener("click", async () => {
  await invoke("clear_history");
  allHistoryItems = [];
  renderHistory();
});

listen("history-updated", () => {
  loadHistory();
});

loadHistory();

// ==========================================
// SANİYE ÇİZGİSİ (VIDEO TRIM SLIDER)
// ==========================================
const trimSection = document.getElementById("trim-section");
const trimTrackFill = document.getElementById("trim-track-fill");
const rangeStart = document.getElementById("range-start");
const rangeEnd = document.getElementById("range-end");
const inputTrimStart = document.getElementById("input-trim-start");
const inputTrimEnd = document.getElementById("input-trim-end");
const trimDurationLabel = document.getElementById("trim-duration-label");
const btnTrimReset = document.getElementById("btn-trim-reset");

function updateTrimDisplay() {
  if (!trimSection || trimMaxSec <= 0) return;

  rangeStart.value = String(trimStartSec);
  rangeEnd.value = String(trimEndSec);
  inputTrimStart.value = formatSecs(trimStartSec);
  inputTrimEnd.value = formatSecs(trimEndSec);

  const leftPct = (trimStartSec / trimMaxSec) * 100;
  const widthPct = ((trimEndSec - trimStartSec) / trimMaxSec) * 100;
  trimTrackFill.style.left = `${leftPct}%`;
  trimTrackFill.style.width = `${Math.max(0, widthPct)}%`;

  if (trimStartSec > trimMaxSec * 0.5) {
    rangeStart.style.zIndex = "3";
    rangeEnd.style.zIndex = "2";
  } else {
    rangeStart.style.zIndex = "2";
    rangeEnd.style.zIndex = "3";
  }

  const isTrimmed = trimStartSec > 0 || trimEndSec < trimMaxSec;
  if (isTrimmed) {
    const clipLen = Math.max(1, trimEndSec - trimStartSec);
    trimDurationLabel.textContent = formatSecs(clipLen);
    trimDurationLabel.classList.add("active-trim");
    btnTrimReset.style.display = "flex";
  } else {
    trimDurationLabel.textContent = t("trim_full_video");
    trimDurationLabel.classList.remove("active-trim");
    btnTrimReset.style.display = "none";
  }
}

function initTrimBar(durationSecs) {
  if (!durationSecs || durationSecs <= 1) {
    trimMaxSec = 0;
    trimStartSec = 0;
    trimEndSec = 0;
    trimSection.style.display = "none";
    return;
  }

  trimMaxSec = durationSecs;
  trimStartSec = 0;
  trimEndSec = durationSecs;

  rangeStart.min = "0";
  rangeStart.max = String(durationSecs);
  rangeEnd.min = "0";
  rangeEnd.max = String(durationSecs);

  trimSection.style.display = "block";
  updateTrimDisplay();
}

rangeStart.addEventListener("input", () => {
  let val = parseInt(rangeStart.value, 10) || 0;
  if (val >= trimEndSec) {
    val = Math.max(0, trimEndSec - 1);
  }
  trimStartSec = val;
  updateTrimDisplay();
});

rangeEnd.addEventListener("input", () => {
  let val = parseInt(rangeEnd.value, 10) || trimMaxSec;
  if (val <= trimStartSec) {
    val = Math.min(trimMaxSec, trimStartSec + 1);
  }
  trimEndSec = val;
  updateTrimDisplay();
});

function commitStartInput() {
  const parsed = parseTimeString(inputTrimStart.value);
  if (parsed !== null && trimMaxSec > 0) {
    trimStartSec = Math.min(Math.max(0, parsed), Math.max(0, trimEndSec - 1));
  }
  updateTrimDisplay();
}

function commitEndInput() {
  const parsed = parseTimeString(inputTrimEnd.value);
  if (parsed !== null && trimMaxSec > 0) {
    trimEndSec = Math.max(Math.min(trimMaxSec, parsed), Math.min(trimMaxSec, trimStartSec + 1));
  }
  updateTrimDisplay();
}

inputTrimStart.addEventListener("blur", commitStartInput);
inputTrimStart.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    commitStartInput();
    inputTrimStart.blur();
  }
});

inputTrimEnd.addEventListener("blur", commitEndInput);
inputTrimEnd.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    commitEndInput();
    inputTrimEnd.blur();
  }
});

btnTrimReset.addEventListener("click", () => {
  trimStartSec = 0;
  trimEndSec = trimMaxSec;
  updateTrimDisplay();
});

// ==========================================
// FETCH VIDEO / PLAYLIST INFO
// ==========================================
const urlInput = document.getElementById("url-input");
const btnFetch = document.getElementById("btn-fetch");
const fetchError = document.getElementById("fetch-error");
const previewThumb = document.getElementById("preview-thumb");
const previewBackdrop = document.getElementById("preview-backdrop");
const previewDurationBadge = document.getElementById("preview-duration-badge");
const previewTitle = document.getElementById("preview-title");
const previewMeta = document.getElementById("preview-meta");
const btnStartDownload = document.getElementById("btn-start-download");
const btnDownloadLabel = btnStartDownload.querySelector("span");

const playlistPanel = document.getElementById("playlist-panel");
const playlistItemsList = document.getElementById("playlist-items-list");
const playlistSelectedCount = document.getElementById("playlist-selected-count");
const btnPlaylistToggleAll = document.getElementById("btn-playlist-toggle-all");

function updatePlaylistSelectionUI() {
  if (!btnDownloadLabel) return;
  if (!currentVideoInfo || !currentVideoInfo.is_playlist) {
    btnDownloadLabel.textContent = t("btn_download");
    return;
  }

  const checkboxes = playlistItemsList.querySelectorAll(".playlist-item-cb");
  const total = checkboxes.length;
  let selected = 0;
  checkboxes.forEach((cb) => {
    if (cb.checked) selected++;
  });

  playlistSelectedCount.textContent = t("selected_count")
      .replace("{selected}", String(selected))
      .replace("{total}", String(total));

  btnPlaylistToggleAll.textContent = selected === total ? t("deselect_all") : t("select_all");
  btnStartDownload.disabled = selected === 0;
  btnDownloadLabel.textContent =
      selected > 0 ? `${t("btn_download")} (${selected})` : t("btn_download");
}

function renderPlaylistEntries(entries) {
  playlistItemsList.innerHTML = entries
      .map(
          (entry, idx) => `
      <label class="playlist-item-row">
        <input type="checkbox" class="playlist-item-cb" data-idx="${idx}" checked />
        <span class="playlist-item-index">${entry.index}</span>
        ${
              entry.thumbnail
                  ? `<img class="playlist-item-thumb" src="${escapeHtml(entry.thumbnail)}" alt="" />`
                  : `<div class="playlist-item-thumb"></div>`
          }
        <span class="playlist-item-title" title="${escapeHtml(entry.title)}">${escapeHtml(entry.title)}</span>
        <span class="playlist-item-dur">${escapeHtml(entry.duration)}</span>
      </label>
    `
      )
      .join("");

  playlistItemsList.querySelectorAll(".playlist-item-cb").forEach((cb) => {
    cb.addEventListener("change", updatePlaylistSelectionUI);
  });

  playlistPanel.style.display = "block";
  updatePlaylistSelectionUI();
}

btnPlaylistToggleAll.addEventListener("click", () => {
  const checkboxes = playlistItemsList.querySelectorAll(".playlist-item-cb");
  const allChecked = Array.from(checkboxes).every((cb) => cb.checked);
  checkboxes.forEach((cb) => {
    cb.checked = !allChecked;
  });
  updatePlaylistSelectionUI();
});

async function handleFetch() {
  const url = urlInput.value.trim();
  if (!url) return;

  fetchError.style.display = "none";
  playlistPanel.style.display = "none";
  playlistItemsList.innerHTML = "";
  btnFetch.disabled = true;
  btnFetch.textContent = t("fetching");
  btnStartDownload.disabled = true;
  btnDownloadLabel.textContent = t("btn_download");

  try {
    const info = await invoke("fetch_video_info", { url });
    currentVideoInfo = info;

    previewTitle.textContent = info.title;
    previewMeta.textContent = `${info.channel} · ${info.duration}`;

    if (info.thumbnail) {
      previewThumb.src = info.thumbnail;
      previewThumb.style.display = "block";
      if (previewBackdrop) {
        previewBackdrop.style.backgroundImage = `url("${info.thumbnail.replace(/"/g, '\\"')}")`;
        previewBackdrop.classList.add("visible");
      }
    } else {
      previewThumb.style.display = "none";
      if (previewBackdrop) {
        previewBackdrop.classList.remove("visible");
        previewBackdrop.style.backgroundImage = "";
      }
    }

    if (previewDurationBadge) {
      if (info.duration) {
        previewDurationBadge.textContent = info.duration;
        previewDurationBadge.style.display = "inline-block";
      } else {
        previewDurationBadge.style.display = "none";
      }
    }

    qualitySelect.innerHTML = info.qualities
        .map((q) => `<option value="${q}">${q}</option>`)
        .join("");

    if (info.is_playlist && Array.isArray(info.entries) && info.entries.length > 0) {
      initTrimBar(0);
      renderPlaylistEntries(info.entries);
    } else {
      playlistPanel.style.display = "none";
      initTrimBar(info.duration_secs);
      btnStartDownload.disabled = false;
    }
  } catch (err) {
    fetchError.textContent = String(err);
    fetchError.style.display = "block";
  } finally {
    btnFetch.disabled = false;
    btnFetch.textContent = t("fetch");
  }
}

btnFetch.addEventListener("click", handleFetch);
urlInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") handleFetch();
});

// ==========================================
// DOWNLOAD QUEUE YÖNETİMİ
// ==========================================
const queueList = document.getElementById("download-queue-list");
const selectPostQueueAction = document.getElementById("select-post-queue-action");
const btnPauseAll = document.getElementById("btn-pause-all");
const btnResumeAll = document.getElementById("btn-resume-all");
const btnCancelAll = document.getElementById("btn-cancel-all");
const btnClearFinished = document.getElementById("btn-clear-finished");
const shutdownModal = document.getElementById("shutdown-modal");
const shutdownModalDesc = document.getElementById("shutdown-modal-desc");
const btnCancelShutdown = document.getElementById("btn-cancel-shutdown");
const SHUTDOWN_DELAY_SECS = 45;
let shutdownCountdownTimer = null;
let shutdownRemainingSecs = 0;
let activeDownloadCount = 0;
let batchCompletedCount = 0;
let batchFailedOrCancelledCount = 0;
let isDownloadQueuePaused = false;
const pendingDownloadRunners = [];
const downloadStartRunners = new WeakMap();

function renderShutdownModalText() {
  if (!shutdownModalDesc) return;
  shutdownModalDesc.textContent = t("shutdown_popup_desc").replace(
      "{seconds}",
      String(Math.max(0, shutdownRemainingSecs))
  );
}

function stopShutdownCountdown() {
  if (shutdownCountdownTimer !== null) {
    clearInterval(shutdownCountdownTimer);
    shutdownCountdownTimer = null;
  }
  if (shutdownModal) {
    shutdownModal.style.display = "none";
  }
}

function showShutdownCountdownModal(seconds) {
  stopShutdownCountdown();
  shutdownRemainingSecs = seconds;
  renderShutdownModalText();
  if (shutdownModal) {
    shutdownModal.style.display = "flex";
  }
  shutdownCountdownTimer = setInterval(() => {
    shutdownRemainingSecs = Math.max(0, shutdownRemainingSecs - 1);
    renderShutdownModalText();
    if (shutdownRemainingSecs <= 0) {
      clearInterval(shutdownCountdownTimer);
      shutdownCountdownTimer = null;
    }
  }, 1000);
}

function cancelScheduledShutdown() {
  stopShutdownCountdown();
  invoke("cancel_shutdown").catch((err) => console.error("Cancel shutdown error:", err));
}

if (btnCancelShutdown) {
  btnCancelShutdown.addEventListener("click", cancelScheduledShutdown);
}

function getMaxConcurrentDownloads() {
  return Math.min(5, Math.max(1, Number(currentSettings.max_concurrent_downloads) || 2));
}

function getReorderableDownloadCards() {
  return Array.from(
      queueList.querySelectorAll('.queue-card[data-state="queued"], .queue-card[data-state="paused"]')
  );
}

function updateReorderButtonStates() {
  const cards = getReorderableDownloadCards();
  cards.forEach((card, idx) => {
    const upBtn = card.querySelector(".btn-move-up");
    const downBtn = card.querySelector(".btn-move-down");
    if (upBtn) upBtn.disabled = idx === 0;
    if (downBtn) downBtn.disabled = idx === cards.length - 1;
  });
}

function syncPendingQueueOrderFromDom() {
  pendingDownloadRunners.length = 0;
  const queuedCards = queueList.querySelectorAll('.queue-card[data-state="queued"]');
  queuedCards.forEach((card) => {
    const startNow = downloadStartRunners.get(card);
    if (startNow) {
      pendingDownloadRunners.push({ card, startNow });
    }
  });
  updateReorderButtonStates();
}

function animateQueueReorder(mutateDom, skipCard = null) {
  const cards = Array.from(queueList.querySelectorAll(".queue-card"));
  const beforeTops = new Map();
  cards.forEach((c) => {
    if (c !== skipCard) {
      beforeTops.set(c, c.getBoundingClientRect().top);
    }
  });

  mutateDom();

  cards.forEach((c) => {
    if (c === skipCard) return;
    const oldTop = beforeTops.get(c);
    if (oldTop === undefined) return;
    const newTop = c.getBoundingClientRect().top;
    const deltaY = oldTop - newTop;
    if (Math.abs(deltaY) < 0.5) return;

    c.classList.remove("flip-animating");
    c.style.transform = `translateY(${deltaY}px)`;
    void c.offsetHeight;
    c.classList.add("flip-animating");
    c.style.transform = "";

    const onEnd = () => {
      c.classList.remove("flip-animating");
      c.removeEventListener("transitionend", onEnd);
    };
    c.addEventListener("transitionend", onEnd);
  });
}

function moveQueuedCard(card, direction) {
  const reorderable = getReorderableDownloadCards();
  const idx = reorderable.indexOf(card);
  if (idx === -1) return;
  const targetIdx = idx + direction;
  if (targetIdx < 0 || targetIdx >= reorderable.length) return;

  const targetCard = reorderable[targetIdx];
  animateQueueReorder(() => {
    if (direction < 0) {
      queueList.insertBefore(card, targetCard);
    } else {
      queueList.insertBefore(card, targetCard.nextSibling);
    }
  });
  syncPendingQueueOrderFromDom();
}

function attachQueueCardDrag(card) {
  let holdTimer = null;
  let dragging = false;
  let pointerId = null;
  let startY = 0;
  let pointerOffsetInCard = 0;
  let currentTranslateY = 0;
  let dragCardHeight = 0;

  const isReorderable = () =>
      card.dataset.state === "queued" || card.dataset.state === "paused";

  const beginDrag = (clientY) => {
    if (dragging || !isReorderable()) return;
    dragging = true;
    const rect = card.getBoundingClientRect();
    pointerOffsetInCard = clientY - rect.top;
    dragCardHeight = rect.height;
    currentTranslateY = 0;

    card.classList.remove("flip-animating");
    card.classList.add("is-dragging");
    card.style.transform = "translateY(0px) scale(1.015)";
    if (pointerId !== null) {
      try {
        card.setPointerCapture(pointerId);
      } catch {
        // ignore
      }
    }
  };

  const onPointerMove = (e) => {
    if (pointerId === null || e.pointerId !== pointerId) return;

    if (!dragging) {
      if (Math.abs(e.clientY - startY) > 6) {
        if (holdTimer !== null) {
          clearTimeout(holdTimer);
          holdTimer = null;
        }
        beginDrag(e.clientY);
      } else {
        return;
      }
    }

    const rect = card.getBoundingClientRect();
    const naturalTop = rect.top - currentTranslateY;
    const desiredTop = e.clientY - pointerOffsetInCard;
    currentTranslateY = desiredTop - naturalTop;
    card.style.transform = `translateY(${currentTranslateY}px) scale(1.015)`;

    const dragCenterY = desiredTop + dragCardHeight / 2;
    const reorderable = getReorderableDownloadCards();
    const curIdx = reorderable.indexOf(card);
    if (curIdx === -1) return;

    if (curIdx > 0) {
      const prev = reorderable[curIdx - 1];
      const prevRect = prev.getBoundingClientRect();
      if (dragCenterY < prevRect.top + prevRect.height / 2) {
        animateQueueReorder(() => {
          queueList.insertBefore(card, prev);
        }, card);
        const newNaturalTop = card.getBoundingClientRect().top - currentTranslateY;
        currentTranslateY = desiredTop - newNaturalTop;
        card.style.transform = `translateY(${currentTranslateY}px) scale(1.015)`;
        updateReorderButtonStates();
        return;
      }
    }

    if (curIdx < reorderable.length - 1) {
      const next = reorderable[curIdx + 1];
      const nextRect = next.getBoundingClientRect();
      if (dragCenterY > nextRect.top + nextRect.height / 2) {
        animateQueueReorder(() => {
          queueList.insertBefore(card, next.nextSibling);
        }, card);
        const newNaturalTop = card.getBoundingClientRect().top - currentTranslateY;
        currentTranslateY = desiredTop - newNaturalTop;
        card.style.transform = `translateY(${currentTranslateY}px) scale(1.015)`;
        updateReorderButtonStates();
      }
    }
  };

  const endDrag = (e) => {
    if (pointerId === null || (e && e.pointerId !== pointerId)) return;
    if (holdTimer !== null) {
      clearTimeout(holdTimer);
      holdTimer = null;
    }

    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("pointerup", endDrag);
    window.removeEventListener("pointercancel", endDrag);

    if (dragging) {
      dragging = false;
      if (pointerId !== null) {
        try {
          card.releasePointerCapture(pointerId);
        } catch {
          // ignore
        }
      }

      card.classList.remove("is-dragging");
      card.style.transform = `translateY(${currentTranslateY}px)`;
      void card.offsetHeight;
      card.classList.add("flip-animating");
      card.style.transform = "";

      const onEnd = () => {
        card.classList.remove("flip-animating");
        card.removeEventListener("transitionend", onEnd);
      };
      card.addEventListener("transitionend", onEnd);
      syncPendingQueueOrderFromDom();
    }

    pointerId = null;
    currentTranslateY = 0;
  };

  card.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 || !isReorderable()) return;
    if (e.target.closest(".reorder-arrow-btn") || e.target.closest(".action-square-btn")) return;

    pointerId = e.pointerId;
    startY = e.clientY;
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", endDrag);
    window.addEventListener("pointercancel", endDrag);

    if (e.target.closest(".drag-handle")) {
      e.preventDefault();
      beginDrag(e.clientY);
    } else {
      holdTimer = setTimeout(() => {
        holdTimer = null;
        beginDrag(startY);
      }, 130);
    }
  });
}

function updateCancelAllVisibility() {
  const cards = Array.from(queueList.querySelectorAll(".queue-card"));
  const hasRunningOrQueued = cards.some(
      (c) => c.dataset.state === "running" || c.dataset.state === "queued"
  );
  const hasPausedOrPausing = cards.some(
      (c) => c.dataset.state === "paused" || c.dataset.pausing === "1"
  );
  const hasAnyActive = hasRunningOrQueued || hasPausedOrPausing;

  if (btnCancelAll) {
    btnCancelAll.style.display = hasAnyActive ? "inline-block" : "none";
  }
  if (btnPauseAll) {
    btnPauseAll.style.display = !isDownloadQueuePaused && hasRunningOrQueued ? "inline-block" : "none";
  }
  if (btnResumeAll) {
    btnResumeAll.style.display = isDownloadQueuePaused && hasPausedOrPausing ? "inline-block" : "none";
  }
  if (!hasAnyActive) {
    isDownloadQueuePaused = false;
  }
  if (navBadgeDownload) {
    const activeTotal = cards.filter(
        (c) => c.dataset.state === "running" || c.dataset.state === "queued" || c.dataset.state === "paused"
    ).length;
    navBadgeDownload.textContent = String(activeTotal);
    navBadgeDownload.style.display = activeTotal > 0 ? "inline-flex" : "none";
  }
  updateReorderButtonStates();
}

function checkQueueCompletion() {
  if (isDownloadQueuePaused) return;
  const hasPaused = Boolean(queueList.querySelector('.queue-card[data-state="paused"]'));
  if (activeDownloadCount === 0 && pendingDownloadRunners.length === 0 && !hasPaused) {
    const completed = batchCompletedCount;
    const hadFailuresOrCancellations = batchFailedOrCancelledCount > 0;
    if (completed > 0 || hadFailuresOrCancellations) {
      batchCompletedCount = 0;
      batchFailedOrCancelledCount = 0;
      const selectedAction = selectPostQueueAction ? selectPostQueueAction.value : "none";
      if (selectPostQueueAction) {
        selectPostQueueAction.value = "none";
      }
      if (completed > 0) {
        const effectiveAction = hadFailuresOrCancellations ? "none" : selectedAction;
        invoke("handle_queue_finished", {
          completedCount: completed,
          action: effectiveAction,
        }).catch((err) => console.error("Queue finish notification error:", err));

        if (effectiveAction === "shutdown") {
          showShutdownCountdownModal(SHUTDOWN_DELAY_SECS);
        }
      }
    }
  }
}

function pumpDownloadQueue() {
  if (isDownloadQueuePaused) {
    updateCancelAllVisibility();
    return;
  }
  const maxConcurrent = getMaxConcurrentDownloads();
  while (activeDownloadCount < maxConcurrent && pendingDownloadRunners.length > 0) {
    const next = pendingDownloadRunners.shift();
    if (next && next.card.isConnected && next.card.dataset.state === "queued") {
      activeDownloadCount++;
      next.startNow();
    }
  }
  updateCancelAllVisibility();
}

function releaseDownloadSlot(card) {
  if (card.dataset.hasSlot === "1") {
    card.dataset.hasSlot = "0";
    activeDownloadCount = Math.max(0, activeDownloadCount - 1);
    pumpDownloadQueue();
  }
  updateCancelAllVisibility();
}

function removeFromPendingQueue(card) {
  const idx = pendingDownloadRunners.findIndex((item) => item.card === card);
  if (idx !== -1) {
    pendingDownloadRunners.splice(idx, 1);
  }
}

function ensureDownloadEmptyState() {
  if (queueList.children.length === 0) {
    queueList.innerHTML = renderEmptyBoxHtml(ICON_EMPTY_DOWNLOAD, t("empty_download_queue"));
  }
  updateCancelAllVisibility();
}

function setCardRetryState(card, message) {
  releaseDownloadSlot(card);
  card.dataset.state = "retry";
  card.classList.add("finished");
  const fill = card.querySelector(".progress-fill");
  const sub = card.querySelector(".queue-sub");
  const actionBtn = card.querySelector(".action-square-btn");

  fill.style.width = "0%";
  fill.style.background = "#ef4444";
  sub.style.color = "#fca5a5";
  sub.textContent = message;

  actionBtn.classList.remove("done-btn");
  actionBtn.classList.add("retry-btn");
  actionBtn.title = t("retry_title");
  actionBtn.innerHTML = ICON_RETRY;
  updateCancelAllVisibility();
  if (card.parentNode === queueList) {
    checkQueueCompletion();
  }
}

function createDownloadCard(info, jobParams, insertAnchor = null) {
  const emptyBox = queueList.querySelector(".empty-queue-box");
  if (emptyBox) emptyBox.remove();

  const card = document.createElement("div");
  card.className = "queue-card";

  const isTrimmed = jobParams.startSec !== null && jobParams.endSec !== null;
  const rangeTag = isTrimmed
      ? ` · ${formatSecs(jobParams.startSec)}-${formatSecs(jobParams.endSec)}`
      : "";

  const badgeText =
      jobParams.mode === "audio"
          ? `${jobParams.format}${rangeTag}`
          : `${jobParams.quality} ${jobParams.format}${rangeTag}`;

  const thumbHtml = info.thumbnail
      ? `<img src="${escapeHtml(info.thumbnail)}" style="width:100%;height:100%;object-fit:cover;border-radius:6px;" />`
      : "";

  card.innerHTML = `
    <div class="queue-reorder-controls">
      <div class="drag-handle" title="${escapeHtml(t("drag_reorder_title"))}">${ICON_GRIP}</div>
      <div class="queue-arrow-stack">
        <button type="button" class="reorder-arrow-btn btn-move-up" title="${escapeHtml(t("move_up_title"))}">${ICON_ARROW_UP}</button>
        <button type="button" class="reorder-arrow-btn btn-move-down" title="${escapeHtml(t("move_down_title"))}">${ICON_ARROW_DOWN}</button>
      </div>
    </div>
    <div class="mini-thumb">${thumbHtml}</div>
    <div class="queue-details">
      <div class="queue-title">${escapeHtml(info.title)} <span class="arrow-muted">· ${escapeHtml(badgeText)}</span></div>
      <div class="progress-track"><div class="progress-fill" style="width: 0%;"></div></div>
      <div class="queue-sub">${escapeHtml(t("queued_waiting"))}</div>
    </div>
    <button type="button" class="action-square-btn" title="${escapeHtml(t("cancel_title"))}">${ICON_CANCEL}</button>
  `;

  const actionBtn = card.querySelector(".action-square-btn");
  const btnMoveUp = card.querySelector(".btn-move-up");
  const btnMoveDown = card.querySelector(".btn-move-down");
  const fill = card.querySelector(".progress-fill");
  const sub = card.querySelector(".queue-sub");

  btnMoveUp.addEventListener("click", (e) => {
    e.stopPropagation();
    moveQueuedCard(card, -1);
  });
  btnMoveDown.addEventListener("click", (e) => {
    e.stopPropagation();
    moveQueuedCard(card, 1);
  });
  attachQueueCardDrag(card);

  const startNow = () => {
    const taskId = `dl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    card.id = `queue-${taskId}`;
    card.dataset.taskId = taskId;
    card.dataset.state = "running";
    card.dataset.pausing = "0";
    card.dataset.hasSlot = "1";
    card.classList.remove("finished");

    fill.classList.remove("done");
    fill.style.background = "";
    fill.style.width = "0%";
    sub.classList.remove("done-text");
    sub.style.color = "";
    sub.textContent = t("starting_download");

    actionBtn.classList.remove("done-btn", "retry-btn");
    actionBtn.title = t("cancel_title");
    actionBtn.innerHTML = ICON_CANCEL;
    updateCancelAllVisibility();

    invoke("start_download", {
      id: taskId,
      url: jobParams.url,
      title: info.title,
      mode: jobParams.mode,
      quality: jobParams.quality,
      format: jobParams.format,
      startSec: jobParams.startSec,
      endSec: jobParams.endSec,
      playlistFolder: jobParams.playlistFolder || null,
      playlistIndex: jobParams.playlistIndex || null,
    }).catch((err) => {
      batchFailedOrCancelledCount++;
      setCardRetryState(card, String(err));
    });
  };

  downloadStartRunners.set(card, startNow);

  const enqueueJob = () => {
    card.dataset.pausing = "0";
    card.dataset.state = isDownloadQueuePaused ? "paused" : "queued";
    card.classList.remove("finished");
    fill.classList.remove("done");
    fill.style.background = "";
    fill.style.width = "0%";
    sub.classList.remove("done-text");
    sub.style.color = "";
    sub.textContent = isDownloadQueuePaused ? t("paused") : t("queued_waiting");
    actionBtn.classList.remove("done-btn", "retry-btn");
    actionBtn.title = t("cancel_title");
    actionBtn.innerHTML = ICON_CANCEL;

    if (!isDownloadQueuePaused) {
      pendingDownloadRunners.push({ card, startNow });
    }
    pumpDownloadQueue();
  };

  actionBtn.addEventListener("click", () => {
    const state = card.dataset.state;
    if (state === "done") {
      invoke("open_downloads_folder");
    } else if (state === "retry") {
      enqueueJob();
    } else if (state === "queued" || state === "paused") {
      removeFromPendingQueue(card);
      batchFailedOrCancelledCount++;
      setCardRetryState(card, t("cancelled"));
    } else {
      card.dataset.pausing = "0";
      invoke("cancel_task", { id: card.dataset.taskId });
    }
  });

  if (insertAnchor && insertAnchor.parentNode === queueList) {
    queueList.insertBefore(card, insertAnchor);
  } else {
    queueList.prepend(card);
  }
  enqueueJob();
}

listen("download-progress", (event) => {
  const { id, status, percent, message } = event.payload;
  const card = document.getElementById(`queue-${id}`);
  if (!card) return;

  const fill = card.querySelector(".progress-fill");
  const sub = card.querySelector(".queue-sub");
  const actionBtn = card.querySelector(".action-square-btn");

  if (status === "done") {
    batchCompletedCount++;
    releaseDownloadSlot(card);
    card.dataset.state = "done";
    card.classList.add("finished");
    fill.style.width = "100%";
    fill.classList.add("done");
    sub.classList.add("done-text");
    sub.textContent = t("done_saved");
    actionBtn.classList.remove("retry-btn");
    actionBtn.classList.add("done-btn");
    actionBtn.title = t("open_folder_title");
    actionBtn.innerHTML = ICON_DONE;
    updateCancelAllVisibility();
    checkQueueCompletion();
  } else if (status === "cancelled") {
    if (card.dataset.pausing === "1") {
      card.dataset.pausing = "0";
      releaseDownloadSlot(card);
      card.dataset.state = "paused";
      sub.classList.remove("done-text");
      sub.style.color = "";
      sub.textContent = t("paused");
      updateCancelAllVisibility();
    } else {
      batchFailedOrCancelledCount++;
      setCardRetryState(card, t("cancelled"));
    }
  } else if (status === "error") {
    batchFailedOrCancelledCount++;
    setCardRetryState(card, message);
  } else {
    fill.style.width = `${Math.min(100, Math.max(0, percent))}%`;
    sub.textContent = message;
  }
});

btnStartDownload.addEventListener("click", () => {
  if (!currentVideoInfo) return;

  if (currentVideoInfo.is_playlist) {
    const checkboxes = playlistItemsList.querySelectorAll(".playlist-item-cb:checked");
    const selectedEntries = Array.from(checkboxes)
        .map((cb) => currentVideoInfo.entries[Number(cb.dataset.idx)])
        .filter(Boolean);

    if (selectedEntries.length === 0) return;

    const emptyBox = queueList.querySelector(".empty-queue-box");
    if (emptyBox) emptyBox.remove();
    const insertAnchor = queueList.firstChild;

    for (let i = 0; i < selectedEntries.length; i++) {
      const entry = selectedEntries[i];
      createDownloadCard(
          {
            title: entry.title,
            thumbnail: entry.thumbnail || currentVideoInfo.thumbnail,
          },
          {
            url: entry.url,
            mode: currentMode,
            quality: qualitySelect.value,
            format: formatSelect.value,
            startSec: null,
            endSec: null,
            playlistFolder: currentVideoInfo.title,
            playlistIndex: entry.index,
          },
          insertAnchor
      );
    }
    return;
  }

  const isTrimmed = trimMaxSec > 0 && (trimStartSec > 0 || trimEndSec < trimMaxSec);

  createDownloadCard(currentVideoInfo, {
    url: currentVideoInfo.url,
    mode: currentMode,
    quality: qualitySelect.value,
    format: formatSelect.value,
    startSec: isTrimmed ? trimStartSec : null,
    endSec: isTrimmed ? trimEndSec : null,
    playlistFolder: null,
    playlistIndex: null,
  });
});

if (btnPauseAll) {
  btnPauseAll.addEventListener("click", () => {
    isDownloadQueuePaused = true;
    pendingDownloadRunners.length = 0;

    queueList.querySelectorAll('.queue-card[data-state="queued"]').forEach((card) => {
      card.dataset.state = "paused";
      const sub = card.querySelector(".queue-sub");
      if (sub) sub.textContent = t("paused");
    });

    queueList.querySelectorAll('.queue-card[data-state="running"]').forEach((card) => {
      card.dataset.pausing = "1";
      const sub = card.querySelector(".queue-sub");
      if (sub) sub.textContent = t("paused");
      if (card.dataset.taskId) {
        invoke("cancel_task", { id: card.dataset.taskId });
      }
    });

    updateCancelAllVisibility();
  });
}

if (btnResumeAll) {
  btnResumeAll.addEventListener("click", () => {
    isDownloadQueuePaused = false;

    queueList.querySelectorAll('.queue-card[data-state="paused"]').forEach((card) => {
      card.dataset.pausing = "0";
      card.dataset.state = "queued";
      const sub = card.querySelector(".queue-sub");
      if (sub) sub.textContent = t("queued_waiting");
    });

    syncPendingQueueOrderFromDom();
    pumpDownloadQueue();
  });
}

btnCancelAll.addEventListener("click", () => {
  isDownloadQueuePaused = false;
  pendingDownloadRunners.length = 0;

  queueList
      .querySelectorAll('.queue-card[data-state="queued"], .queue-card[data-state="paused"]')
      .forEach((card) => {
        card.dataset.pausing = "0";
        batchFailedOrCancelledCount++;
        setCardRetryState(card, t("cancelled"));
      });

  queueList.querySelectorAll('.queue-card[data-state="running"]').forEach((card) => {
    card.dataset.pausing = "0";
    if (card.dataset.taskId) {
      invoke("cancel_task", { id: card.dataset.taskId });
    }
  });

  updateCancelAllVisibility();
});

btnClearFinished.addEventListener("click", () => {
  queueList.querySelectorAll(".queue-card.finished").forEach((c) => c.remove());
  ensureDownloadEmptyState();
});

// ==========================================
// CONVERT SEKMESİ
// ==========================================
const convertDropzone = document.getElementById("convert-dropzone");
const stagedFilesList = document.getElementById("staged-files-list");
const btnStartConvert = document.getElementById("btn-start-convert");
const btnConvertLabel = document.getElementById("btn-convert-label");
const convertQueueList = document.getElementById("convert-queue-list");
const btnClearConvertFinished = document.getElementById("btn-clear-convert-finished");

function renderStagedFiles() {
  if (stagedConvertFiles.length === 0) {
    stagedFilesList.style.display = "none";
    stagedFilesList.innerHTML = "";
    convertDropzone.classList.remove("has-files");
    btnStartConvert.disabled = true;
    btnConvertLabel.textContent = t("btn_convert");
    return;
  }

  stagedFilesList.style.display = "flex";
  convertDropzone.classList.add("has-files");
  btnStartConvert.disabled = false;
  btnConvertLabel.textContent =
      stagedConvertFiles.length > 1
          ? `${t("btn_convert")} (${stagedConvertFiles.length})`
          : t("btn_convert");

  stagedFilesList.innerHTML = stagedConvertFiles
      .map((filePath, idx) => {
        const fileName = filePath.split(/[\\/]/).pop();
        const ext = fileName.includes(".") ? fileName.split(".").pop() : "FILE";
        return `
        <div class="staged-file-item">
          <div class="staged-file-info">
            <span class="file-ext-badge">${escapeHtml(ext)}</span>
            <span class="staged-file-name" title="${escapeHtml(filePath)}">${escapeHtml(fileName)}</span>
          </div>
          <button type="button" class="staged-remove-btn" data-index="${idx}" title="${escapeHtml(t("remove_file_title"))}">${ICON_CANCEL}</button>
        </div>
      `;
      })
      .join("");

  stagedFilesList.querySelectorAll(".staged-remove-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.dataset.index);
      stagedConvertFiles.splice(idx, 1);
      renderStagedFiles();
    });
  });
}

function addFilesToStage(paths) {
  if (!paths || paths.length === 0) return;
  switchTab("convert");

  paths.forEach((p) => {
    if (!stagedConvertFiles.includes(p)) {
      stagedConvertFiles.push(p);
    }
  });
  renderStagedFiles();
}

const MAX_CONCURRENT_CONVERTS = 2;
let activeConvertCount = 0;
const pendingConvertRunners = [];

function updateConvertNavBadge() {
  if (!navBadgeConvert) return;
  const activeTotal = Array.from(convertQueueList.querySelectorAll(".queue-card")).filter(
      (c) => c.dataset.state === "running" || c.dataset.state === "queued"
  ).length;
  navBadgeConvert.textContent = String(activeTotal);
  navBadgeConvert.style.display = activeTotal > 0 ? "inline-flex" : "none";
}

function pumpConvertQueue() {
  while (activeConvertCount < MAX_CONCURRENT_CONVERTS && pendingConvertRunners.length > 0) {
    const next = pendingConvertRunners.shift();
    if (next && next.card.isConnected && next.card.dataset.state === "queued") {
      activeConvertCount++;
      next.startNow();
    }
  }
  updateConvertNavBadge();
}

function releaseConvertSlot(card) {
  if (card.dataset.hasConvertSlot === "1") {
    card.dataset.hasConvertSlot = "0";
    activeConvertCount = Math.max(0, activeConvertCount - 1);
    pumpConvertQueue();
  }
  updateConvertNavBadge();
}

function removeFromPendingConvertQueue(card) {
  const idx = pendingConvertRunners.findIndex((item) => item.card === card);
  if (idx !== -1) {
    pendingConvertRunners.splice(idx, 1);
  }
}

function ensureConvertEmptyState() {
  if (convertQueueList.children.length === 0) {
    convertQueueList.innerHTML = renderEmptyBoxHtml(ICON_EMPTY_CONVERT, t("empty_convert_queue"));
  }
  updateConvertNavBadge();
}

function createConvertCard(filePath, targetFormat, quality, insertAnchor = null) {
  const emptyBox = convertQueueList.querySelector(".empty-queue-box");
  if (emptyBox) emptyBox.remove();

  const fileName = filePath.split(/[\\/]/).pop();
  const card = document.createElement("div");
  card.className = "queue-card";

  card.innerHTML = `
    <div class="mini-thumb">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2" ry="2"/></svg>
    </div>
    <div class="queue-details">
      <div class="queue-title">${escapeHtml(fileName)} <span class="arrow-muted">→ ${escapeHtml(targetFormat)}</span></div>
      <div class="progress-track"><div class="progress-fill" style="width: 0%;"></div></div>
      <div class="queue-sub">${escapeHtml(t("queued_waiting"))}</div>
    </div>
    <button type="button" class="action-square-btn" title="${escapeHtml(t("cancel_title"))}">${ICON_CANCEL}</button>
  `;

  const actionBtn = card.querySelector(".action-square-btn");
  const fill = card.querySelector(".progress-fill");
  const sub = card.querySelector(".queue-sub");

  const startNow = () => {
    const taskId = `cv-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    card.id = `conv-${taskId}`;
    card.dataset.taskId = taskId;
    card.dataset.state = "running";
    card.dataset.hasConvertSlot = "1";
    card.dataset.outputPath = "";
    card.classList.remove("finished");

    fill.classList.remove("done");
    fill.style.background = "";
    fill.style.width = "2%";
    sub.classList.remove("done-text");
    sub.style.color = "";
    sub.textContent = t("starting_ffmpeg");

    actionBtn.classList.remove("done-btn", "retry-btn");
    actionBtn.title = t("cancel_title");
    actionBtn.innerHTML = ICON_CANCEL;

    invoke("start_conversion", {
      id: taskId,
      inputPath: filePath,
      targetFormat,
      quality,
    }).catch((err) => {
      releaseConvertSlot(card);
      setCardRetryState(card, String(err));
    });
  };

  const enqueueConvertJob = () => {
    card.dataset.state = "queued";
    card.classList.remove("finished");
    fill.classList.remove("done");
    fill.style.background = "";
    fill.style.width = "0%";
    sub.classList.remove("done-text");
    sub.style.color = "";
    sub.textContent = t("queued_waiting");
    actionBtn.classList.remove("done-btn", "retry-btn");
    actionBtn.title = t("cancel_title");
    actionBtn.innerHTML = ICON_CANCEL;

    pendingConvertRunners.push({ card, startNow });
    pumpConvertQueue();
  };

  actionBtn.addEventListener("click", () => {
    const state = card.dataset.state;
    if (state === "done" && card.dataset.outputPath) {
      invoke("reveal_file", { path: card.dataset.outputPath });
    } else if (state === "retry") {
      enqueueConvertJob();
    } else if (state === "queued") {
      removeFromPendingConvertQueue(card);
      setCardRetryState(card, t("cancelled"));
      updateConvertNavBadge();
    } else {
      invoke("cancel_task", { id: card.dataset.taskId });
    }
  });

  if (insertAnchor && insertAnchor.parentNode === convertQueueList) {
    convertQueueList.insertBefore(card, insertAnchor);
  } else {
    convertQueueList.prepend(card);
  }
  enqueueConvertJob();
}

btnStartConvert.addEventListener("click", () => {
  if (stagedConvertFiles.length === 0) return;

  const filesToConvert = [...stagedConvertFiles];
  stagedConvertFiles = [];
  renderStagedFiles();

  const targetFormat = selectedConvertFormat;
  const quality =
      targetFormat === "MP3" || targetFormat === "WAV"
          ? "Same quality"
          : convertQualitySelect.value;

  const emptyBox = convertQueueList.querySelector(".empty-queue-box");
  if (emptyBox) emptyBox.remove();
  const insertAnchor = convertQueueList.firstChild;

  filesToConvert.forEach((filePath) => {
    createConvertCard(filePath, targetFormat, quality, insertAnchor);
  });
});

listen("convert-progress", (event) => {
  const { id, status, percent, message, output_path } = event.payload;
  const card = document.getElementById(`conv-${id}`);
  if (!card) return;

  const fill = card.querySelector(".progress-fill");
  const sub = card.querySelector(".queue-sub");
  const actionBtn = card.querySelector(".action-square-btn");

  if (status === "done") {
    card.dataset.state = "done";
    card.dataset.outputPath = output_path;
    card.classList.add("finished");
    releaseConvertSlot(card);
    fill.style.width = "100%";
    fill.classList.add("done");
    sub.classList.add("done-text");
    sub.textContent = message.replace(/^Done/, t("done"));
    actionBtn.classList.remove("retry-btn");
    actionBtn.classList.add("done-btn");
    actionBtn.title = t("show_in_folder_title");
    actionBtn.innerHTML = ICON_DONE;
  } else if (status === "cancelled") {
    card.dataset.state = "retry";
    releaseConvertSlot(card);
    setCardRetryState(card, t("cancelled"));
  } else if (status === "error") {
    card.dataset.state = "retry";
    releaseConvertSlot(card);
    setCardRetryState(card, message);
  } else {
    fill.style.width = `${Math.min(100, Math.max(0, percent))}%`;
    sub.textContent = message;
  }
});

convertDropzone.addEventListener("click", async () => {
  const selected = await open({
    multiple: true,
    filters: [
      {
        name: "Media Files",
        extensions: ["mp4", "mkv", "mov", "avi", "webm", "flv", "wmv", "mp3", "wav", "flac", "m4a", "ogg", "aac"],
      },
    ],
  });

  if (selected) {
    const paths = Array.isArray(selected) ? selected : [selected];
    addFilesToStage(paths);
  }
});

let lastDropKey = "";
let lastDropTime = 0;

appWindow.onDragDropEvent((event) => {
  const type = event.payload.type;
  if (type === "over" || type === "enter") {
    convertDropzone.classList.add("drag-over");
  } else if (type === "leave" || type === "cancel") {
    convertDropzone.classList.remove("drag-over");
  } else if (type === "drop") {
    convertDropzone.classList.remove("drag-over");
    const paths = event.payload.paths || [];
    const key = paths.join("|");
    const now = Date.now();
    if (key === lastDropKey && now - lastDropTime < 400) return;
    lastDropKey = key;
    lastDropTime = now;

    addFilesToStage(paths);
  }
});

btnClearConvertFinished.addEventListener("click", () => {
  convertQueueList.querySelectorAll(".queue-card.finished").forEach((c) => c.remove());
  ensureConvertEmptyState();
});