const { getCurrentWindow } = window.__TAURI__.window;
const { invoke } = window.__TAURI__.core;
const { listen } = window.__TAURI__.event;
const { open } = window.__TAURI__.dialog;
const appWindow = getCurrentWindow();

const ICON_CANCEL = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`;
const ICON_DONE = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>`;
const ICON_RETRY = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>`;
const ICON_FOLDER = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>`;
const ICON_PLAY = `<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>`;
const ICON_PAUSE = `<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>`;
const ICON_EDIT = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>`;
const ICON_SCISSORS = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><line x1="20" y1="4" x2="8.12" y2="15.88"/><line x1="14.47" y1="14.48" x2="20" y2="20"/><line x1="8.12" y1="8.12" x2="12" y2="12"/></svg>`;
const ICON_TRASH = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>`;
const ICON_VIDEO_PLACEHOLDER = `<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2.5"/><polygon points="10 9 15 12 10 15 10 9" fill="currentColor"/></svg>`;
const ICON_AUDIO_PLACEHOLDER = `<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>`;
const ICON_ARROW_UP = `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="18 15 12 9 6 15"/></svg>`;
const ICON_ARROW_DOWN = `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>`;
const ICON_GRIP = `<svg width="12" height="16" viewBox="0 0 12 16" fill="currentColor"><circle cx="3.5" cy="3" r="1.2"/><circle cx="8.5" cy="3" r="1.2"/><circle cx="3.5" cy="8" r="1.2"/><circle cx="8.5" cy="8" r="1.2"/><circle cx="3.5" cy="13" r="1.2"/><circle cx="8.5" cy="13" r="1.2"/></svg>`;

const TRANSLATIONS = {
  en: {
    nav_group_studio: "Studio",
    nav_group_media: "Media",
    engines_ready_short: "Engines Ready",
    engines_attention_short: "Check Engines",
    nav_download: "Download",
    nav_convert: "Convert",
    nav_library: "Library",
    nav_history: "History",
    library_heading: "Library",
    library_sub: "Browse, play, rename, or delete files in your download folder.",
    btn_open_folder: "Open Folder",
    btn_refresh: "Refresh",
    library_search_placeholder: "Search files...",
    empty_library: "No media files found in your download folder.",
    rename_title: "Rename",
    delete_title: "Delete",
    rename_modal_title: "Rename File",
    rename_modal_desc: "Enter a new name for this file.",
    btn_save: "Save",
    delete_modal_title: "Delete File",
    delete_modal_desc: "Are you sure you want to permanently delete \"{name}\"?",
    btn_delete: "Delete",
    nav_settings: "Settings",
    sidebar_collapse: "Collapse",
    sidebar_expand: "Expand",
    fetch: "Fetch",
    fetching: "Fetching...",
    preview_placeholder_title: "Ready for media link",
    preview_placeholder_meta: "Paste a URL above or pre-configure your output format below",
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
    pause_title: "Pause",
    resume_title: "Resume",
    paused: "Paused",
    download_heading: "Download",
    download_sub: "Paste a video or playlist link to download in high quality.",
    paste_url_title: "Paste from clipboard",
    chip_sponsorblock_on: "SponsorBlock: On",
    chip_sponsorblock_off: "SponsorBlock: Off",
    btn_batch_import: "Batch URLs",
    batch_import_title: "Import multiple links",
    batch_modal_title: "Batch URL Import",
    batch_modal_desc: "Paste one video link per line or load a .txt file to add them all to the queue.",
    btn_load_txt: "Load .txt file",
    btn_add_to_queue: "Add to Queue",
    subtitle_none: "No subtitles",
    quality_discord_25mb: "Discord / WhatsApp (< 25 MB)",
    sb_mode_label: "Action",
    sb_mode_remove: "Cut & remove segments",
    sb_mode_mark: "Mark as chapters only",
    sb_categories_label: "Categories",
    sb_cat_sponsor: "Sponsor",
    sb_cat_selfpromo: "Self-promo",
    sb_cat_intro: "Intro",
    sb_cat_outro: "Outro",
    sb_cat_interaction: "Interaction",
    sb_cat_filler: "Filler",
    settings_cookies_label: "Browser Cookies",
    settings_cookies_desc: "Use Firefox or a cookies.txt file for age-restricted or member-only videos.",
    cookies_none: "Off",
    cookies_file: "cookies.txt file",
    cookies_no_file: "No file selected",
    btn_choose_file: "Choose File",
    clear_preview_title: "Clear preview",
    bitrate_best: "Best (320k)",
    settings_codec_label: "Preferred Video Codec",
    settings_codec_desc: "Choose H.264 for maximum compatibility or AV1 for smaller files.",
    codec_auto: "Auto (Best)",
    codec_h264: "H.264 (Compatible)",
    codec_av1: "AV1 (Smallest)",
    settings_fragments_label: "Parallel Fragments (Speed Boost)",
    settings_fragments_desc: "Download video chunks simultaneously for faster speeds.",
    fragments_off: "1 (Off)",
    settings_proxy_label: "Proxy Server",
    settings_proxy_desc: "Optional HTTP or SOCKS5 proxy for region-locked or restricted videos.",
    player_open_external: "External Player",
    player_open_external_title: "Open in system default player",
    player_format_error: "This format or codec cannot be played inside the app.",
    player_speed: "Speed",
    rename_before_download_title: "Click to rename before downloading",
    nav_editor: "Editor",
    editor_heading: "Video Editor",
    editor_sub: "Trim, crop, rotate, adjust speed or audio, and export quickly.",
    editor_change_video: "Change Video",
    editor_reset: "Reset",
    editor_close: "Close",
    editor_drop_title: "Open a video to edit",
    editor_drop_sub: 'Drop a video here, <span class="accent-link">browse your computer</span>, or click Edit on any Library video',
    editor_set_in: "Set In [",
    editor_set_out: "Set Out ]",
    editor_transform_label: "CROP & TRANSFORM",
    editor_aspect_label: "Aspect Ratio",
    editor_aspect_orig: "Original",
    editor_rotate_label: "Rotate & Flip",
    editor_flip_h: "Flip H",
    editor_flip_v: "Flip V",
    editor_speed_audio_label: "SPEED & AUDIO",
    editor_volume_label: "Volume",
    editor_mute: "Mute",
    editor_fast_copy: "Fast lossless cut",
    editor_btn_export: "Export Video",
    editor_edit_title: "Edit in Studio",
    editor_overlay_label: "IMAGE / GIF OVERLAY",
    editor_no_overlay: "No image or GIF selected",
    editor_pick_overlay: "Add Image / GIF",
    editor_position_label: "Position",
    editor_size_label: "Size & Opacity",
    editor_time_window_label: "Show between",
    editor_subtitle_label: "SUBTITLES (.SRT / .VTT)",
    editor_no_subtitle: "No subtitle file selected",
    editor_pick_sub: "Add Subtitle",
    editor_sub_soft: "Soft embed",
    editor_sub_burn: "Burn into video",
    editor_snapshot: "Snapshot",
    editor_snapshot_title: "Save current frame as PNG",
    editor_snapshot_saved: "Frame saved!",
    etab_cut: "Cut",
    etab_look: "Look",
    etab_layers: "Layers",
    etab_audio: "Audio",
    etab_clips: "Clips",
    editor_fade_label: "Fade In / Out",
    editor_fade_in_0: "Fade In: Off",
    editor_fade_out_0: "Fade Out: Off",
    editor_reverse_label: "Reverse video & audio",
    editor_off: "Off",
    editor_on: "On",
    editor_preset_label: "Color Filter",
    editor_preset_none: "Normal",
    editor_preset_bw: "B&W",
    editor_preset_vivid: "Vivid",
    editor_preset_warm: "Warm",
    editor_brightness: "Brightness",
    editor_contrast: "Contrast",
    editor_saturation: "Saturation",
    editor_blur: "Blur",
    editor_stabilize: "Stabilize shaky video",
    editor_text_label: "Text Overlay",
    editor_text_placeholder: "Type title or watermark...",
    editor_pos_top: "Top",
    editor_pos_center: "Center",
    editor_pos_bottom: "Bottom",
    editor_text_size: "Size",
    editor_normalize: "Normalize loudness",
    editor_music_label: "Background Music / Audio",
    editor_pick_music: "Add Audio",
    editor_no_music: "No audio track selected",
    editor_music_mix: "Mix",
    editor_music_replace: "Replace",
    editor_music_vol: "Music Volume",
    editor_merge_label: "Append Extra Clips",
    editor_add_clip: "+ Add Clip",
    editor_merge_desc: "Extra videos will be appended right after the current video on export.",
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
    settings_clipboard_monitor_label: "Clipboard link detection",
    settings_clipboard_monitor_desc: "Fill the URL field when a video link is copied.",
    settings_sponsorblock_label: "Skip sponsors (SponsorBlock)",
    settings_sponsorblock_desc: "Automatically cut sponsor segments, intros, and outros from YouTube videos.",
    settings_embed_metadata_label: "Embed cover art & metadata",
    settings_embed_metadata_desc: "Save thumbnail cover art, artist, and title tags inside downloaded audio and video files.",
    settings_filename_tpl_label: "Filename Template",
    settings_filename_tpl_desc: "Choose how downloaded files are named.",
    tpl_title: "Title only",
    tpl_channel_title: "Channel - Title",
    tpl_date_title: "Date - Title",
    play_file_title: "Open / Play",
    settings_concurrent_label: "Concurrent Downloads",
    settings_concurrent_desc: "Maximum number of simultaneous video or playlist downloads.",
    settings_rate_limit_label: "Download Speed Limit",
    settings_rate_limit_desc: "Cap bandwidth per download so your connection stays responsive.",
    rate_limit_unlimited: "Unlimited",
    speed_limit_short: "Limit",
    settings_dl_label: "Download Folder",
    btn_open: "Open",
    btn_change_folder: "Change Folder",
    settings_conv_loc_label: "Converted Files Location",
    settings_conv_loc_desc: "Choose where converted video and audio files are saved.",
    conv_loc_same: "Same folder as original",
    conv_loc_downloads: "Save to Download folder",
    settings_engines_label: "Media Engines (yt-dlp, FFmpeg & Deno)",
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
    nav_group_studio: "Stüdyo",
    nav_group_media: "Medya",
    engines_ready_short: "Motorlar Hazır",
    engines_attention_short: "Motor Kurulumu",
    nav_download: "İndir",
    nav_convert: "Dönüştür",
    nav_library: "Kütüphane",
    nav_history: "Geçmiş",
    library_heading: "Kütüphane",
    library_sub: "İndirme klasörünüzdeki dosyaları görüntüleyin, oynatın, yeniden adlandırın veya silin.",
    btn_open_folder: "Klasörü Aç",
    btn_refresh: "Yenile",
    library_search_placeholder: "Dosya ara...",
    empty_library: "İndirme klasörünüzde medya dosyası bulunamadı.",
    rename_title: "Yeniden adlandır",
    delete_title: "Sil",
    rename_modal_title: "Dosyayı Yeniden Adlandır",
    rename_modal_desc: "Bu dosya için yeni bir ad girin.",
    btn_save: "Kaydet",
    delete_modal_title: "Dosyayı Sil",
    delete_modal_desc: "\"{name}\" dosyasını kalıcı olarak silmek istediğinize emin misiniz?",
    btn_delete: "Sil",
    nav_settings: "Ayarlar",
    sidebar_collapse: "Daralt",
    sidebar_expand: "Genişlet",
    fetch: "Getir",
    fetching: "Getiriliyor...",
    preview_placeholder_title: "Medya bağlantısı bekleniyor",
    preview_placeholder_meta: "Yukarıya bir bağlantı yapıştırın veya çıktı formatını aşağıdan seçin",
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
    pause_title: "Duraklat",
    resume_title: "Devam ettir",
    paused: "Duraklatıldı",
    download_heading: "İndir",
    download_sub: "Yüksek kalitede indirmek için bir video veya oynatma listesi bağlantısı yapıştırın.",
    paste_url_title: "Panodan yapıştır",
    chip_sponsorblock_on: "SponsorBlock: Açık",
    chip_sponsorblock_off: "SponsorBlock: Kapalı",
    btn_batch_import: "Toplu Link",
    batch_import_title: "Birden fazla link ekle",
    batch_modal_title: "Toplu Link Ekleme",
    batch_modal_desc: "Her satıra bir video bağlantısı yapıştırın veya .txt dosyası yükleyip hepsini kuyruğa ekleyin.",
    btn_load_txt: ".txt dosyası yükle",
    btn_add_to_queue: "Kuyruğa Ekle",
    subtitle_none: "Altyazı yok",
    quality_discord_25mb: "Discord / WhatsApp (< 25 MB)",
    sb_mode_label: "İşlem",
    sb_mode_remove: "Bölümleri kes ve çıkar",
    sb_mode_mark: "Sadece bölüm (chapter) işaretle",
    sb_categories_label: "Kategoriler",
    sb_cat_sponsor: "Sponsor",
    sb_cat_selfpromo: "Kendi reklamı",
    sb_cat_intro: "Giriş (Intro)",
    sb_cat_outro: "Çıkış (Outro)",
    sb_cat_interaction: "Abone / Beğeni",
    sb_cat_filler: "Dolgu",
    settings_cookies_label: "Tarayıcı Çerezleri",
    settings_cookies_desc: "Yaş kısıtlı veya üyelere özel videolar için Firefox ya da cookies.txt dosyası kullanın.",
    cookies_none: "Kapalı",
    cookies_file: "cookies.txt dosyası",
    cookies_no_file: "Dosya seçilmedi",
    btn_choose_file: "Dosya Seç",
    clear_preview_title: "Önizlemeyi kapat",
    bitrate_best: "En İyi (320k)",
    settings_codec_label: "Tercih Edilen Video Codec",
    settings_codec_desc: "Maksimum uyumluluk için H.264 veya daha küçük boyut için AV1 seçin.",
    codec_auto: "Otomatik (En iyi)",
    codec_h264: "H.264 (En uyumlu)",
    codec_av1: "AV1 (En küçük)",
    settings_fragments_label: "Paralel Parça İndirme (Hızlandırma)",
    settings_fragments_desc: "Daha yüksek indirme hızı için video parçalarını aynı anda indirir.",
    fragments_off: "1 (Kapalı)",
    settings_proxy_label: "Proxy Sunucusu",
    settings_proxy_desc: "Bölge kısıtlı veya engelli videolar için isteğe bağlı HTTP / SOCKS5 proxy.",
    player_open_external: "Harici Oynatıcı",
    player_open_external_title: "Sistem varsayılan oynatıcısında aç",
    player_format_error: "Bu format veya codec uygulama içinde oynatılamıyor.",
    player_speed: "Hız",
    rename_before_download_title: "İndirmeden önce adını değiştirmek için tıklayın",
    nav_editor: "Editör",
    editor_heading: "Video Editörü",
    editor_sub: "Videoları hızla kırpın, kadrajlayın, döndürün, hız/ses ayarlayıp dışa aktarın.",
    editor_change_video: "Video Değiştir",
    editor_reset: "Sıfırla",
    editor_close: "Kapat",
    editor_drop_title: "Düzenlemek için video açın",
    editor_drop_sub: 'Videoyu buraya bırakın, <span class="accent-link">bilgisayarınıza göz atın</span> veya Kütüphaneden Düzenle\'ye basın',
    editor_set_in: "Başlangıç [",
    editor_set_out: "Bitiş ]",
    editor_transform_label: "KADRAJ & DÖNÜŞTÜRME",
    editor_aspect_label: "En-Boy Oranı",
    editor_aspect_orig: "Orijinal",
    editor_rotate_label: "Döndür & Aynala",
    editor_flip_h: "Yatay",
    editor_flip_v: "Dikey",
    editor_speed_audio_label: "HIZ & SES",
    editor_volume_label: "Ses Seviyesi",
    editor_mute: "Sessiz",
    editor_fast_copy: "Hızlı kayıpsız kesim",
    editor_btn_export: "Dışa Aktar",
    editor_edit_title: "Editörde düzenle",
    editor_overlay_label: "RESİM / GIF KATMANI",
    editor_no_overlay: "Resim veya GIF seçilmedi",
    editor_pick_overlay: "Resim / GIF Ekle",
    editor_position_label: "Konum",
    editor_size_label: "Boyut & Opaklık",
    editor_time_window_label: "Görünme aralığı",
    editor_subtitle_label: "ALTYAZI (.SRT / .VTT)",
    editor_no_subtitle: "Altyazı dosyası seçilmedi",
    editor_pick_sub: "Altyazı Ekle",
    editor_sub_soft: "Göm (Aç/Kapa)",
    editor_sub_burn: "Videoya Yak",
    editor_snapshot: "Kare Al",
    editor_snapshot_title: "Mevcut kareyi PNG olarak kaydet",
    editor_snapshot_saved: "Kare kaydedildi!",
    etab_cut: "Kes",
    etab_look: "Renk",
    etab_layers: "Katman",
    etab_audio: "Ses",
    etab_clips: "Klipler",
    editor_fade_label: "Giriş / Çıkış Karartma",
    editor_fade_in_0: "Giriş: Kapalı",
    editor_fade_out_0: "Çıkış: Kapalı",
    editor_reverse_label: "Tersine çevir (Reverse)",
    editor_off: "Kapalı",
    editor_on: "Açık",
    editor_preset_label: "Renk Filtresi",
    editor_preset_none: "Normal",
    editor_preset_bw: "Siyah-Beyaz",
    editor_preset_vivid: "Canlı",
    editor_preset_warm: "Sıcak",
    editor_brightness: "Parlaklık",
    editor_contrast: "Kontrast",
    editor_saturation: "Doygunluk",
    editor_blur: "Bulanıklık",
    editor_stabilize: "Titreme sabitleme",
    editor_text_label: "Metin / Başlık",
    editor_text_placeholder: "Başlık veya filigran yazın...",
    editor_pos_top: "Üst",
    editor_pos_center: "Orta",
    editor_pos_bottom: "Alt",
    editor_text_size: "Boyut",
    editor_normalize: "Ses normalleştirme",
    editor_music_label: "Arka Plan Müziği / Ses",
    editor_pick_music: "Ses Ekle",
    editor_no_music: "Ses dosyası seçilmedi",
    editor_music_mix: "Miksle",
    editor_music_replace: "Değiştir",
    editor_music_vol: "Müzik Sesi",
    editor_merge_label: "Video Birleştirme",
    editor_add_clip: "+ Klip Ekle",
    editor_merge_desc: "Eklenen videolar dışa aktarımda mevcut videonun arkasına birleştirilir.",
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
    settings_clipboard_monitor_label: "Pano bağlantı algılama",
    settings_clipboard_monitor_desc: "Video bağlantısı kopyalandığında URL alanını doldurun.",
    settings_sponsorblock_label: "Sponsorları atla (SponsorBlock)",
    settings_sponsorblock_desc: "YouTube videolarındaki sponsorlu bölümleri, giriş ve çıkışları otomatik kesip atar.",
    settings_embed_metadata_label: "Kapak resmi ve metadata göm",
    settings_embed_metadata_desc: "İndirilen ses ve video dosyalarına kapak görseli, sanatçı ve başlık etiketlerini ekler.",
    settings_filename_tpl_label: "Dosya Adı Şablonu",
    settings_filename_tpl_desc: "İndirilen dosyaların nasıl adlandırılacağını seçin.",
    tpl_title: "Sadece başlık",
    tpl_channel_title: "Kanal - Başlık",
    tpl_date_title: "Tarih - Başlık",
    play_file_title: "Aç / Oynat",
    settings_concurrent_label: "Eşzamanlı İndirme Sayısı",
    settings_concurrent_desc: "Aynı anda indirilecek maksimum video veya oynatma listesi öğesi.",
    settings_rate_limit_label: "İndirme Hız Limiti",
    settings_rate_limit_desc: "İnternet bağlantınızın yavaşlamaması için indirme başına hız sınırı koyun.",
    rate_limit_unlimited: "Sınırsız",
    speed_limit_short: "Hız sınırı",
    settings_dl_label: "İndirme Klasörü",
    btn_open: "Aç",
    btn_change_folder: "Klasör Değiştir",
    settings_conv_loc_label: "Dönüştürülen Dosyaların Konumu",
    settings_conv_loc_desc: "Dönüştürülen video ve ses dosyalarının kaydedileceği yeri seçin.",
    conv_loc_same: "Orijinal dosyayla aynı klasör",
    conv_loc_downloads: "İndirme klasörüne kaydet",
    settings_engines_label: "Medya Motorları (yt-dlp, FFmpeg & Deno)",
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
    nav_group_studio: "Estudio",
    nav_group_media: "Medios",
    engines_ready_short: "Motores listos",
    engines_attention_short: "Revisar motores",
    nav_download: "Descargar",
    nav_convert: "Convertir",
    nav_library: "Biblioteca",
    nav_history: "Historial",
    library_heading: "Biblioteca",
    library_sub: "Explora, reproduce, renombra o elimina archivos de tu carpeta de descargas.",
    btn_open_folder: "Abrir carpeta",
    btn_refresh: "Actualizar",
    library_search_placeholder: "Buscar archivos...",
    empty_library: "No se encontraron archivos multimedia en tu carpeta de descargas.",
    rename_title: "Renombrar",
    delete_title: "Eliminar",
    rename_modal_title: "Renombrar archivo",
    rename_modal_desc: "Introduce un nuevo nombre para este archivo.",
    btn_save: "Guardar",
    delete_modal_title: "Eliminar archivo",
    delete_modal_desc: "¿Seguro que deseas eliminar permanentemente \"{name}\"?",
    btn_delete: "Eliminar",
    nav_settings: "Ajustes",
    sidebar_collapse: "Contraer",
    sidebar_expand: "Expandir",
    fetch: "Obtener",
    fetching: "Obteniendo...",
    preview_placeholder_title: "Listo para enlace multimedia",
    preview_placeholder_meta: "Pega un enlace arriba o preconfigura el formato de salida",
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
    pause_title: "Pausar",
    resume_title: "Reanudar",
    paused: "Pausado",
    download_heading: "Descargar",
    download_sub: "Pega un enlace de video o lista para descargar en alta calidad.",
    paste_url_title: "Pegar del portapapeles",
    chip_sponsorblock_on: "SponsorBlock: Activo",
    chip_sponsorblock_off: "SponsorBlock: Inactivo",
    btn_batch_import: "Lote de URLs",
    batch_import_title: "Importar varios enlaces",
    batch_modal_title: "Importación por lote",
    batch_modal_desc: "Pega un enlace por línea o carga un archivo .txt para añadirlos a la cola.",
    btn_load_txt: "Cargar .txt",
    btn_add_to_queue: "Añadir a la cola",
    subtitle_none: "Sin subtítulos",
    quality_discord_25mb: "Discord / WhatsApp (< 25 MB)",
    sb_mode_label: "Acción",
    sb_mode_remove: "Recortar y eliminar",
    sb_mode_mark: "Solo marcar capítulos",
    sb_categories_label: "Categorías",
    sb_cat_sponsor: "Patrocinio",
    sb_cat_selfpromo: "Autopromo",
    sb_cat_intro: "Intro",
    sb_cat_outro: "Outro",
    sb_cat_interaction: "Interacción",
    sb_cat_filler: "Relleno",
    settings_cookies_label: "Cookies del navegador",
    settings_cookies_desc: "Usa Firefox o un archivo cookies.txt para videos con restricción de edad.",
    cookies_none: "Desactivado",
    cookies_file: "Archivo cookies.txt",
    cookies_no_file: "Ningún archivo",
    btn_choose_file: "Elegir archivo",
    clear_preview_title: "Cerrar vista previa",
    bitrate_best: "Mejor (320k)",
    settings_codec_label: "Códec de video preferido",
    settings_codec_desc: "Elige H.264 para máxima compatibilidad o AV1 para archivos más pequeños.",
    codec_auto: "Automático (Mejor)",
    codec_h264: "H.264 (Compatible)",
    codec_av1: "AV1 (Más pequeño)",
    settings_fragments_label: "Fragmentos paralelos (Velocidad)",
    settings_fragments_desc: "Descarga fragmentos de video simultáneamente para mayor velocidad.",
    fragments_off: "1 (Desactivado)",
    settings_proxy_label: "Servidor proxy",
    settings_proxy_desc: "Proxy HTTP o SOCKS5 opcional para videos con restricción regional.",
    player_open_external: "Reproductor externo",
    player_open_external_title: "Abrir en reproductor del sistema",
    player_format_error: "Este formato o códec no se puede reproducir dentro de la app.",
    player_speed: "Velocidad",
    rename_before_download_title: "Haz clic para renombrar antes de descargar",
    nav_editor: "Editor",
    editor_heading: "Editor de video",
    editor_sub: "Recorta, ajusta proporción, rota, cambia velocidad o audio y exporta rápido.",
    editor_change_video: "Cambiar video",
    editor_reset: "Restablecer",
    editor_close: "Cerrar",
    editor_drop_title: "Abre un video para editar",
    editor_drop_sub: 'Arrastra un video aquí, <span class="accent-link">explora tu equipo</span> o pulsa Editar en Biblioteca',
    editor_set_in: "Inicio [",
    editor_set_out: "Fin ]",
    editor_transform_label: "RECORTE Y TRANSFORMACIÓN",
    editor_aspect_label: "Proporción",
    editor_aspect_orig: "Original",
    editor_rotate_label: "Rotar y voltear",
    editor_flip_h: "Voltear H",
    editor_flip_v: "Voltear V",
    editor_speed_audio_label: "VELOCIDAD Y AUDIO",
    editor_volume_label: "Volumen",
    editor_mute: "Silenciar",
    editor_fast_copy: "Corte rápido sin pérdida",
    editor_btn_export: "Exportar video",
    editor_edit_title: "Editar video",
    editor_overlay_label: "IMAGEN / GIF SUPERPUESTO",
    editor_no_overlay: "Sin imagen o GIF",
    editor_pick_overlay: "Añadir Imagen / GIF",
    editor_position_label: "Posición",
    editor_size_label: "Tamaño y opacidad",
    editor_time_window_label: "Mostrar entre",
    editor_subtitle_label: "SUBTÍTULOS (.SRT / .VTT)",
    editor_no_subtitle: "Sin archivo de subtítulos",
    editor_pick_sub: "Añadir subtítulo",
    editor_sub_soft: "Incrustar suave",
    editor_sub_burn: "Quemar en video",
    editor_snapshot: "Captura",
    editor_snapshot_title: "Guardar fotograma actual como PNG",
    editor_snapshot_saved: "¡Captura guardada!",
    etab_cut: "Corte",
    etab_look: "Color",
    etab_layers: "Capas",
    etab_audio: "Audio",
    etab_clips: "Clips",
    editor_fade_label: "Fundido",
    editor_fade_in_0: "Entrada: No",
    editor_fade_out_0: "Salida: No",
    editor_reverse_label: "Invertir video y audio",
    editor_off: "No",
    editor_on: "Sí",
    editor_preset_label: "Filtro de color",
    editor_preset_none: "Normal",
    editor_preset_bw: "B/N",
    editor_preset_vivid: "Vivo",
    editor_preset_warm: "Cálido",
    editor_brightness: "Brillo",
    editor_contrast: "Contraste",
    editor_saturation: "Saturación",
    editor_blur: "Desenfoque",
    editor_stabilize: "Estabilizar video",
    editor_text_label: "Texto superpuesto",
    editor_text_placeholder: "Escribe título o marca...",
    editor_pos_top: "Arriba",
    editor_pos_center: "Centro",
    editor_pos_bottom: "Abajo",
    editor_text_size: "Tamaño",
    editor_normalize: "Normalizar volumen",
    editor_music_label: "Música de fondo / Audio",
    editor_pick_music: "Añadir audio",
    editor_no_music: "Sin pista de audio",
    editor_music_mix: "Mezclar",
    editor_music_replace: "Reemplazar",
    editor_music_vol: "Volumen música",
    editor_merge_label: "Unir clips extra",
    editor_add_clip: "+ Añadir clip",
    editor_merge_desc: "Los videos extra se añadirán después del video actual al exportar.",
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
    settings_clipboard_monitor_label: "Detección de enlaces del portapapeles",
    settings_clipboard_monitor_desc: "Rellena el campo URL al copiar un enlace de video.",
    settings_sponsorblock_label: "Omitir patrocinios (SponsorBlock)",
    settings_sponsorblock_desc: "Recorta automáticamente segmentos patrocinados, intros y outros de YouTube.",
    settings_embed_metadata_label: "Incrustar portada y metadatos",
    settings_embed_metadata_desc: "Guarda la miniatura, artista y título dentro de los archivos descargados.",
    settings_filename_tpl_label: "Plantilla de nombre",
    settings_filename_tpl_desc: "Elige cómo se nombran los archivos descargados.",
    tpl_title: "Solo título",
    tpl_channel_title: "Canal - Título",
    tpl_date_title: "Fecha - Título",
    play_file_title: "Abrir / Reproducir",
    settings_concurrent_label: "Descargas simultáneas",
    settings_concurrent_desc: "Número máximo de descargas al mismo tiempo.",
    settings_rate_limit_label: "Límite de velocidad",
    settings_rate_limit_desc: "Limita el ancho de banda por descarga.",
    rate_limit_unlimited: "Ilimitado",
    speed_limit_short: "Límite",
    settings_dl_label: "Carpeta de descargas",
    btn_open: "Abrir",
    btn_change_folder: "Cambiar carpeta",
    settings_conv_loc_label: "Ubicación de archivos convertidos",
    settings_conv_loc_desc: "Elige dónde se guardan los archivos convertidos.",
    conv_loc_same: "Misma carpeta que el original",
    conv_loc_downloads: "Guardar en carpeta de descargas",
    settings_engines_label: "Motores multimedia (yt-dlp, FFmpeg y Deno)",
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
    nav_group_studio: "Studio",
    nav_group_media: "Medien",
    engines_ready_short: "Engines bereit",
    engines_attention_short: "Engines prüfen",
    nav_download: "Herunterladen",
    nav_convert: "Konvertieren",
    nav_library: "Bibliothek",
    nav_history: "Verlauf",
    library_heading: "Bibliothek",
    library_sub: "Dateien im Download-Ordner durchsuchen, abspielen, umbenennen oder löschen.",
    btn_open_folder: "Ordner öffnen",
    btn_refresh: "Aktualisieren",
    library_search_placeholder: "Dateien suchen...",
    empty_library: "Keine Mediendateien im Download-Ordner gefunden.",
    rename_title: "Umbenennen",
    delete_title: "Löschen",
    rename_modal_title: "Datei umbenennen",
    rename_modal_desc: "Gib einen neuen Namen für diese Datei ein.",
    btn_save: "Speichern",
    delete_modal_title: "Datei löschen",
    delete_modal_desc: "Möchtest du \"{name}\" wirklich dauerhaft löschen?",
    btn_delete: "Löschen",
    nav_settings: "Einstellungen",
    sidebar_collapse: "Einklappen",
    sidebar_expand: "Ausklappen",
    fetch: "Abrufen",
    fetching: "Wird abgerufen...",
    preview_placeholder_title: "Bereit für Medienlink",
    preview_placeholder_meta: "Link oben einfügen oder Ausgabeformat unten vorwählen",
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
    pause_title: "Pausieren",
    resume_title: "Fortsetzen",
    paused: "Pausiert",
    download_heading: "Herunterladen",
    download_sub: "Füge einen Video- oder Playlist-Link ein, um in hoher Qualität herunterzuladen.",
    paste_url_title: "Aus Zwischenablage einfügen",
    chip_sponsorblock_on: "SponsorBlock: Ein",
    chip_sponsorblock_off: "SponsorBlock: Aus",
    btn_batch_import: "Batch-URLs",
    batch_import_title: "Mehrere Links importieren",
    batch_modal_title: "Batch-URL-Import",
    batch_modal_desc: "Füge pro Zeile einen Link ein oder lade eine .txt-Datei für die Warteschlange.",
    btn_load_txt: ".txt laden",
    btn_add_to_queue: "Zur Warteschlange",
    subtitle_none: "Keine Untertitel",
    quality_discord_25mb: "Discord / WhatsApp (< 25 MB)",
    sb_mode_label: "Aktion",
    sb_mode_remove: "Segmente entfernen",
    sb_mode_mark: "Nur als Kapitel markieren",
    sb_categories_label: "Kategorien",
    sb_cat_sponsor: "Sponsor",
    sb_cat_selfpromo: "Eigenwerbung",
    sb_cat_intro: "Intro",
    sb_cat_outro: "Outro",
    sb_cat_interaction: "Interaktion",
    sb_cat_filler: "Füller",
    settings_cookies_label: "Browser-Cookies",
    settings_cookies_desc: "Nutze Firefox oder eine cookies.txt-Datei für altersbeschränkte Videos.",
    cookies_none: "Aus",
    cookies_file: "cookies.txt-Datei",
    cookies_no_file: "Keine Datei gewählt",
    btn_choose_file: "Datei wählen",
    clear_preview_title: "Vorschau schließen",
    bitrate_best: "Beste (320k)",
    settings_codec_label: "Bevorzugter Video-Codec",
    settings_codec_desc: "Wähle H.264 für maximale Kompatibilität oder AV1 für kleinere Dateien.",
    codec_auto: "Auto (Beste)",
    codec_h264: "H.264 (Kompatibel)",
    codec_av1: "AV1 (Kleinste)",
    settings_fragments_label: "Parallele Fragmente (Tempo)",
    settings_fragments_desc: "Lädt Video-Teile gleichzeitig für höhere Geschwindigkeit.",
    fragments_off: "1 (Aus)",
    settings_proxy_label: "Proxy-Server",
    settings_proxy_desc: "Optionaler HTTP- oder SOCKS5-Proxy für regional gesperrte Videos.",
    player_open_external: "Externer Player",
    player_open_external_title: "Im Standard-Player öffnen",
    player_format_error: "Dieses Format oder dieser Codec kann nicht intern abgespielt werden.",
    player_speed: "Tempo",
    rename_before_download_title: "Zum Umbenennen vor dem Download klicken",
    nav_editor: "Editor",
    editor_heading: "Video-Editor",
    editor_sub: "Schneiden, zuschneiden, drehen, Tempo oder Ton anpassen und schnell exportieren.",
    editor_change_video: "Video wechseln",
    editor_reset: "Zurücksetzen",
    editor_close: "Schließen",
    editor_drop_title: "Video zum Bearbeiten öffnen",
    editor_drop_sub: 'Video hier ablegen, <span class="accent-link">Computer durchsuchen</span> oder in der Bibliothek Bearbeiten wählen',
    editor_set_in: "Start [",
    editor_set_out: "Ende ]",
    editor_transform_label: "ZUSCHNITT & TRANSFORMATION",
    editor_aspect_label: "Seitenverhältnis",
    editor_aspect_orig: "Original",
    editor_rotate_label: "Drehen & Spiegeln",
    editor_flip_h: "Horizontal",
    editor_flip_v: "Vertikal",
    editor_speed_audio_label: "TEMPO & AUDIO",
    editor_volume_label: "Lautstärke",
    editor_mute: "Stumm",
    editor_fast_copy: "Schneller verlustfreier Schnitt",
    editor_btn_export: "Video exportieren",
    editor_edit_title: "Im Editor bearbeiten",
    editor_overlay_label: "BILD / GIF OVERLAY",
    editor_no_overlay: "Kein Bild oder GIF gewählt",
    editor_pick_overlay: "Bild / GIF hinzufügen",
    editor_position_label: "Position",
    editor_size_label: "Größe & Deckkraft",
    editor_time_window_label: "Anzeigen von–bis",
    editor_subtitle_label: "UNTERTITEL (.SRT / .VTT)",
    editor_no_subtitle: "Keine Untertiteldatei gewählt",
    editor_pick_sub: "Untertitel wählen",
    editor_sub_soft: "Einbetten",
    editor_sub_burn: "Einbrennen",
    editor_snapshot: "Snapshot",
    editor_snapshot_title: "Aktuelles Bild als PNG speichern",
    editor_snapshot_saved: "Bild gespeichert!",
    etab_cut: "Schnitt",
    etab_look: "Look",
    etab_layers: "Ebenen",
    etab_audio: "Audio",
    etab_clips: "Clips",
    editor_fade_label: "Ein-/Ausblenden",
    editor_fade_in_0: "Einblenden: Aus",
    editor_fade_out_0: "Ausblenden: Aus",
    editor_reverse_label: "Rückwärts abspielen",
    editor_off: "Aus",
    editor_on: "Ein",
    editor_preset_label: "Farbfilter",
    editor_preset_none: "Normal",
    editor_preset_bw: "S/W",
    editor_preset_vivid: "Lebendig",
    editor_preset_warm: "Warm",
    editor_brightness: "Helligkeit",
    editor_contrast: "Kontrast",
    editor_saturation: "Sättigung",
    editor_blur: "Weichzeichnen",
    editor_stabilize: "Video stabilisieren",
    editor_text_label: "Text-Overlay",
    editor_text_placeholder: "Titel oder Wasserzeichen...",
    editor_pos_top: "Oben",
    editor_pos_center: "Mitte",
    editor_pos_bottom: "Unten",
    editor_text_size: "Größe",
    editor_normalize: "Lautstärke normalisieren",
    editor_music_label: "Hintergrundmusik / Audio",
    editor_pick_music: "Audio wählen",
    editor_no_music: "Keine Audiospur gewählt",
    editor_music_mix: "Mischen",
    editor_music_replace: "Ersetzen",
    editor_music_vol: "Musiklautstärke",
    editor_merge_label: "Weitere Clips anhängen",
    editor_add_clip: "+ Clip hinzufügen",
    editor_merge_desc: "Zusätzliche Videos werden beim Export direkt angehängt.",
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
    settings_clipboard_monitor_label: "Link-Erkennung in der Zwischenablage",
    settings_clipboard_monitor_desc: "Beim Kopieren eines Videolinks das URL-Feld ausfüllen.",
    settings_sponsorblock_label: "Sponsoren überspringen (SponsorBlock)",
    settings_sponsorblock_desc: "Sponsorensegmente, Intros und Outros automatisch aus YouTube-Videos entfernen.",
    settings_embed_metadata_label: "Cover & Metadaten einbetten",
    settings_embed_metadata_desc: "Speichert Vorschaubild, Künstler- und Titel-Tags in heruntergeladenen Dateien.",
    settings_filename_tpl_label: "Dateinamen-Vorlage",
    settings_filename_tpl_desc: "Wähle aus, wie heruntergeladene Dateien benannt werden.",
    tpl_title: "Nur Titel",
    tpl_channel_title: "Kanal - Titel",
    tpl_date_title: "Datum - Titel",
    play_file_title: "Öffnen / Abspielen",
    settings_concurrent_label: "Gleichzeitige Downloads",
    settings_concurrent_desc: "Maximale Anzahl gleichzeitiger Downloads.",
    settings_rate_limit_label: "Geschwindigkeitslimit",
    settings_rate_limit_desc: "Bandbreite pro Download begrenzen.",
    rate_limit_unlimited: "Unbegrenzt",
    speed_limit_short: "Limit",
    settings_dl_label: "Download-Ordner",
    btn_open: "Öffnen",
    btn_change_folder: "Ordner ändern",
    settings_conv_loc_label: "Speicherort konvertierter Dateien",
    settings_conv_loc_desc: "Festlegen, wo konvertierte Dateien gespeichert werden.",
    conv_loc_same: "Gleicher Ordner wie Original",
    conv_loc_downloads: "Im Download-Ordner speichern",
    settings_engines_label: "Medien-Engines (yt-dlp, FFmpeg & Deno)",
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
    nav_group_studio: "Studio",
    nav_group_media: "Médias",
    engines_ready_short: "Moteurs prêts",
    engines_attention_short: "Vérifier moteurs",
    nav_download: "Télécharger",
    nav_convert: "Convertir",
    nav_library: "Bibliothèque",
    nav_history: "Historique",
    library_heading: "Bibliothèque",
    library_sub: "Parcourez, lisez, renommez ou supprimez les fichiers de votre dossier de téléchargement.",
    btn_open_folder: "Ouvrir le dossier",
    btn_refresh: "Actualiser",
    library_search_placeholder: "Rechercher...",
    empty_library: "Aucun fichier multimédia trouvé dans votre dossier de téléchargement.",
    rename_title: "Renommer",
    delete_title: "Supprimer",
    rename_modal_title: "Renommer le fichier",
    rename_modal_desc: "Entrez un nouveau nom pour ce fichier.",
    btn_save: "Enregistrer",
    delete_modal_title: "Supprimer le fichier",
    delete_modal_desc: "Voulez-vous vraiment supprimer définitivement « {name} » ?",
    btn_delete: "Supprimer",
    nav_settings: "Paramètres",
    sidebar_collapse: "Réduire",
    sidebar_expand: "Agrandir",
    fetch: "Analyser",
    fetching: "Analyse...",
    preview_placeholder_title: "Prêt pour un lien média",
    preview_placeholder_meta: "Collez un lien ci-dessus ou préconfigurez le format de sortie",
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
    pause_title: "Mettre en pause",
    resume_title: "Reprendre",
    paused: "En pause",
    download_heading: "Télécharger",
    download_sub: "Collez un lien vidéo ou playlist pour télécharger en haute qualité.",
    paste_url_title: "Coller du presse-papiers",
    chip_sponsorblock_on: "SponsorBlock : Activé",
    chip_sponsorblock_off: "SponsorBlock : Désactivé",
    btn_batch_import: "Import multiple",
    batch_import_title: "Importer plusieurs liens",
    batch_modal_title: "Importation d'URL en lot",
    batch_modal_desc: "Collez un lien par ligne ou chargez un fichier .txt pour tout ajouter à la file.",
    btn_load_txt: "Charger .txt",
    btn_add_to_queue: "Ajouter à la file",
    subtitle_none: "Sans sous-titres",
    quality_discord_25mb: "Discord / WhatsApp (< 25 MB)",
    sb_mode_label: "Action",
    sb_mode_remove: "Couper et supprimer",
    sb_mode_mark: "Marquer en chapitres",
    sb_categories_label: "Catégories",
    sb_cat_sponsor: "Sponsor",
    sb_cat_selfpromo: "Autopromo",
    sb_cat_intro: "Intro",
    sb_cat_outro: "Outro",
    sb_cat_interaction: "Interaction",
    sb_cat_filler: "Remplissage",
    settings_cookies_label: "Cookies du navigateur",
    settings_cookies_desc: "Utilisez Firefox ou un fichier cookies.txt pour les vidéos avec limite d'âge.",
    cookies_none: "Désactivé",
    cookies_file: "Fichier cookies.txt",
    cookies_no_file: "Aucun fichier sélectionné",
    btn_choose_file: "Choisir un fichier",
    clear_preview_title: "Fermer l'aperçu",
    bitrate_best: "Meilleur (320k)",
    settings_codec_label: "Codec vidéo préféré",
    settings_codec_desc: "Choisissez H.264 pour la compatibilité ou AV1 pour des fichiers plus légers.",
    codec_auto: "Auto (Meilleur)",
    codec_h264: "H.264 (Compatible)",
    codec_av1: "AV1 (Plus léger)",
    settings_fragments_label: "Fragments parallèles (Vitesse)",
    settings_fragments_desc: "Télécharge plusieurs segments en parallèle pour plus de vitesse.",
    fragments_off: "1 (Désactivé)",
    settings_proxy_label: "Serveur proxy",
    settings_proxy_desc: "Proxy HTTP ou SOCKS5 optionnel pour les vidéos restreintes.",
    player_open_external: "Lecteur externe",
    player_open_external_title: "Ouvrir dans le lecteur système",
    player_format_error: "Ce format ou codec ne peut pas être lu dans l'application.",
    player_speed: "Vitesse",
    rename_before_download_title: "Cliquez pour renommer avant le téléchargement",
    nav_editor: "Éditeur",
    editor_heading: "Éditeur vidéo",
    editor_sub: "Coupez, recadrez, pivotez, ajustez la vitesse ou l'audio et exportez rapidement.",
    editor_change_video: "Changer de vidéo",
    editor_reset: "Réinitialiser",
    editor_close: "Fermer",
    editor_drop_title: "Ouvrir une vidéo à éditer",
    editor_drop_sub: 'Déposez une vidéo ici, <span class="accent-link">parcourez votre ordinateur</span> ou cliquez sur Éditer dans la Bibliothèque',
    editor_set_in: "Début [",
    editor_set_out: "Fin ]",
    editor_transform_label: "RECADRAGE & TRANSFORMATION",
    editor_aspect_label: "Format",
    editor_aspect_orig: "Original",
    editor_rotate_label: "Pivoter & Retourner",
    editor_flip_h: "Miroir H",
    editor_flip_v: "Miroir V",
    editor_speed_audio_label: "VITESSE & AUDIO",
    editor_volume_label: "Volume",
    editor_mute: "Muet",
    editor_fast_copy: "Coupe rapide sans perte",
    editor_btn_export: "Exporter la vidéo",
    editor_edit_title: "Ouvrir dans l'éditeur",
    editor_overlay_label: "IMAGE / GIF SUPERPOSÉ",
    editor_no_overlay: "Aucune image ou GIF",
    editor_pick_overlay: "Ajouter Image / GIF",
    editor_position_label: "Position",
    editor_size_label: "Taille & Opacité",
    editor_time_window_label: "Afficher entre",
    editor_subtitle_label: "SOUS-TITRES (.SRT / .VTT)",
    editor_no_subtitle: "Aucun fichier de sous-titres",
    editor_pick_sub: "Ajouter sous-titre",
    editor_sub_soft: "Intégrer",
    editor_sub_burn: "Incruster (Burn-in)",
    editor_snapshot: "Capture",
    editor_snapshot_title: "Enregistrer l'image actuelle en PNG",
    editor_snapshot_saved: "Image enregistrée !",
    etab_cut: "Coupe",
    etab_look: "Style",
    etab_layers: "Calques",
    etab_audio: "Audio",
    etab_clips: "Clips",
    editor_fade_label: "Fondu",
    editor_fade_in_0: "Entrée : Non",
    editor_fade_out_0: "Sortie : Non",
    editor_reverse_label: "Inverser vidéo & audio",
    editor_off: "Non",
    editor_on: "Oui",
    editor_preset_label: "Filtre couleur",
    editor_preset_none: "Normal",
    editor_preset_bw: "N&B",
    editor_preset_vivid: "Vif",
    editor_preset_warm: "Chaud",
    editor_brightness: "Luminosité",
    editor_contrast: "Contraste",
    editor_saturation: "Saturation",
    editor_blur: "Flou",
    editor_stabilize: "Stabiliser la vidéo",
    editor_text_label: "Texte superposé",
    editor_text_placeholder: "Titre ou filigrane...",
    editor_pos_top: "Haut",
    editor_pos_center: "Centre",
    editor_pos_bottom: "Bas",
    editor_text_size: "Taille",
    editor_normalize: "Normaliser le volume",
    editor_music_label: "Musique de fond / Audio",
    editor_pick_music: "Ajouter audio",
    editor_no_music: "Aucune piste audio",
    editor_music_mix: "Mixer",
    editor_music_replace: "Remplacer",
    editor_music_vol: "Volume musique",
    editor_merge_label: "Fusionner des clips",
    editor_add_clip: "+ Ajouter clip",
    editor_merge_desc: "Les vidéos ajoutées seront collées après la vidéo actuelle à l'export.",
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
    settings_clipboard_monitor_label: "Détection des liens du presse-papiers",
    settings_clipboard_monitor_desc: "Remplir le champ URL lorsqu'un lien vidéo est copié.",
    settings_sponsorblock_label: "Ignorer les sponsors (SponsorBlock)",
    settings_sponsorblock_desc: "Couper automatiquement les sponsors, intros et outros des vidéos YouTube.",
    settings_embed_metadata_label: "Intégrer pochette et métadonnées",
    settings_embed_metadata_desc: "Enregistre la miniature, l'artiste et le titre dans les fichiers téléchargés.",
    settings_filename_tpl_label: "Modèle de nom de fichier",
    settings_filename_tpl_desc: "Choisissez comment nommer les fichiers téléchargés.",
    tpl_title: "Titre uniquement",
    tpl_channel_title: "Chaîne - Titre",
    tpl_date_title: "Date - Titre",
    play_file_title: "Ouvrir / Lire",
    settings_concurrent_label: "Téléchargements simultanés",
    settings_concurrent_desc: "Nombre maximum de téléchargements en parallèle.",
    settings_rate_limit_label: "Limite de vitesse",
    settings_rate_limit_desc: "Limiter la bande passante par téléchargement.",
    rate_limit_unlimited: "Illimité",
    speed_limit_short: "Limite",
    settings_dl_label: "Dossier de téléchargement",
    btn_open: "Ouvrir",
    btn_change_folder: "Changer de dossier",
    settings_conv_loc_label: "Emplacement des fichiers convertis",
    settings_conv_loc_desc: "Choisissez où enregistrer les fichiers convertis.",
    conv_loc_same: "Même dossier que l'original",
    conv_loc_downloads: "Enregistrer dans le dossier de téléchargement",
    settings_engines_label: "Moteurs multimédias (yt-dlp, FFmpeg & Deno)",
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
let engineUpdateStates = {
  ytdlp: "checking",
  ffmpeg: "checking",
  deno: "checking",
};
let pendingUpdateInfo = null;
let isUpdatingEngines = false;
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
    if (key === "btn_update_now" && (isUpdatingEngines || isInstallingAppUpdate)) {
      if ((el.id === "btn-update-now" && isUpdatingEngines) || (el.id === "btn-app-update-now" && isInstallingAppUpdate)) {
        el.textContent = t("btn_updating");
        return;
      }
    }
    el.textContent = t(key);
  });

  document.querySelectorAll("[data-i18n-html]").forEach((el) => {
    el.innerHTML = t(el.dataset.i18nHtml);
  });

  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    el.placeholder = t(el.dataset.i18nPlaceholder);
  });

  document.querySelectorAll("[data-i18n-title]").forEach((el) => {
    el.title = t(el.dataset.i18nTitle);
  });

  if (typeof syncDownloadQuickChips === "function") {
    syncDownloadQuickChips();
  }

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

  if (pendingAppUpdate) {
    renderAppUpdateModalText();
  }

  if (shutdownCountdownTimer !== null) {
    renderShutdownModalText();
  }

  renderHistory();
  if (typeof renderLibrary === "function") {
    renderLibrary();
  }
  if (typeof updateSidebarTooltips === "function") {
    updateSidebarTooltips();
  }
}

// Üst Pencere Kontrolleri ve Sürükleme
const titlebar = document.querySelector(".titlebar");
titlebar.addEventListener("mousedown", (e) => {
  if (e.button === 0 && e.detail === 1 && !e.target.closest(".window-controls, button, input, select, a")) {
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

// Sol Menü Sekme Geçişleri & Daraltma
const sidebarEl = document.getElementById("sidebar");
const btnToggleSidebar = document.getElementById("btn-toggle-sidebar");
const btnSidebarEngines = document.getElementById("btn-sidebar-engines");
const sbDotYtdlp = document.getElementById("sb-dot-ytdlp");
const sbDotFfmpeg = document.getElementById("sb-dot-ffmpeg");
const sbDotDeno = document.getElementById("sb-dot-deno");
const sidebarEngineSummary = document.getElementById("sidebar-engine-summary");
const navItems = document.querySelectorAll(".nav-item");
const tabPanels = document.querySelectorAll(".tab-panel");
const navBadgeDownload = document.getElementById("nav-badge-download");
const navBadgeConvert = document.getElementById("nav-badge-convert");

function updateSidebarTooltips() {
  const isCollapsed = sidebarEl && sidebarEl.classList.contains("collapsed");
  navItems.forEach((btn) => {
    const labelEl = btn.querySelector(".nav-label");
    btn.title = isCollapsed && labelEl ? labelEl.textContent : "";
  });
  if (btnToggleSidebar) {
    btnToggleSidebar.title = isCollapsed ? t("sidebar_expand") : t("sidebar_collapse");
  }
  if (btnSidebarEngines && sidebarEngineSummary) {
    btnSidebarEngines.title = isCollapsed
      ? `yt-dlp · FFmpeg · Deno (${sidebarEngineSummary.textContent})`
      : "yt-dlp · FFmpeg · Deno";
  }
}

function setSidebarCollapsed(collapsed) {
  if (!sidebarEl) return;
  sidebarEl.classList.toggle("collapsed", collapsed);
  try {
    localStorage.setItem("vidra_sidebar_collapsed", collapsed ? "1" : "0");
  } catch {
    // ignore
  }
  updateSidebarTooltips();
}

if (btnToggleSidebar) {
  btnToggleSidebar.addEventListener("click", () => {
    const next = !(sidebarEl && sidebarEl.classList.contains("collapsed"));
    setSidebarCollapsed(next);
  });
}

try {
  if (localStorage.getItem("vidra_sidebar_collapsed") === "1") {
    setSidebarCollapsed(true);
  }
} catch {
  // ignore
}

function renderEmptyBoxHtml(iconSvg, message) {
  return `<div class="empty-queue-box"><div class="empty-state-icon">${iconSvg}</div><span>${escapeHtml(message)}</span></div>`;
}

const ICON_EMPTY_DOWNLOAD = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`;
const ICON_EMPTY_CONVERT = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>`;
const ICON_EMPTY_HISTORY = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`;

function switchTab(tabName) {
  navItems.forEach((b) => b.classList.toggle("active", b.dataset.tab === tabName));
  tabPanels.forEach((p) => p.classList.toggle("active", p.id === `tab-${tabName}`));
  if (tabName === "library" && typeof loadLibrary === "function") {
    loadLibrary();
  } else if (tabName === "download" && typeof urlInput !== "undefined" && urlInput) {
    urlInput.focus();
  }
}

if (btnSidebarEngines) {
  btnSidebarEngines.addEventListener("click", () => {
    switchTab("settings");
    const enginesGroup = document.getElementById("settings-engines-card");
    if (enginesGroup) {
      requestAnimationFrame(() => {
        enginesGroup.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
  });
}

navItems.forEach((btn) => {
  btn.addEventListener("click", () => switchTab(btn.dataset.tab));
});

// Video / Audio Geçiş Butonları
const segBtns = document.querySelectorAll(".seg-btn");
const formatSelect = document.getElementById("select-format");
const qualitySelect = document.getElementById("select-quality");
const audioBitrateSelect = document.getElementById("select-audio-bitrate");
const subtitleSelect = document.getElementById("select-subtitle");
let currentMode = "video";

function updateAudioBitrateVisibility() {
  if (!audioBitrateSelect) return;
  const isLossless = formatSelect && (formatSelect.value === "WAV" || formatSelect.value === "FLAC");
  audioBitrateSelect.style.display = currentMode === "audio" && !isLossless ? "inline-flex" : "none";
}

function updateSubtitleSelectVisibility() {
  if (!subtitleSelect) return;
  const hasSubs =
      currentVideoInfo &&
      !currentVideoInfo.is_playlist &&
      Array.isArray(currentVideoInfo.subtitles) &&
      currentVideoInfo.subtitles.length > 0;
  subtitleSelect.style.display = currentMode === "video" && hasSubs ? "inline-flex" : "none";
}

if (formatSelect) {
  formatSelect.addEventListener("change", updateAudioBitrateVisibility);
}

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
        <option value="Opus">Opus</option>
        <option value="WAV">WAV</option>
        <option value="FLAC">FLAC</option>
      `;
    } else {
      qualitySelect.style.display = "inline-flex";
      formatSelect.innerHTML = `
        <option value="MP4">MP4</option>
        <option value="MKV">MKV</option>
        <option value="WebM">WebM</option>
      `;
    }
    updateAudioBitrateVisibility();
    updateSubtitleSelectVisibility();
  });
});

// Convert Format Hapları
const formatPills = document.querySelectorAll(".format-pill");
const convertQualitySelect = document.getElementById("convert-quality");
const NO_QUALITY_CONVERT_FORMATS = new Set(["MP3", "M4A", "WAV", "FLAC", "GIF"]);
let selectedConvertFormat = "MP4";

formatPills.forEach((pill) => {
  pill.addEventListener("click", () => {
    formatPills.forEach((p) => p.classList.remove("active"));
    pill.classList.add("active");
    selectedConvertFormat = pill.dataset.fmt;

    if (NO_QUALITY_CONVERT_FORMATS.has(selectedConvertFormat)) {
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

function setIndicator(target, state, text) {
  const dot = target === "ytdlp" ? ytdlpDot : target === "deno" ? denoDot : ffmpegDot;
  const sbDot = target === "ytdlp" ? sbDotYtdlp : target === "deno" ? sbDotDeno : sbDotFfmpeg;
  const label = target === "ytdlp" ? ytdlpText : target === "deno" ? denoText : ffmpegText;
  const dotClass = "status-dot " + (state === "ready" ? "green" : state === "error" ? "red" : "yellow");
  if (sbDot) sbDot.className = dotClass;
  if (!dot || !label) return;
  dot.className = dotClass;
  label.textContent = text;
}

function formatEngineTileStatus(target, ready, version, readyKey, missingKey, checkingKey) {
  if (!ready) {
    return { state: "error", text: t(missingKey) };
  }
  const updateState = engineUpdateStates[target] || "unknown";
  const labelBase = version || t(readyKey);
  if (updateState === "up_to_date") {
    return { state: "ready", text: `${labelBase} · ${t("ytdlp_up_to_date")}` };
  }
  if (updateState === "checking") {
    return { state: "checking", text: version ? `${version} · ${t(checkingKey)}` : t(checkingKey) };
  }
  return { state: "ready", text: labelBase };
}

function applyEngineStatus(status) {
  lastEngineStatus = status;

  const ytdlpDisplay = formatEngineTileStatus(
    "ytdlp",
    status.ytdlp_ready,
    status.ytdlp_version,
    "ytdlp_up_to_date",
    "ytdlp_missing",
    "ytdlp_checking"
  );
  setIndicator("ytdlp", ytdlpDisplay.state, ytdlpDisplay.text);

  const ffmpegDisplay = formatEngineTileStatus(
    "ffmpeg",
    status.ffmpeg_ready,
    status.ffmpeg_version,
    "ffmpeg_ready",
    "ffmpeg_missing",
    "ffmpeg_checking"
  );
  setIndicator("ffmpeg", ffmpegDisplay.state, ffmpegDisplay.text);

  const denoDisplay = formatEngineTileStatus(
    "deno",
    status.deno_ready,
    status.deno_version,
    "deno_ready",
    "deno_missing",
    "deno_checking"
  );
  setIndicator("deno", denoDisplay.state, denoDisplay.text);

  if (settingsEngineInfo) {
    const ytdlpInfo = status.ytdlp_ready ? status.ytdlp_version : t("not_installed");
    const ffmpegInfo = status.ffmpeg_ready ? (status.ffmpeg_version || t("ffmpeg_ready")) : t("not_installed");
    const denoInfo = status.deno_ready ? (status.deno_version || t("deno_ready")) : t("not_installed");
    settingsEngineInfo.textContent = `yt-dlp: ${ytdlpInfo} · FFmpeg: ${ffmpegInfo} · Deno: ${denoInfo} · ${t("folder_label")}: ${status.bin_dir}`;
  }

  if (sidebarEngineSummary) {
    const allReady = Boolean(status.ytdlp_ready && status.ffmpeg_ready && status.deno_ready);
    const anyChecking =
      engineUpdateStates.ytdlp === "checking" ||
      engineUpdateStates.ffmpeg === "checking" ||
      engineUpdateStates.deno === "checking";
    if (!allReady) {
      sidebarEngineSummary.textContent = t("engines_attention_short");
    } else if (anyChecking && isUpdatingEngines) {
      sidebarEngineSummary.textContent = t("ytdlp_checking");
    } else {
      sidebarEngineSummary.textContent = t("engines_ready_short");
    }
    updateSidebarTooltips();
  }
}

listen("engine-progress", (event) => {
  const { target, state, text } = event.payload;
  const displayText = text === "Updating yt-dlp..." ? t("ytdlp_updating") : text;
  setIndicator(target, state, displayText);
});

async function checkAndAutoUpdateEngines(targetsToCheck = ["ytdlp", "ffmpeg", "deno"]) {
  if (isUpdatingEngines) return;
  isUpdatingEngines = true;
  try {
    const allInfo = await invoke("check_all_engines_update");
    if (!lastEngineStatus) return;

    const readyMap = {
      ytdlp: () => Boolean(lastEngineStatus && lastEngineStatus.ytdlp_ready),
      ffmpeg: () => Boolean(lastEngineStatus && lastEngineStatus.ffmpeg_ready),
      deno: () => Boolean(lastEngineStatus && lastEngineStatus.deno_ready),
    };

    for (const target of targetsToCheck) {
      if (!readyMap[target] || !readyMap[target]()) continue;
      const info = allInfo ? allInfo[target] : null;
      if (info && info.update_available) {
        try {
          const updatedStatus = await invoke("update_engine", { target });
          lastEngineStatus = updatedStatus;
          engineUpdateStates[target] = readyMap[target]() ? "up_to_date" : "unknown";
          applyEngineStatus(updatedStatus);
        } catch (err) {
          console.error(`Failed to update ${target}:`, err);
          engineUpdateStates[target] = "unknown";
          if (lastEngineStatus) applyEngineStatus(lastEngineStatus);
        }
      } else if (info && info.latest_version) {
        engineUpdateStates[target] = "up_to_date";
        applyEngineStatus(lastEngineStatus);
      } else {
        engineUpdateStates[target] = "unknown";
        applyEngineStatus(lastEngineStatus);
      }
    }
  } catch (err) {
    console.error("Engine update check error:", err);
    for (const target of targetsToCheck) {
      engineUpdateStates[target] = "unknown";
    }
    if (lastEngineStatus) {
      applyEngineStatus(lastEngineStatus);
    }
  } finally {
    isUpdatingEngines = false;
  }
}

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    if (shutdownModal && shutdownModal.style.display !== "none") {
      cancelScheduledShutdown();
    } else if (renameModal && renameModal.style.display !== "none") {
      closeRenameModal();
    } else if (playerModal && playerModal.style.display !== "none") {
      closeMediaPlayer();
    } else if (deleteModal && deleteModal.style.display !== "none") {
      closeDeleteModal();
    } else if (batchModal && batchModal.style.display !== "none") {
      closeBatchModal();
    } else if (appUpdateModal && appUpdateModal.style.display !== "none" && !isInstallingAppUpdate) {
      hideAppUpdateModal();
    }
  }
});

async function initEngines(manualCheck = false) {
  btnUpdateEngines.disabled = true;
  try {
    let status = await invoke("check_engines");
    const wasReady = {
      ytdlp: status.ytdlp_ready,
      ffmpeg: status.ffmpeg_ready,
      deno: status.deno_ready,
    };
    const missingAny = !status.ytdlp_ready || !status.ffmpeg_ready || !status.deno_ready;

    if (missingAny) {
      applyEngineStatus(status);
      status = await invoke("setup_engines", { forceUpdate: false });
    }

    const targetsToCheck = [];
    for (const target of ["ytdlp", "ffmpeg", "deno"]) {
      const isNowReady = status[`${target}_ready`];
      if (!isNowReady) {
        engineUpdateStates[target] = "unknown";
      } else if (!wasReady[target] && !manualCheck) {
        engineUpdateStates[target] = "up_to_date";
      } else {
        engineUpdateStates[target] = "checking";
        targetsToCheck.push(target);
      }
    }

    applyEngineStatus(status);
    if (targetsToCheck.length > 0) {
      if (manualCheck) {
        await checkAndAutoUpdateEngines(targetsToCheck);
      } else {
        checkAndAutoUpdateEngines(targetsToCheck);
      }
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
const clipboardMonitorToggle = document.getElementById("toggle-clipboard-monitor");
const minimizeTrayToggle = document.getElementById("toggle-minimize-tray");
const sponsorblockToggle = document.getElementById("toggle-sponsorblock");
const embedMetadataToggle = document.getElementById("toggle-embed-metadata");
const selectFilenameTemplate = document.getElementById("select-filename-template");
const selectMaxConcurrent = document.getElementById("select-max-concurrent");
const toggleRateLimit = document.getElementById("toggle-rate-limit");
const inputRateLimit = document.getElementById("input-rate-limit");
const settingsRateLimitWrap = document.getElementById("settings-rate-limit-wrap");
const downloadRateLimitPill = document.getElementById("download-rate-limit-pill");
const toggleDownloadRateLimit = document.getElementById("toggle-download-rate-limit");
const inputDownloadRateLimit = document.getElementById("input-download-rate-limit");
const chipSponsorblock = document.getElementById("chip-sponsorblock");
const chipSponsorblockText = document.getElementById("chip-sponsorblock-text");
const chipOpenFolder = document.getElementById("chip-open-folder");
const btnPasteUrl = document.getElementById("btn-paste-url");
const queueCountPill = document.getElementById("queue-count-pill");
const sponsorblockOptionsPanel = document.getElementById("sponsorblock-options-panel");
const selectSponsorblockMode = document.getElementById("select-sponsorblock-mode");
const sbCatPills = document.querySelectorAll("#sponsorblock-category-pills .sb-cat-pill");
const selectCookiesSource = document.getElementById("select-cookies-source");
const cookiesFileRow = document.getElementById("cookies-file-row");
const cookiesFilePathEl = document.getElementById("cookies-file-path");
const btnChooseCookiesFile = document.getElementById("btn-choose-cookies-file");
const selectPreferredCodec = document.getElementById("select-preferred-codec");
const selectConcurrentFragments = document.getElementById("select-concurrent-fragments");
const inputProxyUrl = document.getElementById("input-proxy-url");

function syncDownloadQuickChips() {
  const sbOn = currentSettings.sponsorblock_enabled === true;
  if (chipSponsorblock) {
    chipSponsorblock.classList.toggle("active", sbOn);
  }
  if (chipSponsorblockText) {
    chipSponsorblockText.textContent = sbOn ? t("chip_sponsorblock_on") : t("chip_sponsorblock_off");
  }
  if (sponsorblockOptionsPanel) {
    sponsorblockOptionsPanel.style.display = sbOn ? "flex" : "none";
  }
  if (selectSponsorblockMode) {
    selectSponsorblockMode.value = currentSettings.sponsorblock_mode === "mark" ? "mark" : "remove";
  }
  const activeCats = new Set(
      String(currentSettings.sponsorblock_categories || "sponsor,selfpromo,intro,outro")
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
  );
  sbCatPills.forEach((pill) => {
    pill.classList.toggle("active", activeCats.has(pill.dataset.cat));
  });
  if (selectCookiesSource) {
    selectCookiesSource.value = ["firefox", "file"].includes(currentSettings.cookies_source)
        ? currentSettings.cookies_source
        : "none";
  }
  if (cookiesFileRow) {
    cookiesFileRow.style.display = currentSettings.cookies_source === "file" ? "flex" : "none";
  }
  if (cookiesFilePathEl) {
    cookiesFilePathEl.textContent = currentSettings.cookies_file
        ? currentSettings.cookies_file
        : t("cookies_no_file");
    cookiesFilePathEl.title = currentSettings.cookies_file || "";
  }
}

let currentSettings = {
  download_dir: "",
  convert_to_download_dir: false,
  language: "en",
  theme: "system",
  clipboard_monitor_enabled: false,
  minimize_to_tray: true,
  sponsorblock_enabled: false,
  sponsorblock_mode: "remove",
  sponsorblock_categories: "sponsor,selfpromo,intro,outro",
  cookies_source: "none",
  cookies_file: "",
  concurrent_fragments: 4,
  preferred_codec: "auto",
  proxy_url: "",
  embed_metadata: true,
  filename_template: "title",
  max_concurrent_downloads: 2,
  rate_limit_enabled: false,
  rate_limit: "5M",
};

function parseRateLimitNumber(rateStr) {
  const num = parseFloat(String(rateStr || "5").replace(",", "."));
  if (!Number.isFinite(num) || num <= 0) return "5";
  const clamped = Math.min(1000, Math.max(0.1, num));
  return Number.isInteger(clamped) ? String(clamped) : clamped.toFixed(1);
}

function syncRateLimitUI() {
  const enabled = currentSettings.rate_limit_enabled === true;
  const numStr = parseRateLimitNumber(currentSettings.rate_limit);

  if (toggleRateLimit) toggleRateLimit.checked = enabled;
  if (inputRateLimit) inputRateLimit.value = numStr;
  if (settingsRateLimitWrap) settingsRateLimitWrap.classList.toggle("dimmed", !enabled);

  if (toggleDownloadRateLimit) toggleDownloadRateLimit.checked = enabled;
  if (inputDownloadRateLimit) inputDownloadRateLimit.value = numStr;
  if (downloadRateLimitPill) {
    downloadRateLimitPill.classList.toggle("active", enabled);
    const wrap = downloadRateLimitPill.querySelector(".rate-limit-input-wrap");
    if (wrap) wrap.classList.toggle("dimmed", !enabled);
  }
}

async function commitRateLimitSettings(enabled, rawVal) {
  currentSettings.rate_limit_enabled = enabled === true;
  const numStr = parseRateLimitNumber(rawVal);
  currentSettings.rate_limit = `${numStr}M`;
  syncRateLimitUI();
  currentSettings = await invoke("save_settings", { settings: currentSettings });
  syncRateLimitUI();
}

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
    if (typeof syncUrlClearButton === "function") syncUrlClearButton();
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
    currentSettings.clipboard_monitor_enabled = currentSettings.clipboard_monitor_enabled === true;
    currentSettings.minimize_to_tray = currentSettings.minimize_to_tray !== false;
    currentSettings.sponsorblock_enabled = currentSettings.sponsorblock_enabled === true;
    currentSettings.sponsorblock_mode = currentSettings.sponsorblock_mode === "mark" ? "mark" : "remove";
    currentSettings.sponsorblock_categories =
        currentSettings.sponsorblock_categories || "sponsor,selfpromo,intro,outro";
    currentSettings.cookies_source = ["firefox", "file"].includes(currentSettings.cookies_source)
        ? currentSettings.cookies_source
        : "none";
    currentSettings.cookies_file = currentSettings.cookies_file || "";
    currentSettings.concurrent_fragments = Math.min(
        16,
        Math.max(1, Number(currentSettings.concurrent_fragments) || 4)
    );
    currentSettings.preferred_codec = ["auto", "h264", "vp9", "av1"].includes(
        currentSettings.preferred_codec
    )
        ? currentSettings.preferred_codec
        : "auto";
    currentSettings.proxy_url = currentSettings.proxy_url || "";
    currentSettings.embed_metadata = currentSettings.embed_metadata !== false;
    currentSettings.filename_template = ["title", "channel_title", "date_title"].includes(
        currentSettings.filename_template
    )
        ? currentSettings.filename_template
        : "title";
    currentSettings.max_concurrent_downloads = Math.min(
        5,
        Math.max(1, Number(currentSettings.max_concurrent_downloads) || 2)
    );
    currentSettings.rate_limit_enabled = currentSettings.rate_limit_enabled === true;
    currentSettings.rate_limit = `${parseRateLimitNumber(currentSettings.rate_limit)}M`;

    selectLanguage.value = TRANSLATIONS[lang] ? lang : "en";
    selectTheme.value = currentSettings.theme;
    clipboardMonitorToggle.checked = currentSettings.clipboard_monitor_enabled;
    minimizeTrayToggle.checked = currentSettings.minimize_to_tray;
    sponsorblockToggle.checked = currentSettings.sponsorblock_enabled;
    syncDownloadQuickChips();
    if (embedMetadataToggle) embedMetadataToggle.checked = currentSettings.embed_metadata;
    if (selectFilenameTemplate) selectFilenameTemplate.value = currentSettings.filename_template;
    if (selectPreferredCodec) selectPreferredCodec.value = currentSettings.preferred_codec;
    if (selectConcurrentFragments) {
      selectConcurrentFragments.value = String(currentSettings.concurrent_fragments);
    }
    if (inputProxyUrl) inputProxyUrl.value = currentSettings.proxy_url;
    selectMaxConcurrent.value = String(currentSettings.max_concurrent_downloads);
    syncRateLimitUI();

    applyLanguage(selectLanguage.value);
    applyTheme(currentSettings.theme);
    setClipboardMonitorEnabled(currentSettings.clipboard_monitor_enabled);
    settingsDownloadPath.textContent = currentSettings.download_dir;
    selectConvertOutputMode.value = currentSettings.convert_to_download_dir ? "downloads" : "same";
    restorePersistedDownloadQueue();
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

clipboardMonitorToggle.addEventListener("change", async () => {
  currentSettings.clipboard_monitor_enabled = clipboardMonitorToggle.checked;
  setClipboardMonitorEnabled(currentSettings.clipboard_monitor_enabled);
  currentSettings = await invoke("save_settings", { settings: currentSettings });
});

sponsorblockToggle.addEventListener("change", async () => {
  currentSettings.sponsorblock_enabled = sponsorblockToggle.checked;
  syncDownloadQuickChips();
  currentSettings = await invoke("save_settings", { settings: currentSettings });
  syncDownloadQuickChips();
});

if (chipSponsorblock) {
  chipSponsorblock.addEventListener("click", async () => {
    currentSettings.sponsorblock_enabled = !currentSettings.sponsorblock_enabled;
    if (sponsorblockToggle) sponsorblockToggle.checked = currentSettings.sponsorblock_enabled;
    syncDownloadQuickChips();
    currentSettings = await invoke("save_settings", { settings: currentSettings });
    syncDownloadQuickChips();
  });
}

if (selectSponsorblockMode) {
  selectSponsorblockMode.addEventListener("change", async () => {
    currentSettings.sponsorblock_mode = selectSponsorblockMode.value === "mark" ? "mark" : "remove";
    currentSettings = await invoke("save_settings", { settings: currentSettings });
    syncDownloadQuickChips();
  });
}

sbCatPills.forEach((pill) => {
  pill.addEventListener("click", async () => {
    const active = Array.from(sbCatPills)
        .filter((p) => (p === pill ? !p.classList.contains("active") : p.classList.contains("active")))
        .map((p) => p.dataset.cat);
    if (active.length === 0) return;
    currentSettings.sponsorblock_categories = active.join(",");
    syncDownloadQuickChips();
    currentSettings = await invoke("save_settings", { settings: currentSettings });
    syncDownloadQuickChips();
  });
});

if (selectCookiesSource) {
  selectCookiesSource.addEventListener("change", async () => {
    currentSettings.cookies_source = selectCookiesSource.value;
    syncDownloadQuickChips();
    currentSettings = await invoke("save_settings", { settings: currentSettings });
    syncDownloadQuickChips();
  });
}

if (btnChooseCookiesFile) {
  btnChooseCookiesFile.addEventListener("click", async () => {
    try {
      const selected = await open({
        multiple: false,
        filters: [{ name: "Cookies File", extensions: ["txt"] }],
      });
      if (selected && typeof selected === "string") {
        currentSettings.cookies_source = "file";
        currentSettings.cookies_file = selected;
        syncDownloadQuickChips();
        currentSettings = await invoke("save_settings", { settings: currentSettings });
        syncDownloadQuickChips();
      }
    } catch (err) {
      console.error("Choose cookies file error:", err);
    }
  });
}

if (selectPreferredCodec) {
  selectPreferredCodec.addEventListener("change", async () => {
    currentSettings.preferred_codec = selectPreferredCodec.value;
    currentSettings = await invoke("save_settings", { settings: currentSettings });
  });
}

if (selectConcurrentFragments) {
  selectConcurrentFragments.addEventListener("change", async () => {
    currentSettings.concurrent_fragments = Math.min(
        16,
        Math.max(1, Number(selectConcurrentFragments.value) || 4)
    );
    currentSettings = await invoke("save_settings", { settings: currentSettings });
  });
}

if (inputProxyUrl) {
  const commitProxy = async () => {
    currentSettings.proxy_url = inputProxyUrl.value.trim();
    currentSettings = await invoke("save_settings", { settings: currentSettings });
    inputProxyUrl.value = currentSettings.proxy_url || "";
  };
  inputProxyUrl.addEventListener("change", commitProxy);
  inputProxyUrl.addEventListener("keydown", (e) => {
    if (e.key === "Enter") inputProxyUrl.blur();
  });
}

if (chipOpenFolder) {
  chipOpenFolder.addEventListener("click", () => {
    invoke("open_downloads_folder").catch((err) => console.error("Open folder error:", err));
  });
}

if (btnPasteUrl) {
  btnPasteUrl.addEventListener("click", async () => {
    try {
      const text = await invoke("read_clipboard_text");
      if (text && text.trim()) {
        urlInput.value = text.trim();
        if (typeof syncUrlClearButton === "function") syncUrlClearButton();
        urlInput.focus();
      }
    } catch (err) {
      console.error("Paste clipboard error:", err);
    }
  });
}

if (embedMetadataToggle) {
  embedMetadataToggle.addEventListener("change", async () => {
    currentSettings.embed_metadata = embedMetadataToggle.checked;
    currentSettings = await invoke("save_settings", { settings: currentSettings });
  });
}

if (selectFilenameTemplate) {
  selectFilenameTemplate.addEventListener("change", async () => {
    currentSettings.filename_template = selectFilenameTemplate.value;
    currentSettings = await invoke("save_settings", { settings: currentSettings });
  });
}

selectMaxConcurrent.addEventListener("change", async () => {
  currentSettings.max_concurrent_downloads = Math.min(
      5,
      Math.max(1, Number(selectMaxConcurrent.value) || 2)
  );
  currentSettings = await invoke("save_settings", { settings: currentSettings });
  pumpDownloadQueue();
});

if (toggleRateLimit) {
  toggleRateLimit.addEventListener("change", () => {
    commitRateLimitSettings(toggleRateLimit.checked, inputRateLimit ? inputRateLimit.value : currentSettings.rate_limit);
  });
}

if (inputRateLimit) {
  inputRateLimit.addEventListener("change", () => {
    commitRateLimitSettings(currentSettings.rate_limit_enabled, inputRateLimit.value);
  });
  inputRateLimit.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      inputRateLimit.blur();
    }
  });
}

if (toggleDownloadRateLimit) {
  toggleDownloadRateLimit.addEventListener("change", () => {
    commitRateLimitSettings(
        toggleDownloadRateLimit.checked,
        inputDownloadRateLimit ? inputDownloadRateLimit.value : currentSettings.rate_limit
    );
  });
}

if (inputDownloadRateLimit) {
  inputDownloadRateLimit.addEventListener("change", () => {
    commitRateLimitSettings(currentSettings.rate_limit_enabled, inputDownloadRateLimit.value);
  });
  inputDownloadRateLimit.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      inputDownloadRateLimit.blur();
    }
  });
}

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
    if (typeof loadLibrary === "function") loadLibrary();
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
            <button type="button" class="action-square-btn play-file-btn btn-history-play" data-path="${escapeHtml(item.output_path)}" title="${escapeHtml(t("play_file_title"))}">${ICON_PLAY}</button>
            <button type="button" class="action-square-btn btn-history-open" data-path="${escapeHtml(item.output_path)}" title="${escapeHtml(t("show_in_folder_title"))}">${ICON_FOLDER}</button>
            <button type="button" class="action-square-btn btn-history-del" data-id="${escapeHtml(item.id)}" title="${escapeHtml(t("remove_history_title"))}">${ICON_CANCEL}</button>
          </div>
        </div>
      `;
      })
      .join("");

  historyListEl.querySelectorAll(".btn-history-play").forEach((btn) => {
    btn.addEventListener("click", () => {
      const p = btn.dataset.path;
      if (p) {
        invoke("open_file", { path: p }).catch((err) => alert(String(err)));
      }
    });
  });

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
  if (typeof renderLibrary === "function") {
    renderLibrary();
  }
  if (typeof updateSidebarTooltips === "function") {
    updateSidebarTooltips();
  }
});

listen("history-updated", () => {
  loadHistory();
  const libTab = document.getElementById("tab-library");
  if (libTab && libTab.classList.contains("active")) {
    loadLibrary();
  }
});

loadHistory();

// ==========================================
// LIBRARY (KÜTÜPHANE) YÖNETİMİ
// ==========================================
const libraryGridEl = document.getElementById("library-grid");
const librarySearchInput = document.getElementById("library-search-input");
const btnLibraryOpenFolder = document.getElementById("btn-library-open-folder");
const btnLibraryRefresh = document.getElementById("btn-library-refresh");
const libFilterPills = document.querySelectorAll(".lib-filter-pill");

const renameModal = document.getElementById("rename-modal");
const renameInput = document.getElementById("rename-input");
const renameExtSuffix = document.getElementById("rename-ext-suffix");
const renameError = document.getElementById("rename-error");
const btnRenameCancel = document.getElementById("btn-rename-cancel");
const btnRenameSave = document.getElementById("btn-rename-save");

const deleteModal = document.getElementById("delete-modal");
const deleteModalDesc = document.getElementById("delete-modal-desc");
const btnDeleteCancel = document.getElementById("btn-delete-cancel");
const btnDeleteConfirm = document.getElementById("btn-delete-confirm");

const ICON_EMPTY_LIBRARY = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>`;

let allLibraryItems = [];
let activeLibraryFilter = "all";
let librarySearchQuery = "";
let renameTargetItem = null;
let deleteTargetItem = null;

const libraryThumbCache = new Map();
const pendingThumbJobs = [];
let activeThumbJobs = 0;
let thumbRenderGeneration = 0;

function pumpThumbnailQueue() {
  while (activeThumbJobs < 3 && pendingThumbJobs.length > 0) {
    const job = pendingThumbJobs.shift();
    if (!job || job.generation !== thumbRenderGeneration) continue;
    activeThumbJobs++;
    invoke("get_library_thumbnail", { path: job.path })
        .then((dataUri) => {
          libraryThumbCache.set(job.path, dataUri);
          if (job.generation === thumbRenderGeneration && job.imgEl.isConnected) {
            job.imgEl.src = dataUri;
            job.imgEl.style.display = "block";
            if (job.placeholderEl) job.placeholderEl.style.display = "none";
          }
        })
        .catch(() => {})
        .finally(() => {
          activeThumbJobs = Math.max(0, activeThumbJobs - 1);
          pumpThumbnailQueue();
        });
  }
}

function openRenameModal(item) {
  renameTargetItem = item;
  if (renameError) renameError.style.display = "none";
  if (renameInput) {
    renameInput.value = item.stem;
  }
  if (renameExtSuffix) {
    renameExtSuffix.textContent = `.${item.ext.toLowerCase()}`;
  }
  if (renameModal) {
    renameModal.style.display = "flex";
    if (renameInput) {
      renameInput.focus();
      renameInput.select();
    }
  }
}

function closeRenameModal() {
  renameTargetItem = null;
  if (renameModal) renameModal.style.display = "none";
}

async function submitRename() {
  if (!renameTargetItem || !renameInput) return;
  const newStem = renameInput.value.trim();
  if (!newStem) return;
  if (btnRenameSave) btnRenameSave.disabled = true;
  if (renameError) renameError.style.display = "none";

  try {
    const oldPath = renameTargetItem.path;
    const updated = await invoke("rename_library_file", {
      path: oldPath,
      newStem,
    });
    if (libraryThumbCache.has(oldPath)) {
      libraryThumbCache.set(updated.path, libraryThumbCache.get(oldPath));
      libraryThumbCache.delete(oldPath);
    }
    const idx = allLibraryItems.findIndex((i) => i.path === oldPath);
    if (idx !== -1) {
      allLibraryItems[idx] = updated;
    }
    closeRenameModal();
    renderLibrary();
  } catch (err) {
    if (renameError) {
      renameError.textContent = String(err);
      renameError.style.display = "block";
    }
  } finally {
    if (btnRenameSave) btnRenameSave.disabled = false;
  }
}

function openDeleteModal(item) {
  deleteTargetItem = item;
  if (deleteModalDesc) {
    deleteModalDesc.textContent = t("delete_modal_desc").replace("{name}", item.name);
  }
  if (deleteModal) {
    deleteModal.style.display = "flex";
  }
}

function closeDeleteModal() {
  deleteTargetItem = null;
  if (deleteModal) deleteModal.style.display = "none";
}

async function confirmDelete() {
  if (!deleteTargetItem) return;
  const targetPath = deleteTargetItem.path;
  if (btnDeleteConfirm) btnDeleteConfirm.disabled = true;

  try {
    await invoke("delete_library_file", { path: targetPath });
    libraryThumbCache.delete(targetPath);
    allLibraryItems = allLibraryItems.filter((i) => i.path !== targetPath);
    closeDeleteModal();
    renderLibrary();
  } catch (err) {
    closeDeleteModal();
    alert(String(err));
  } finally {
    if (btnDeleteConfirm) btnDeleteConfirm.disabled = false;
  }
}

function renderLibrary() {
  if (!libraryGridEl) return;

  thumbRenderGeneration++;
  pendingThumbJobs.length = 0;

  const query = librarySearchQuery.trim().toLowerCase();
  const filtered = allLibraryItems.filter((item) => {
    if (activeLibraryFilter !== "all" && item.kind !== activeLibraryFilter) return false;
    if (query && !item.name.toLowerCase().includes(query) && !item.folder.toLowerCase().includes(query)) {
      return false;
    }
    return true;
  });

  if (filtered.length === 0) {
    libraryGridEl.innerHTML = `<div class="empty-queue-box library-empty"><div class="empty-state-icon">${ICON_EMPTY_LIBRARY}</div><span>${escapeHtml(t("empty_library"))}</span></div>`;
    return;
  }

  libraryGridEl.innerHTML = filtered
      .map((item, idx) => {
        const cachedThumb = libraryThumbCache.get(item.path);
        const placeholderIcon = item.kind === "video" ? ICON_VIDEO_PLACEHOLDER : ICON_AUDIO_PLACEHOLDER;
        const dateStr = formatDate(item.modified_ms).split(" ")[0];
        return `
        <div class="library-card" data-idx="${idx}">
          <div class="library-thumb" data-action="play" title="${escapeHtml(t("play_file_title"))}">
            <img class="lib-thumb-img" src="${cachedThumb ? escapeHtml(cachedThumb) : ""}" alt="" style="display: ${cachedThumb ? "block" : "none"};" />
            <div class="library-thumb-placeholder" style="display: ${cachedThumb ? "none" : "flex"};">${placeholderIcon}</div>
            <span class="library-ext-pill">${escapeHtml(item.ext)}</span>
            ${item.folder ? `<span class="library-folder-pill" title="${escapeHtml(item.folder)}">${escapeHtml(item.folder)}</span>` : ""}
            <div class="library-thumb-overlay">
              <div class="library-play-circle">${ICON_PLAY}</div>
            </div>
          </div>
          <div class="library-card-body">
            <div class="library-card-title" title="${escapeHtml(item.name)}">${escapeHtml(item.stem)}</div>
            <div class="library-card-meta">${escapeHtml(item.size_label)}${dateStr ? ` · ${escapeHtml(dateStr)}` : ""}</div>
            <div class="library-card-actions">
              <button type="button" class="lib-icon-btn play-btn" data-action="play" title="${escapeHtml(t("play_file_title"))}">${ICON_PLAY}</button>
              ${item.kind === "video" ? `<button type="button" class="lib-icon-btn" data-action="edit" title="${escapeHtml(t("editor_edit_title"))}">${ICON_SCISSORS}</button>` : ""}
              <button type="button" class="lib-icon-btn" data-action="rename" title="${escapeHtml(t("rename_title"))}">${ICON_EDIT}</button>
              <button type="button" class="lib-icon-btn" data-action="folder" title="${escapeHtml(t("show_in_folder_title"))}">${ICON_FOLDER}</button>
              <button type="button" class="lib-icon-btn delete-btn" data-action="delete" title="${escapeHtml(t("delete_title"))}">${ICON_TRASH}</button>
            </div>
          </div>
        </div>
      `;
      })
      .join("");

  const gen = thumbRenderGeneration;
  libraryGridEl.querySelectorAll(".library-card").forEach((card) => {
    const item = filtered[Number(card.dataset.idx)];
    if (!item) return;

    if (item.kind === "video" && !libraryThumbCache.has(item.path)) {
      const imgEl = card.querySelector(".lib-thumb-img");
      const placeholderEl = card.querySelector(".library-thumb-placeholder");
      if (imgEl) {
        pendingThumbJobs.push({ path: item.path, imgEl, placeholderEl, generation: gen });
      }
    }

    card.querySelectorAll('[data-action="play"]').forEach((el) => {
      el.addEventListener("click", () => {
        openMediaPlayer(item.path, item.stem, `${item.ext.toUpperCase()} · ${item.size_label}`);
      });
    });

    const editBtn = card.querySelector('[data-action="edit"]');
    if (editBtn) {
      editBtn.addEventListener("click", () => {
        openVideoInEditor(item.path);
      });
    }

    const renameBtn = card.querySelector('[data-action="rename"]');
    if (renameBtn) {
      renameBtn.addEventListener("click", () => {
        closeMediaPlayer();
        openRenameModal(item);
      });
    }

    const folderBtn = card.querySelector('[data-action="folder"]');
    if (folderBtn) {
      folderBtn.addEventListener("click", () => {
        invoke("reveal_file", { path: item.path }).catch((err) => alert(String(err)));
      });
    }

    const delBtn = card.querySelector('[data-action="delete"]');
    if (delBtn) {
      delBtn.addEventListener("click", () => {
        closeMediaPlayer();
        openDeleteModal(item);
      });
    }
  });

  pumpThumbnailQueue();
}

let lastLibrarySignature = null;
let libraryRefreshInFlight = false;

function isLibraryTabActive() {
  const libTab = document.getElementById("tab-library");
  return Boolean(libTab && libTab.classList.contains("active"));
}

async function loadLibrary(silent = false) {
  if (libraryRefreshInFlight) return;
  libraryRefreshInFlight = true;
  try {
    const items = await invoke("list_library_files");
    const sig = items.map((i) => `${i.path}|${i.size_bytes}|${i.modified_ms}`).join("\n");
    if (silent && sig === lastLibrarySignature) return;
    lastLibrarySignature = sig;
    allLibraryItems = items;
    renderLibrary();
  } catch (err) {
    if (!silent) console.error("Library load error:", err);
  } finally {
    libraryRefreshInFlight = false;
  }
}

window.addEventListener("focus", () => {
  if (isLibraryTabActive()) loadLibrary(true);
});

document.addEventListener("visibilitychange", () => {
  if (!document.hidden && isLibraryTabActive()) loadLibrary(true);
});

setInterval(() => {
  if (isLibraryTabActive() && !document.hidden) {
    loadLibrary(true);
  }
}, 1500);

listen("history-updated", () => {
  if (isLibraryTabActive()) loadLibrary(true);
});

libFilterPills.forEach((pill) => {
  pill.addEventListener("click", () => {
    libFilterPills.forEach((p) => p.classList.remove("active"));
    pill.classList.add("active");
    activeLibraryFilter = pill.dataset.filter;
    renderLibrary();
  });
});

if (librarySearchInput) {
  librarySearchInput.addEventListener("input", () => {
    librarySearchQuery = librarySearchInput.value;
    renderLibrary();
  });
}

if (btnLibraryOpenFolder) {
  btnLibraryOpenFolder.addEventListener("click", () => {
    invoke("open_downloads_folder");
  });
}

if (btnLibraryRefresh) {
  btnLibraryRefresh.addEventListener("click", () => {
    loadLibrary(false);
  });
}

if (btnRenameCancel) btnRenameCancel.addEventListener("click", closeRenameModal);
if (btnRenameSave) btnRenameSave.addEventListener("click", submitRename);
if (renameInput) {
  renameInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") submitRename();
  });
}
if (renameModal) {
  renameModal.addEventListener("click", (e) => {
    if (e.target === renameModal) closeRenameModal();
  });
}

if (btnDeleteCancel) btnDeleteCancel.addEventListener("click", closeDeleteModal);
if (btnDeleteConfirm) btnDeleteConfirm.addEventListener("click", confirmDelete);
if (deleteModal) {
  deleteModal.addEventListener("click", (e) => {
    if (e.target === deleteModal) closeDeleteModal();
  });
}

// ==========================================
// UYGULAMA İÇİ MİNİ MEDYA OYNATICI (VIDRA HUD)
// ==========================================
const playerModal = document.getElementById("player-modal");
const playerStage = document.getElementById("player-stage");
const playerModalTitle = document.getElementById("player-modal-title");
const playerModalMeta = document.getElementById("player-modal-meta");
const playerVideo = document.getElementById("player-video");
const playerCenterPlay = document.getElementById("player-center-play");
const playerAudioStage = document.getElementById("player-audio-stage");
const playerAudioDisc = document.getElementById("player-audio-disc");
const playerAudio = document.getElementById("player-audio");
const playerErrorBox = document.getElementById("player-error-box");
const playerControlsDock = document.getElementById("player-controls-dock");
const btnPlayerClose = document.getElementById("btn-player-close");
const btnPlayerExternal = document.getElementById("btn-player-external");
const btnPlayerErrorExternal = document.getElementById("btn-player-error-external");
const btnPlayerFolder = document.getElementById("btn-player-folder");
const btnPlayerPlayPause = document.getElementById("btn-player-playpause");
const btnPlayerBack = document.getElementById("btn-player-back");
const btnPlayerFwd = document.getElementById("btn-player-fwd");
const btnPlayerMute = document.getElementById("btn-player-mute");
const playerVolumeSlider = document.getElementById("player-volume-slider");
const playerTimeDisplay = document.getElementById("player-time-display");
const btnPlayerCc = document.getElementById("btn-player-cc");
const btnPlayerFullscreen = document.getElementById("btn-player-fullscreen");
const playerSeekWrap = document.getElementById("player-seek-wrap");
const playerSeekBuffered = document.getElementById("player-seek-buffered");
const playerSeekFill = document.getElementById("player-seek-fill");
const playerSeekThumb = document.getElementById("player-seek-thumb");
const playerSeekTooltip = document.getElementById("player-seek-tooltip");
const playerSpeedBtns = document.querySelectorAll(".player-speed-btn");

const ICON_VP_PLAY = `<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>`;
const ICON_VP_PAUSE = `<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>`;
const ICON_VP_VOL = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>`;
const ICON_VP_MUTE = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>`;

let currentPlayerPath = null;
let currentPlayerKind = "video";
let isSeekingPlayer = false;
let lastSavedVolume = 1;

function getActiveMediaEl() {
  return currentPlayerKind === "audio" ? playerAudio : playerVideo;
}

function syncPlayerPlayState() {
  const el = getActiveMediaEl();
  const isPlaying = el && !el.paused && !el.ended;
  if (btnPlayerPlayPause) {
    btnPlayerPlayPause.innerHTML = isPlaying ? ICON_VP_PAUSE : ICON_VP_PLAY;
  }
  if (playerCenterPlay) {
    playerCenterPlay.style.display =
        currentPlayerKind === "video" &&
        playerVideo.style.display !== "none" &&
        !isPlaying
            ? "flex"
            : "none";
  }
  if (playerAudioDisc) {
    playerAudioDisc.classList.toggle("playing", currentPlayerKind === "audio" && isPlaying);
  }
}

function syncPlayerTimeUI() {
  const el = getActiveMediaEl();
  if (!el) return;
  const dur = Number.isFinite(el.duration) && el.duration > 0 ? el.duration : 0;
  const cur = Number.isFinite(el.currentTime) ? el.currentTime : 0;
  const pct = dur > 0 ? Math.min(100, Math.max(0, (cur / dur) * 100)) : 0;

  if (playerSeekFill) playerSeekFill.style.width = `${pct}%`;
  if (playerSeekThumb) playerSeekThumb.style.left = `${pct}%`;
  if (playerTimeDisplay) {
    playerTimeDisplay.textContent = `${formatSecs(cur)} / ${formatSecs(dur)}`;
  }
  if (playerSeekBuffered && dur > 0 && el.buffered && el.buffered.length > 0) {
    const bufEnd = el.buffered.end(el.buffered.length - 1);
    playerSeekBuffered.style.width = `${Math.min(100, (bufEnd / dur) * 100)}%`;
  }
}

function syncPlayerVolumeUI() {
  const el = getActiveMediaEl();
  if (!el) return;
  const muted = el.muted || el.volume === 0;
  if (btnPlayerMute) btnPlayerMute.innerHTML = muted ? ICON_VP_MUTE : ICON_VP_VOL;
  if (playerVolumeSlider) {
    playerVolumeSlider.value = muted ? "0" : String(el.volume);
  }
}

function togglePlayerPlayPause() {
  const el = getActiveMediaEl();
  if (!el) return;
  if (el.paused) el.play().catch(() => {});
  else el.pause();
}

function setPlayerSpeed(rate) {
  const num = Number(rate) || 1;
  if (playerVideo) playerVideo.playbackRate = num;
  if (playerAudio) playerAudio.playbackRate = num;
  playerSpeedBtns.forEach((b) => b.classList.toggle("active", Number(b.dataset.speed) === num));
}

function closeMediaPlayer() {
  if (!playerModal || playerModal.style.display === "none") return;
  if (document.fullscreenElement) {
    document.exitFullscreen().catch(() => {});
  }
  if (playerVideo) {
    playerVideo.pause();
    playerVideo.removeAttribute("src");
    playerVideo.querySelectorAll("track").forEach((tr) => tr.remove());
    playerVideo.load();
    playerVideo.style.display = "none";
  }
  if (playerAudio) {
    playerAudio.pause();
    playerAudio.removeAttribute("src");
    playerAudio.load();
  }
  if (playerCenterPlay) playerCenterPlay.style.display = "none";
  if (playerAudioStage) playerAudioStage.style.display = "none";
  if (playerAudioDisc) playerAudioDisc.classList.remove("playing");
  if (playerErrorBox) playerErrorBox.style.display = "none";
  if (playerControlsDock) playerControlsDock.style.display = "flex";
  if (btnPlayerCc) {
    btnPlayerCc.style.display = "none";
    btnPlayerCc.classList.remove("active");
  }
  playerModal.style.display = "none";
  currentPlayerPath = null;
}

async function openMediaPlayer(filePath, title = "", meta = "") {
  try {
    const info = await invoke("get_media_stream_info", { path: filePath });
    if (!info || !info.url) {
      await invoke("open_file", { path: filePath });
      return;
    }

    closeMediaPlayer();
    currentPlayerPath = filePath;
    currentPlayerKind = info.kind === "audio" ? "audio" : "video";

    if (playerModalTitle) {
      playerModalTitle.textContent = title || filePath.split(/[\\/]/).pop();
    }
    if (playerModalMeta) {
      playerModalMeta.textContent = meta || "";
    }
    if (playerErrorBox) playerErrorBox.style.display = "none";
    if (playerControlsDock) playerControlsDock.style.display = "flex";
    if (playerSeekFill) playerSeekFill.style.width = "0%";
    if (playerSeekBuffered) playerSeekBuffered.style.width = "0%";
    if (playerSeekThumb) playerSeekThumb.style.left = "0%";
    if (playerTimeDisplay) playerTimeDisplay.textContent = "00:00 / 00:00";
    setPlayerSpeed(1);

    if (currentPlayerKind === "audio") {
      playerVideo.style.display = "none";
      if (playerCenterPlay) playerCenterPlay.style.display = "none";
      if (btnPlayerFullscreen) btnPlayerFullscreen.style.display = "none";
      if (btnPlayerCc) btnPlayerCc.style.display = "none";
      playerAudioStage.style.display = "flex";
      playerAudio.volume = lastSavedVolume;
      playerAudio.muted = false;
      playerAudio.src = info.url;
      syncPlayerVolumeUI();
      playerAudio.play().catch(() => {});
    } else {
      playerAudioStage.style.display = "none";
      if (btnPlayerFullscreen) btnPlayerFullscreen.style.display = "inline-flex";
      playerVideo.style.display = "block";
      playerVideo.volume = lastSavedVolume;
      playerVideo.muted = false;
      playerVideo.querySelectorAll("track").forEach((tr) => tr.remove());
      const hasSubs = Array.isArray(info.subtitle_urls) && info.subtitle_urls.length > 0;
      if (hasSubs) {
        info.subtitle_urls.forEach(([label, subUrl], idx) => {
          const track = document.createElement("track");
          track.kind = "subtitles";
          track.label = label;
          track.src = subUrl;
          if (idx === 0) track.default = true;
          playerVideo.appendChild(track);
        });
      }
      if (btnPlayerCc) {
        btnPlayerCc.style.display = hasSubs ? "inline-flex" : "none";
        btnPlayerCc.classList.toggle("active", hasSubs);
      }
      playerVideo.src = info.url;
      syncPlayerVolumeUI();
      playerVideo.play().catch(() => {});
    }

    playerModal.style.display = "flex";
    syncPlayerPlayState();
  } catch (err) {
    invoke("open_file", { path: filePath }).catch(() => alert(String(err)));
  }
}

function showPlayerUnsupportedError() {
  if (!currentPlayerPath) return;
  if (playerVideo) playerVideo.style.display = "none";
  if (playerCenterPlay) playerCenterPlay.style.display = "none";
  if (playerAudioStage) playerAudioStage.style.display = "none";
  if (playerControlsDock) playerControlsDock.style.display = "none";
  if (playerErrorBox) playerErrorBox.style.display = "flex";
}

[playerVideo, playerAudio].forEach((mediaEl) => {
  if (!mediaEl) return;
  mediaEl.addEventListener("error", showPlayerUnsupportedError);
  mediaEl.addEventListener("play", syncPlayerPlayState);
  mediaEl.addEventListener("pause", syncPlayerPlayState);
  mediaEl.addEventListener("ended", syncPlayerPlayState);
  mediaEl.addEventListener("timeupdate", () => {
    if (!isSeekingPlayer) syncPlayerTimeUI();
  });
  mediaEl.addEventListener("loadedmetadata", syncPlayerTimeUI);
  mediaEl.addEventListener("progress", syncPlayerTimeUI);
  mediaEl.addEventListener("volumechange", syncPlayerVolumeUI);
});

if (playerVideo) {
  playerVideo.addEventListener("click", togglePlayerPlayPause);
  playerVideo.addEventListener("dblclick", () => {
    if (!playerStage) return;
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else playerStage.requestFullscreen().catch(() => {});
  });
}
if (playerCenterPlay) playerCenterPlay.addEventListener("click", togglePlayerPlayPause);
if (btnPlayerPlayPause) btnPlayerPlayPause.addEventListener("click", togglePlayerPlayPause);

if (playerSeekWrap) {
  const seekAtClientX = (clientX, commitTime) => {
    const el = getActiveMediaEl();
    if (!el || !Number.isFinite(el.duration) || el.duration <= 0) return;
    const rect = playerSeekWrap.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / Math.max(1, rect.width)));
    const targetTime = ratio * el.duration;
    if (playerSeekTooltip) {
      playerSeekTooltip.style.left = `${ratio * 100}%`;
      playerSeekTooltip.textContent = formatSecs(targetTime);
    }
    if (commitTime) {
      el.currentTime = targetTime;
      if (playerSeekFill) playerSeekFill.style.width = `${ratio * 100}%`;
      if (playerSeekThumb) playerSeekThumb.style.left = `${ratio * 100}%`;
      if (playerTimeDisplay) {
        playerTimeDisplay.textContent = `${formatSecs(targetTime)} / ${formatSecs(el.duration)}`;
      }
    }
  };

  playerSeekWrap.addEventListener("pointermove", (e) => {
    seekAtClientX(e.clientX, isSeekingPlayer);
  });
  playerSeekWrap.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    isSeekingPlayer = true;
    playerSeekWrap.classList.add("seeking");
    try {
      playerSeekWrap.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    seekAtClientX(e.clientX, true);
  });
  const endSeek = (e) => {
    if (!isSeekingPlayer) return;
    isSeekingPlayer = false;
    playerSeekWrap.classList.remove("seeking");
    try {
      playerSeekWrap.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    syncPlayerTimeUI();
  };
  playerSeekWrap.addEventListener("pointerup", endSeek);
  playerSeekWrap.addEventListener("pointercancel", endSeek);
}

if (btnPlayerMute) {
  btnPlayerMute.addEventListener("click", () => {
    const el = getActiveMediaEl();
    if (!el) return;
    if (el.muted || el.volume === 0) {
      el.muted = false;
      el.volume = lastSavedVolume > 0 ? lastSavedVolume : 1;
    } else {
      lastSavedVolume = el.volume;
      el.muted = true;
    }
  });
}

if (playerVolumeSlider) {
  playerVolumeSlider.addEventListener("input", () => {
    const el = getActiveMediaEl();
    if (!el) return;
    const val = Math.min(1, Math.max(0, parseFloat(playerVolumeSlider.value) || 0));
    el.volume = val;
    el.muted = val === 0;
    if (val > 0) lastSavedVolume = val;
  });
}

if (btnPlayerCc) {
  btnPlayerCc.addEventListener("click", () => {
    if (!playerVideo || !playerVideo.textTracks || playerVideo.textTracks.length === 0) return;
    const nextActive = !btnPlayerCc.classList.contains("active");
    btnPlayerCc.classList.toggle("active", nextActive);
    for (let i = 0; i < playerVideo.textTracks.length; i++) {
      playerVideo.textTracks[i].mode = nextActive && i === 0 ? "showing" : "hidden";
    }
  });
}

if (btnPlayerFullscreen) {
  btnPlayerFullscreen.addEventListener("click", () => {
    if (!playerStage) return;
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else playerStage.requestFullscreen().catch(() => {});
  });
}

if (btnPlayerClose) btnPlayerClose.addEventListener("click", closeMediaPlayer);
if (playerModal) {
  playerModal.addEventListener("click", (e) => {
    if (e.target === playerModal) closeMediaPlayer();
  });
}

const openCurrentExternally = () => {
  if (!currentPlayerPath) return;
  const pathToOpen = currentPlayerPath;
  closeMediaPlayer();
  invoke("open_file", { path: pathToOpen }).catch((err) => alert(String(err)));
};
if (btnPlayerExternal) btnPlayerExternal.addEventListener("click", openCurrentExternally);
if (btnPlayerErrorExternal) btnPlayerErrorExternal.addEventListener("click", openCurrentExternally);

if (btnPlayerFolder) {
  btnPlayerFolder.addEventListener("click", () => {
    if (currentPlayerPath) {
      invoke("reveal_file", { path: currentPlayerPath }).catch((err) => alert(String(err)));
    }
  });
}

if (btnPlayerBack) {
  btnPlayerBack.addEventListener("click", () => {
    const el = getActiveMediaEl();
    if (el && Number.isFinite(el.currentTime)) {
      el.currentTime = Math.max(0, el.currentTime - 10);
      syncPlayerTimeUI();
    }
  });
}
if (btnPlayerFwd) {
  btnPlayerFwd.addEventListener("click", () => {
    const el = getActiveMediaEl();
    if (el && Number.isFinite(el.currentTime)) {
      el.currentTime = Math.min(el.duration || el.currentTime + 10, el.currentTime + 10);
      syncPlayerTimeUI();
    }
  });
}

playerSpeedBtns.forEach((btn) => {
  btn.addEventListener("click", () => setPlayerSpeed(btn.dataset.speed));
});

document.addEventListener("keydown", (e) => {
  if (!playerModal || playerModal.style.display === "none") return;
  const activeTag = document.activeElement ? document.activeElement.tagName : "";
  if (activeTag === "INPUT" || activeTag === "TEXTAREA" || activeTag === "SELECT") return;
  const el = getActiveMediaEl();
  if (!el) return;

  if (e.code === "Space") {
    e.preventDefault();
    togglePlayerPlayPause();
  } else if (e.key === "ArrowLeft") {
    e.preventDefault();
    el.currentTime = Math.max(0, (el.currentTime || 0) - 5);
    syncPlayerTimeUI();
  } else if (e.key === "ArrowRight") {
    e.preventDefault();
    el.currentTime = Math.min(el.duration || (el.currentTime || 0) + 5, (el.currentTime || 0) + 5);
    syncPlayerTimeUI();
  } else if (e.key.toLowerCase() === "f" && currentPlayerKind === "video" && playerStage) {
    e.preventDefault();
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else playerStage.requestFullscreen().catch(() => {});
  } else if (e.key.toLowerCase() === "m") {
    e.preventDefault();
    if (btnPlayerMute) btnPlayerMute.click();
  }
});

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
const btnClearUrl = document.getElementById("btn-clear-url");
const btnFetch = document.getElementById("btn-fetch");
const fetchError = document.getElementById("fetch-error");
const previewCard = document.getElementById("preview-card");
const previewThumb = document.getElementById("preview-thumb");
const previewBackdrop = document.getElementById("preview-backdrop");
const previewDurationBadge = document.getElementById("preview-duration-badge");
const previewTitle = document.getElementById("preview-title");
const previewTitleEditWrap = document.getElementById("preview-title-edit-wrap");
const previewTitleInput = document.getElementById("preview-title-input");
const previewMeta = document.getElementById("preview-meta");
const btnClearPreview = document.getElementById("btn-clear-preview");
const btnStartDownload = document.getElementById("btn-start-download");
const btnDownloadLabel = btnStartDownload.querySelector("span");

function syncUrlClearButton() {
  if (!btnClearUrl || !urlInput) return;
  btnClearUrl.style.display = urlInput.value.trim().length > 0 ? "inline-flex" : "none";
}

if (urlInput) {
  urlInput.addEventListener("input", syncUrlClearButton);
}

if (btnClearUrl) {
  btnClearUrl.addEventListener("click", () => {
    urlInput.value = "";
    syncUrlClearButton();
    urlInput.focus();
  });
}

function clearVideoPreview() {
  currentVideoInfo = null;
  urlInput.value = "";
  syncUrlClearButton();
  fetchError.style.display = "none";

  if (previewCard) {
    previewCard.classList.remove("is-loaded", "is-fetching");
    previewCard.classList.add("is-idle");
  }

  previewThumb.src = "";
  previewThumb.style.display = "none";
  if (previewBackdrop) {
    previewBackdrop.classList.remove("visible");
    previewBackdrop.style.backgroundImage = "";
  }
  if (previewDurationBadge) {
    previewDurationBadge.style.display = "none";
    previewDurationBadge.textContent = "";
  }

  previewTitle.textContent = t("preview_placeholder_title");
  previewTitle.style.display = "block";
  if (previewTitleEditWrap) previewTitleEditWrap.style.display = "none";
  if (previewTitleInput) previewTitleInput.value = "";
  previewMeta.textContent = t("preview_placeholder_meta");

  initTrimBar(0);
  playlistPanel.style.display = "none";
  playlistItemsList.innerHTML = "";

  if (subtitleSelect) {
    subtitleSelect.innerHTML = `<option value="">${escapeHtml(t("subtitle_none"))}</option>`;
    subtitleSelect.value = "";
    subtitleSelect.style.display = "none";
  }

  btnStartDownload.disabled = true;
  if (btnDownloadLabel) btnDownloadLabel.textContent = t("btn_download");
  if (btnClearPreview) btnClearPreview.style.display = "none";
  urlInput.focus();
}

if (btnClearPreview) {
  btnClearPreview.addEventListener("click", clearVideoPreview);
}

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
  syncUrlClearButton();
  if (previewCard) {
    previewCard.classList.remove("is-idle");
    previewCard.classList.add("is-fetching");
  }

  try {
    const info = await invoke("fetch_video_info", { url });
    currentVideoInfo = info;
    if (previewCard) {
      previewCard.classList.remove("is-idle", "is-fetching");
      previewCard.classList.add("is-loaded");
    }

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

    if (subtitleSelect) {
      const subTracks = Array.isArray(info.subtitles) ? info.subtitles : [];
      subtitleSelect.innerHTML =
          `<option value="">${escapeHtml(t("subtitle_none"))}</option>` +
          subTracks
              .map(
                  (tr) =>
                      `<option value="${escapeHtml(tr.code)}" data-auto="${tr.is_auto ? "1" : "0"}">${escapeHtml(tr.label)}</option>`
              )
              .join("");
      subtitleSelect.value = "";
      updateSubtitleSelectVisibility();
    }

    if (info.is_playlist && Array.isArray(info.entries) && info.entries.length > 0) {
      previewTitle.textContent = info.title;
      previewTitle.style.display = "block";
      if (previewTitleEditWrap) previewTitleEditWrap.style.display = "none";
      initTrimBar(0);
      renderPlaylistEntries(info.entries);
    } else {
      previewTitle.style.display = "none";
      if (previewTitleEditWrap) previewTitleEditWrap.style.display = "flex";
      if (previewTitleInput) previewTitleInput.value = info.title;
      playlistPanel.style.display = "none";
      initTrimBar(info.duration_secs);
      btnStartDownload.disabled = false;
    }
    if (btnClearPreview) btnClearPreview.style.display = "inline-flex";
  } catch (err) {
    if (previewCard) {
      previewCard.classList.remove("is-fetching");
      if (!currentVideoInfo) previewCard.classList.add("is-idle");
    }
    fetchError.textContent = String(err);
    fetchError.style.display = "block";
  } finally {
    btnFetch.disabled = false;
    btnFetch.textContent = t("fetch");
  }
}

function isHttpUrl(str) {
  try {
    const u = new URL(String(str).trim());
    return (u.protocol === "http:" || u.protocol === "https:") && u.hostname.includes(".");
  } catch {
    return false;
  }
}

btnFetch.addEventListener("click", handleFetch);
urlInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") handleFetch();
});

requestAnimationFrame(() => {
  if (urlInput) urlInput.focus();
});

urlInput.addEventListener("paste", () => {
  setTimeout(() => {
    const pasted = urlInput.value.trim();
    if (isHttpUrl(pasted) && !btnFetch.disabled) {
      handleFetch();
    }
  }, 0);
});

document.addEventListener("paste", (e) => {
  const activeTag = document.activeElement ? document.activeElement.tagName : "";
  if (activeTag === "INPUT" || activeTag === "TEXTAREA" || activeTag === "SELECT") return;
  const downloadTab = document.getElementById("tab-download");
  if (!downloadTab || !downloadTab.classList.contains("active")) return;

  const pasted = (e.clipboardData && e.clipboardData.getData("text") || "").trim();
  if (isHttpUrl(pasted)) {
    e.preventDefault();
    urlInput.value = pasted;
    syncUrlClearButton();
    if (!btnFetch.disabled) {
      handleFetch();
    }
  }
});

document.addEventListener("keydown", (e) => {
  if (!(e.ctrlKey || e.metaKey) || e.altKey || e.shiftKey) return;
  const activeTag = document.activeElement ? document.activeElement.tagName : "";
  if (activeTag === "INPUT" || activeTag === "TEXTAREA" || activeTag === "SELECT") return;
  const tabMap = { "1": "download", "2": "convert", "3": "editor", "4": "library", "5": "history", "6": "settings" };
  if (tabMap[e.key]) {
    e.preventDefault();
    switchTab(tabMap[e.key]);
  }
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
const downloadCardPayloads = new WeakMap();
const DOWNLOAD_QUEUE_STORAGE_KEY = "vidra_saved_queue_v1";
let hasRestoredDownloadQueue = false;

function savePersistedDownloadQueue() {
  try {
    const items = [];
    queueList.querySelectorAll(".queue-card").forEach((card) => {
      const state = card.dataset.state;
      if (state === "running" || state === "queued" || state === "paused") {
        const payload = downloadCardPayloads.get(card);
        if (payload) {
          items.push(payload);
        }
      }
    });
    if (items.length === 0) {
      localStorage.removeItem(DOWNLOAD_QUEUE_STORAGE_KEY);
    } else {
      localStorage.setItem(DOWNLOAD_QUEUE_STORAGE_KEY, JSON.stringify(items.slice(0, 100)));
    }
  } catch {
    // ignore storage errors
  }
}

function restorePersistedDownloadQueue() {
  if (hasRestoredDownloadQueue) return;
  hasRestoredDownloadQueue = true;
  try {
    const raw = localStorage.getItem(DOWNLOAD_QUEUE_STORAGE_KEY);
    if (!raw) return;
    const items = JSON.parse(raw);
    if (!Array.isArray(items) || items.length === 0) return;

    const emptyBox = queueList.querySelector(".empty-queue-box");
    if (emptyBox) emptyBox.remove();

    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      if (!item || !item.jobParams || !item.jobParams.url) continue;
      createDownloadCard(
          item.info || { title: item.jobParams.url, thumbnail: "" },
          item.jobParams,
          null,
          true
      );
    }
  } catch {
    // ignore corrupt storage
  }
}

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
  savePersistedDownloadQueue();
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

function syncCardPauseButton(card) {
  const pauseBtn = card.querySelector(".pause-resume-btn");
  if (!pauseBtn) return;
  const state = card.dataset.state;
  const isPausing = card.dataset.pausing === "1";

  if (state === "done" || state === "retry") {
    pauseBtn.style.display = "none";
    pauseBtn.classList.remove("is-pause", "is-resume");
    return;
  }

  pauseBtn.style.display = "flex";
  if (state === "paused" || isPausing) {
    pauseBtn.classList.remove("is-pause");
    pauseBtn.classList.add("is-resume");
    pauseBtn.title = t("resume_title");
    pauseBtn.innerHTML = ICON_PLAY;
  } else {
    pauseBtn.classList.remove("is-resume");
    pauseBtn.classList.add("is-pause");
    pauseBtn.title = t("pause_title");
    pauseBtn.innerHTML = ICON_PAUSE;
  }
}

function updateCancelAllVisibility() {
  const cards = Array.from(queueList.querySelectorAll(".queue-card"));
  const hasRunningOrQueued = cards.some(
      (c) => (c.dataset.state === "running" && c.dataset.pausing !== "1") || c.dataset.state === "queued"
  );
  const hasPausedOrPausing = cards.some(
      (c) => c.dataset.state === "paused" || c.dataset.pausing === "1"
  );
  const hasAnyActive = hasRunningOrQueued || hasPausedOrPausing;

  if (btnCancelAll) {
    btnCancelAll.style.display = hasAnyActive ? "inline-flex" : "none";
  }
  if (btnPauseAll) {
    btnPauseAll.style.display = hasRunningOrQueued ? "inline-flex" : "none";
  }
  if (btnResumeAll) {
    btnResumeAll.style.display = hasPausedOrPausing ? "inline-flex" : "none";
  }
  if (!hasAnyActive) {
    isDownloadQueuePaused = false;
  }
  if (queueCountPill) {
    queueCountPill.textContent = String(cards.length);
    queueCountPill.style.display = cards.length > 0 ? "inline-flex" : "none";
  }
  if (navBadgeDownload) {
    const activeTotal = cards.filter(
        (c) => c.dataset.state === "running" || c.dataset.state === "queued" || c.dataset.state === "paused"
    ).length;
    navBadgeDownload.textContent = String(activeTotal);
    navBadgeDownload.style.display = activeTotal > 0 ? "inline-flex" : "none";
  }
  updateReorderButtonStates();
  savePersistedDownloadQueue();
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
  const actionBtn = card.querySelector(".queue-main-action") || card.querySelector(".action-square-btn");
  const playBtn = card.querySelector(".play-file-btn");
  if (playBtn) playBtn.style.display = "none";

  fill.style.width = "0%";
  fill.style.background = "var(--danger)";
  sub.style.color = "var(--danger-text)";
  sub.textContent = message;

  actionBtn.classList.remove("done-btn");
  actionBtn.classList.add("retry-btn");
  actionBtn.title = t("retry_title");
  actionBtn.innerHTML = ICON_RETRY;
  syncCardPauseButton(card);
  updateCancelAllVisibility();
  if (card.parentNode === queueList) {
    checkQueueCompletion();
  }
}

function createDownloadCard(info, jobParams, insertAnchor = null, startPaused = false) {
  const emptyBox = queueList.querySelector(".empty-queue-box");
  if (emptyBox) emptyBox.remove();

  const card = document.createElement("div");
  card.className = "queue-card";
  downloadCardPayloads.set(card, {
    info: { title: info.title || jobParams.url, thumbnail: info.thumbnail || "" },
    jobParams: { ...jobParams },
  });

  const isTrimmed = jobParams.startSec !== null && jobParams.endSec !== null;
  const rangeTag = isTrimmed
      ? ` · ${formatSecs(jobParams.startSec)}-${formatSecs(jobParams.endSec)}`
      : "";
  const subTag =
      jobParams.mode !== "audio" && jobParams.subtitleLang
          ? ` · CC: ${jobParams.subtitleLang}`
          : "";

  const badgeText =
      jobParams.mode === "audio"
          ? `${jobParams.format}${rangeTag}`
          : `${jobParams.quality} ${jobParams.format}${rangeTag}${subTag}`;

  const thumbHtml = info.thumbnail
      ? `<img src="${escapeHtml(info.thumbnail)}" style="width:100%;height:100%;object-fit:cover;" alt="" />`
      : `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`;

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
      <div class="queue-title-row">
        <div class="queue-title">${escapeHtml(info.title)}</div>
        <span class="queue-format-badge">${escapeHtml(badgeText)}</span>
      </div>
      <div class="progress-track"><div class="progress-fill" style="width: 0%;"></div></div>
      <div class="queue-sub">${escapeHtml(t("queued_waiting"))}</div>
    </div>
    <div class="queue-card-actions">
      <button type="button" class="action-square-btn play-file-btn" style="display: none;" title="${escapeHtml(t("play_file_title"))}">${ICON_PLAY}</button>
      <button type="button" class="action-square-btn pause-resume-btn is-pause" title="${escapeHtml(t("pause_title"))}">${ICON_PAUSE}</button>
      <button type="button" class="action-square-btn queue-main-action" title="${escapeHtml(t("cancel_title"))}">${ICON_CANCEL}</button>
    </div>
  `;

  const actionBtn = card.querySelector(".queue-main-action");
  const playBtn = card.querySelector(".play-file-btn");
  const pauseBtn = card.querySelector(".pause-resume-btn");
  const btnMoveUp = card.querySelector(".btn-move-up");
  const btnMoveDown = card.querySelector(".btn-move-down");
  const fill = card.querySelector(".progress-fill");
  const sub = card.querySelector(".queue-sub");

  pauseBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    const state = card.dataset.state;
    const isPausing = card.dataset.pausing === "1";

    if (state === "paused") {
      isDownloadQueuePaused = false;
      card.dataset.pausing = "0";
      card.dataset.state = "queued";
      sub.classList.remove("done-text");
      sub.style.color = "";
      sub.textContent = t("queued_waiting");
      syncCardPauseButton(card);
      syncPendingQueueOrderFromDom();
      pumpDownloadQueue();
    } else if (state === "queued") {
      removeFromPendingQueue(card);
      card.dataset.pausing = "0";
      card.dataset.state = "paused";
      sub.textContent = t("paused");
      syncCardPauseButton(card);
      updateCancelAllVisibility();
    } else if (state === "running" && !isPausing) {
      card.dataset.pausing = "1";
      sub.textContent = t("paused");
      syncCardPauseButton(card);
      updateCancelAllVisibility();
      if (card.dataset.taskId) {
        invoke("cancel_task", { id: card.dataset.taskId });
      }
    }
  });

  playBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    if (card.dataset.outputPath) {
      invoke("open_file", { path: card.dataset.outputPath }).catch((err) => alert(String(err)));
    }
  });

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
    card.dataset.outputPath = "";
    card.classList.remove("finished");
    playBtn.style.display = "none";

    fill.classList.remove("done");
    fill.style.background = "";
    fill.style.width = "0%";
    sub.classList.remove("done-text");
    sub.style.color = "";
    sub.textContent = t("starting_download");

    actionBtn.classList.remove("done-btn", "retry-btn");
    actionBtn.title = t("cancel_title");
    actionBtn.innerHTML = ICON_CANCEL;
    syncCardPauseButton(card);
    updateCancelAllVisibility();

    invoke("start_download", {
      id: taskId,
      url: jobParams.url,
      title: info.title,
      customFilename: jobParams.customFilename || null,
      mode: jobParams.mode,
      quality: jobParams.quality,
      format: jobParams.format,
      startSec: jobParams.startSec,
      endSec: jobParams.endSec,
      subtitleLang: jobParams.subtitleLang || null,
      subtitleAuto: jobParams.subtitleAuto === true,
      audioBitrate: jobParams.audioBitrate || null,
      playlistFolder: jobParams.playlistFolder || null,
      playlistIndex: jobParams.playlistIndex || null,
    }).catch((err) => {
      batchFailedOrCancelledCount++;
      setCardRetryState(card, String(err));
    });
  };

  downloadStartRunners.set(card, startNow);

  const enqueueJob = (forcePaused = false) => {
    const shouldPause = forcePaused || isDownloadQueuePaused;
    card.dataset.pausing = "0";
    card.dataset.state = shouldPause ? "paused" : "queued";
    card.classList.remove("finished");
    fill.classList.remove("done");
    fill.style.background = "";
    fill.style.width = "0%";
    sub.classList.remove("done-text");
    sub.style.color = "";
    sub.textContent = shouldPause ? t("paused") : t("queued_waiting");
    actionBtn.classList.remove("done-btn", "retry-btn");
    actionBtn.title = t("cancel_title");
    actionBtn.innerHTML = ICON_CANCEL;
    syncCardPauseButton(card);

    if (!shouldPause) {
      pendingDownloadRunners.push({ card, startNow });
    }
    pumpDownloadQueue();
  };

  actionBtn.addEventListener("click", () => {
    const state = card.dataset.state;
    if (state === "done") {
      if (card.dataset.outputPath) {
        invoke("reveal_file", { path: card.dataset.outputPath }).catch(() => invoke("open_downloads_folder"));
      } else {
        invoke("open_downloads_folder");
      }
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
    queueList.append(card);
  }
  enqueueJob(startPaused);
}

listen("download-progress", (event) => {
  const { id, status, percent, message, output_path } = event.payload;
  const card = document.getElementById(`queue-${id}`);
  if (!card) return;

  const fill = card.querySelector(".progress-fill");
  const sub = card.querySelector(".queue-sub");
  const actionBtn = card.querySelector(".queue-main-action") || card.querySelector(".action-square-btn");
  const playBtn = card.querySelector(".play-file-btn");

  if (status === "done") {
    batchCompletedCount++;
    releaseDownloadSlot(card);
    card.dataset.state = "done";
    card.dataset.outputPath = output_path || "";
    card.classList.add("finished");
    fill.style.width = "100%";
    fill.classList.add("done");
    sub.classList.add("done-text");
    sub.textContent = t("done_saved");
    actionBtn.classList.remove("retry-btn");
    actionBtn.classList.add("done-btn");
    actionBtn.title = output_path ? t("show_in_folder_title") : t("open_folder_title");
    actionBtn.innerHTML = ICON_DONE;
    if (playBtn && output_path) {
      playBtn.style.display = "flex";
    }
    syncCardPauseButton(card);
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
      syncCardPauseButton(card);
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
            audioBitrate: currentMode === "audio" && audioBitrateSelect ? audioBitrateSelect.value : null,
            startSec: null,
            endSec: null,
            playlistFolder: currentVideoInfo.title,
            playlistIndex: entry.index,
          }
      );
    }
    return;
  }

  const isTrimmed = trimMaxSec > 0 && (trimStartSec > 0 || trimEndSec < trimMaxSec);
  const selectedSubOpt =
      currentMode === "video" && subtitleSelect && subtitleSelect.value
          ? subtitleSelect.options[subtitleSelect.selectedIndex]
          : null;
  const editedTitle = previewTitleInput ? previewTitleInput.value.trim() : "";
  const effectiveTitle = editedTitle || currentVideoInfo.title;
  const customFilename = editedTitle && editedTitle !== currentVideoInfo.title ? editedTitle : null;

  createDownloadCard(
      { ...currentVideoInfo, title: effectiveTitle },
      {
        url: currentVideoInfo.url,
        customFilename,
        mode: currentMode,
        quality: qualitySelect.value,
        format: formatSelect.value,
        audioBitrate: currentMode === "audio" && audioBitrateSelect ? audioBitrateSelect.value : null,
        startSec: isTrimmed ? trimStartSec : null,
        endSec: isTrimmed ? trimEndSec : null,
        subtitleLang: selectedSubOpt ? selectedSubOpt.value : null,
        subtitleAuto: selectedSubOpt ? selectedSubOpt.dataset.auto === "1" : false,
        playlistFolder: null,
        playlistIndex: null,
      }
  );
});

// ==========================================
// TOPLU LİNK EKLEME (BATCH URL IMPORT)
// ==========================================
const btnBatchImport = document.getElementById("btn-batch-import");
const batchModal = document.getElementById("batch-modal");
const batchUrlsTextarea = document.getElementById("batch-urls-textarea");
const btnBatchLoadTxt = document.getElementById("btn-batch-load-txt");
const btnBatchCancel = document.getElementById("btn-batch-cancel");
const btnBatchEnqueue = document.getElementById("btn-batch-enqueue");

function openBatchModal() {
  if (!batchModal) return;
  batchModal.style.display = "flex";
  if (batchUrlsTextarea) {
    batchUrlsTextarea.focus();
  }
}

function closeBatchModal() {
  if (!batchModal) return;
  batchModal.style.display = "none";
}

if (btnBatchImport) {
  btnBatchImport.addEventListener("click", openBatchModal);
}
if (btnBatchCancel) {
  btnBatchCancel.addEventListener("click", closeBatchModal);
}
if (batchModal) {
  batchModal.addEventListener("click", (e) => {
    if (e.target === batchModal) closeBatchModal();
  });
}
if (btnBatchLoadTxt) {
  btnBatchLoadTxt.addEventListener("click", async () => {
    try {
      const selected = await open({
        multiple: false,
        filters: [{ name: "Text Files", extensions: ["txt"] }],
      });
      if (selected && typeof selected === "string") {
        const content = await invoke("read_text_file", { path: selected });
        if (batchUrlsTextarea) {
          const existing = batchUrlsTextarea.value.trim();
          batchUrlsTextarea.value = existing ? `${existing}\n${content.trim()}` : content.trim();
        }
      }
    } catch (err) {
      console.error("Load txt error:", err);
    }
  });
}
if (btnBatchEnqueue) {
  btnBatchEnqueue.addEventListener("click", () => {
    if (!batchUrlsTextarea) return;
    const rawLines = batchUrlsTextarea.value
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter((l) => isHttpUrl(l));
    const uniqueUrls = Array.from(new Set(rawLines));
    if (uniqueUrls.length === 0) return;

    const emptyBox = queueList.querySelector(".empty-queue-box");
    if (emptyBox) emptyBox.remove();

    uniqueUrls.forEach((u) => {
      createDownloadCard(
          { title: u, thumbnail: "" },
          {
            url: u,
            mode: currentMode,
            quality: qualitySelect.value,
            format: formatSelect.value,
            startSec: null,
            endSec: null,
            subtitleLang: null,
            subtitleAuto: false,
            playlistFolder: null,
            playlistIndex: null,
          }
      );
    });

    batchUrlsTextarea.value = "";
    closeBatchModal();
  });
}

if (btnPauseAll) {
  btnPauseAll.addEventListener("click", () => {
    isDownloadQueuePaused = true;
    pendingDownloadRunners.length = 0;

    queueList.querySelectorAll('.queue-card[data-state="queued"]').forEach((card) => {
      card.dataset.state = "paused";
      const sub = card.querySelector(".queue-sub");
      if (sub) sub.textContent = t("paused");
      syncCardPauseButton(card);
    });

    queueList.querySelectorAll('.queue-card[data-state="running"]').forEach((card) => {
      card.dataset.pausing = "1";
      const sub = card.querySelector(".queue-sub");
      if (sub) sub.textContent = t("paused");
      syncCardPauseButton(card);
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
      syncCardPauseButton(card);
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

const stagedFileSizes = new Map();
const convertTrimSection = document.getElementById("convert-trim-section");
const convertTrimTrackFill = document.getElementById("convert-trim-track-fill");
const convertRangeStart = document.getElementById("convert-range-start");
const convertRangeEnd = document.getElementById("convert-range-end");
const inputConvertTrimStart = document.getElementById("input-convert-trim-start");
const inputConvertTrimEnd = document.getElementById("input-convert-trim-end");
const convertTrimDurationLabel = document.getElementById("convert-trim-duration-label");
const btnConvertTrimReset = document.getElementById("btn-convert-trim-reset");

let convTrimMaxSec = 0;
let convTrimStartSec = 0;
let convTrimEndSec = 0;
let convTrimFilePath = null;

function updateConvertTrimDisplay() {
  if (!convertTrimSection || convTrimMaxSec <= 0) return;
  convertRangeStart.value = String(convTrimStartSec);
  convertRangeEnd.value = String(convTrimEndSec);
  inputConvertTrimStart.value = formatSecs(convTrimStartSec);
  inputConvertTrimEnd.value = formatSecs(convTrimEndSec);

  const leftPct = (convTrimStartSec / convTrimMaxSec) * 100;
  const widthPct = ((convTrimEndSec - convTrimStartSec) / convTrimMaxSec) * 100;
  convertTrimTrackFill.style.left = `${leftPct}%`;
  convertTrimTrackFill.style.width = `${Math.max(0, widthPct)}%`;

  if (convTrimStartSec > convTrimMaxSec * 0.5) {
    convertRangeStart.style.zIndex = "3";
    convertRangeEnd.style.zIndex = "2";
  } else {
    convertRangeStart.style.zIndex = "2";
    convertRangeEnd.style.zIndex = "3";
  }

  const isTrimmed = convTrimStartSec > 0 || convTrimEndSec < convTrimMaxSec;
  if (isTrimmed) {
    const clipLen = Math.max(1, convTrimEndSec - convTrimStartSec);
    convertTrimDurationLabel.textContent = formatSecs(clipLen);
    convertTrimDurationLabel.classList.add("active-trim");
    btnConvertTrimReset.style.display = "flex";
  } else {
    convertTrimDurationLabel.textContent = t("trim_full_video");
    convertTrimDurationLabel.classList.remove("active-trim");
    btnConvertTrimReset.style.display = "none";
  }
}

function resetConvertTrimBar() {
  convTrimMaxSec = 0;
  convTrimStartSec = 0;
  convTrimEndSec = 0;
  convTrimFilePath = null;
  if (convertTrimSection) convertTrimSection.style.display = "none";
}

function syncConvertTrimForStagedFiles() {
  if (stagedConvertFiles.length !== 1) {
    resetConvertTrimBar();
    return;
  }
  const singlePath = stagedConvertFiles[0];
  if (singlePath === convTrimFilePath && convTrimMaxSec > 1) return;

  convTrimFilePath = singlePath;
  invoke("get_media_duration", { path: singlePath })
      .then((durSecs) => {
        if (stagedConvertFiles.length !== 1 || stagedConvertFiles[0] !== singlePath) return;
        if (!durSecs || durSecs <= 1) {
          resetConvertTrimBar();
          return;
        }
        convTrimMaxSec = durSecs;
        convTrimStartSec = 0;
        convTrimEndSec = durSecs;
        convertRangeStart.min = "0";
        convertRangeStart.max = String(durSecs);
        convertRangeEnd.min = "0";
        convertRangeEnd.max = String(durSecs);
        convertTrimSection.style.display = "block";
        updateConvertTrimDisplay();
      })
      .catch(() => resetConvertTrimBar());
}

if (convertRangeStart) {
  convertRangeStart.addEventListener("input", () => {
    let val = parseInt(convertRangeStart.value, 10) || 0;
    if (val >= convTrimEndSec) val = Math.max(0, convTrimEndSec - 1);
    convTrimStartSec = val;
    updateConvertTrimDisplay();
  });
}
if (convertRangeEnd) {
  convertRangeEnd.addEventListener("input", () => {
    let val = parseInt(convertRangeEnd.value, 10) || convTrimMaxSec;
    if (val <= convTrimStartSec) val = Math.min(convTrimMaxSec, convTrimStartSec + 1);
    convTrimEndSec = val;
    updateConvertTrimDisplay();
  });
}
if (inputConvertTrimStart) {
  const commitConvStart = () => {
    const parsed = parseTimeString(inputConvertTrimStart.value);
    if (parsed !== null && convTrimMaxSec > 0) {
      convTrimStartSec = Math.min(Math.max(0, parsed), Math.max(0, convTrimEndSec - 1));
    }
    updateConvertTrimDisplay();
  };
  inputConvertTrimStart.addEventListener("blur", commitConvStart);
  inputConvertTrimStart.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      commitConvStart();
      inputConvertTrimStart.blur();
    }
  });
}
if (inputConvertTrimEnd) {
  const commitConvEnd = () => {
    const parsed = parseTimeString(inputConvertTrimEnd.value);
    if (parsed !== null && convTrimMaxSec > 0) {
      convTrimEndSec = Math.max(
          Math.min(convTrimMaxSec, parsed),
          Math.min(convTrimMaxSec, convTrimStartSec + 1)
      );
    }
    updateConvertTrimDisplay();
  };
  inputConvertTrimEnd.addEventListener("blur", commitConvEnd);
  inputConvertTrimEnd.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      commitConvEnd();
      inputConvertTrimEnd.blur();
    }
  });
}
if (btnConvertTrimReset) {
  btnConvertTrimReset.addEventListener("click", () => {
    convTrimStartSec = 0;
    convTrimEndSec = convTrimMaxSec;
    updateConvertTrimDisplay();
  });
}

function renderStagedFiles() {
  if (stagedConvertFiles.length === 0) {
    stagedFilesList.style.display = "none";
    stagedFilesList.innerHTML = "";
    convertDropzone.classList.remove("has-files");
    btnStartConvert.disabled = true;
    btnConvertLabel.textContent = t("btn_convert");
    resetConvertTrimBar();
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
        const sizeStr = stagedFileSizes.get(filePath) || "";
        return `
        <div class="staged-file-item">
          <div class="staged-file-info">
            <span class="file-ext-badge">${escapeHtml(ext)}</span>
            <span class="staged-file-name" title="${escapeHtml(filePath)}">${escapeHtml(fileName)}</span>
            ${sizeStr ? `<span class="staged-file-size">${escapeHtml(sizeStr)}</span>` : ""}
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

  syncConvertTrimForStagedFiles();
}

function addFilesToStage(paths) {
  if (!paths || paths.length === 0) return;
  switchTab("convert");

  const added = [];
  paths.forEach((p) => {
    if (!stagedConvertFiles.includes(p)) {
      stagedConvertFiles.push(p);
      added.push(p);
    }
  });
  renderStagedFiles();

  if (added.length > 0) {
    invoke("get_file_sizes", { paths: added })
        .then((sizes) => {
          if (sizes && typeof sizes === "object") {
            Object.entries(sizes).forEach(([p, label]) => stagedFileSizes.set(p, label));
            renderStagedFiles();
          }
        })
        .catch(() => {});
  }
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

function createConvertCard(filePath, targetFormat, quality, insertAnchor = null, trimRange = null) {
  const emptyBox = convertQueueList.querySelector(".empty-queue-box");
  if (emptyBox) emptyBox.remove();

  const fileName = filePath.split(/[\\/]/).pop();
  const trimTag =
      trimRange && trimRange.startSec !== null && trimRange.endSec !== null
          ? ` · ${formatSecs(trimRange.startSec)}-${formatSecs(trimRange.endSec)}`
          : "";
  const card = document.createElement("div");
  card.className = "queue-card";

  card.innerHTML = `
    <div class="mini-thumb">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2" ry="2"/></svg>
    </div>
    <div class="queue-details">
      <div class="queue-title">${escapeHtml(fileName)} <span class="arrow-muted">→ ${escapeHtml(targetFormat)}${escapeHtml(trimTag)}</span></div>
      <div class="progress-track"><div class="progress-fill" style="width: 0%;"></div></div>
      <div class="queue-sub">${escapeHtml(t("queued_waiting"))}</div>
    </div>
    <div class="queue-card-actions">
      <button type="button" class="action-square-btn play-file-btn" style="display: none;" title="${escapeHtml(t("play_file_title"))}">${ICON_PLAY}</button>
      <button type="button" class="action-square-btn queue-main-action" title="${escapeHtml(t("cancel_title"))}">${ICON_CANCEL}</button>
    </div>
  `;

  const actionBtn = card.querySelector(".queue-main-action");
  const playBtn = card.querySelector(".play-file-btn");
  const fill = card.querySelector(".progress-fill");
  const sub = card.querySelector(".queue-sub");

  playBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    if (card.dataset.outputPath) {
      invoke("open_file", { path: card.dataset.outputPath }).catch((err) => alert(String(err)));
    }
  });

  const startNow = () => {
    const taskId = `cv-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    card.id = `conv-${taskId}`;
    card.dataset.taskId = taskId;
    card.dataset.state = "running";
    card.dataset.hasConvertSlot = "1";
    card.dataset.outputPath = "";
    card.classList.remove("finished");
    playBtn.style.display = "none";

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
      startSec: trimRange ? trimRange.startSec : null,
      endSec: trimRange ? trimRange.endSec : null,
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
    convertQueueList.append(card);
  }
  enqueueConvertJob();
}

btnStartConvert.addEventListener("click", () => {
  if (stagedConvertFiles.length === 0) return;

  const isConvTrimmed =
      stagedConvertFiles.length === 1 &&
      convTrimMaxSec > 1 &&
      (convTrimStartSec > 0 || convTrimEndSec < convTrimMaxSec);
  const trimRange = isConvTrimmed
      ? { startSec: convTrimStartSec, endSec: convTrimEndSec }
      : null;

  const filesToConvert = [...stagedConvertFiles];
  stagedConvertFiles = [];
  renderStagedFiles();

  const targetFormat = selectedConvertFormat;
  const quality = NO_QUALITY_CONVERT_FORMATS.has(targetFormat)
      ? "Same quality"
      : convertQualitySelect.value;

  const emptyBox = convertQueueList.querySelector(".empty-queue-box");
  if (emptyBox) emptyBox.remove();

  filesToConvert.forEach((filePath) => {
    createConvertCard(filePath, targetFormat, quality, null, trimRange);
  });
});

listen("convert-progress", (event) => {
  const { id, status, percent, message, output_path } = event.payload;
  const card = document.getElementById(`conv-${id}`);
  if (!card) return;

  const fill = card.querySelector(".progress-fill");
  const sub = card.querySelector(".queue-sub");
  const actionBtn = card.querySelector(".queue-main-action") || card.querySelector(".action-square-btn");
  const playBtn = card.querySelector(".play-file-btn");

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
    if (playBtn && output_path) {
      playBtn.style.display = "flex";
    }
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
    const editorTab = document.getElementById("tab-editor");
    if (editorTab && editorTab.classList.contains("active") && editorDropzone) {
      editorDropzone.classList.add("drag-over");
    } else {
      convertDropzone.classList.add("drag-over");
    }
  } else if (type === "leave" || type === "cancel") {
    convertDropzone.classList.remove("drag-over");
    if (editorDropzone) editorDropzone.classList.remove("drag-over");
  } else if (type === "drop") {
    convertDropzone.classList.remove("drag-over");
    if (editorDropzone) editorDropzone.classList.remove("drag-over");
    const paths = event.payload.paths || [];
    const key = paths.join("|");
    const now = Date.now();
    if (key === lastDropKey && now - lastDropTime < 400) return;
    lastDropKey = key;
    lastDropTime = now;

    const editorTab = document.getElementById("tab-editor");
    if (editorTab && editorTab.classList.contains("active") && paths.length > 0) {
      openVideoInEditor(paths[0]);
    } else {
      addFilesToStage(paths);
    }
  }
});

btnClearConvertFinished.addEventListener("click", () => {
  convertQueueList.querySelectorAll(".queue-card.finished").forEach((c) => c.remove());
  ensureConvertEmptyState();
});

// ==========================================
// HAFİF KLASİK VİDEO EDİTÖRÜ (EDITOR SEKMESİ)
// ==========================================
const editorDropzone = document.getElementById("editor-dropzone");
const editorWorkspace = document.getElementById("editor-workspace");
const editorTopActions = document.getElementById("editor-top-actions");
const editorFileNameEl = document.getElementById("editor-file-name");
const editorClipBadge = document.getElementById("editor-clip-badge");
const editorVideo = document.getElementById("editor-video");
const editorCropOverlay = document.getElementById("editor-crop-overlay");
const editorCropLabel = document.getElementById("editor-crop-label");
const btnEditorPlay = document.getElementById("btn-editor-play");
const btnEditorPreviewMute = document.getElementById("btn-editor-preview-mute");
const editorPreviewVolumeSlider = document.getElementById("editor-preview-volume");
const editorTimeLabel = document.getElementById("editor-time-label");
const btnEditorSetIn = document.getElementById("btn-editor-set-in");
const btnEditorSetOut = document.getElementById("btn-editor-set-out");
const editorTrimFill = document.getElementById("editor-trim-fill");
const editorRangeStart = document.getElementById("editor-range-start");
const editorRangeEnd = document.getElementById("editor-range-end");
const inputEditorStart = document.getElementById("input-editor-start");
const inputEditorEnd = document.getElementById("input-editor-end");
const editorTrimSummary = document.getElementById("editor-trim-summary");
const editorAspectPills = document.querySelectorAll("#editor-aspect-pills .sb-cat-pill");
const btnEditorRotLeft = document.getElementById("btn-editor-rot-left");
const btnEditorRotRight = document.getElementById("btn-editor-rot-right");
const btnEditorFlipH = document.getElementById("btn-editor-flip-h");
const btnEditorFlipV = document.getElementById("btn-editor-flip-v");
const editorSpeedPills = document.querySelectorAll("#editor-speed-pills .sb-cat-pill");
const editorVolumeSlider = document.getElementById("editor-volume-slider");
const editorVolumeVal = document.getElementById("editor-volume-val");
const btnEditorMute = document.getElementById("btn-editor-mute");
const editorExportFormat = document.getElementById("editor-export-format");
const editorExportQuality = document.getElementById("editor-export-quality");
const toggleEditorFastCopy = document.getElementById("toggle-editor-fast-copy");
const editorFastCopyWrap = document.getElementById("editor-fast-copy-wrap");
const btnEditorExport = document.getElementById("btn-editor-export");
const editorExportProgress = document.getElementById("editor-export-progress");
const editorProgressFill = document.getElementById("editor-progress-fill");
const editorProgressText = document.getElementById("editor-progress-text");
const btnEditorCancelExport = document.getElementById("btn-editor-cancel-export");
const btnEditorOpenOutput = document.getElementById("btn-editor-open-output");
const btnEditorRevealOutput = document.getElementById("btn-editor-reveal-output");
const btnEditorOpenOther = document.getElementById("btn-editor-open-other");
const btnEditorReset = document.getElementById("btn-editor-reset");
const btnEditorClose = document.getElementById("btn-editor-close");
const editorOverlayPreview = document.getElementById("editor-overlay-preview");
const editorOverlayName = document.getElementById("editor-overlay-name");
const btnEditorPickOverlay = document.getElementById("btn-editor-pick-overlay");
const btnEditorClearOverlay = document.getElementById("btn-editor-clear-overlay");
const editorOverlayControls = document.getElementById("editor-overlay-controls");
const editorPosPills = document.querySelectorAll("#editor-pos-pills .sb-cat-pill");
const editorOverlayScale = document.getElementById("editor-overlay-scale");
const editorOverlayScaleVal = document.getElementById("editor-overlay-scale-val");
const editorOverlayOpacity = document.getElementById("editor-overlay-opacity");
const editorOverlayOpacityVal = document.getElementById("editor-overlay-opacity-val");
const inputEditorOvStart = document.getElementById("input-editor-ov-start");
const inputEditorOvEnd = document.getElementById("input-editor-ov-end");
const editorSubName = document.getElementById("editor-sub-name");
const btnEditorPickSub = document.getElementById("btn-editor-pick-sub");
const btnEditorClearSub = document.getElementById("btn-editor-clear-sub");
const editorSubModeRow = document.getElementById("editor-sub-mode-row");
const editorSubModePills = document.querySelectorAll("#editor-sub-mode-pills .sb-cat-pill");
const editorInspectorTabs = document.querySelectorAll(".editor-itab");
const editorInspectorPanels = document.querySelectorAll(".editor-ipanel");
const btnEditorSnapshot = document.getElementById("btn-editor-snapshot");
const editorSnapshotToast = document.getElementById("editor-snapshot-toast");
const editorTextPreview = document.getElementById("editor-text-preview");
const editorFadeInSelect = document.getElementById("editor-fade-in");
const editorFadeOutSelect = document.getElementById("editor-fade-out");
const btnEditorReverse = document.getElementById("btn-editor-reverse");
const editorPresetPills = document.querySelectorAll("#editor-preset-pills .sb-cat-pill");
const editorBrightnessSlider = document.getElementById("editor-brightness");
const editorBrVal = document.getElementById("editor-br-val");
const editorContrastSlider = document.getElementById("editor-contrast");
const editorCtVal = document.getElementById("editor-ct-val");
const editorSaturationSlider = document.getElementById("editor-saturation");
const editorSatVal = document.getElementById("editor-sat-val");
const editorBlurSlider = document.getElementById("editor-blur");
const editorBlurVal = document.getElementById("editor-blur-val");
const btnEditorStabilize = document.getElementById("btn-editor-stabilize");
const inputEditorText = document.getElementById("input-editor-text");
const editorTextPosPills = document.querySelectorAll("#editor-text-pos-pills .sb-cat-pill");
const editorTextColorDots = document.querySelectorAll("#editor-text-colors .editor-color-dot");
const editorTextSizeSlider = document.getElementById("editor-text-size");
const editorTextSizeVal = document.getElementById("editor-text-size-val");
const btnEditorNormalize = document.getElementById("btn-editor-normalize");
const btnEditorPickMusic = document.getElementById("btn-editor-pick-music");
const btnEditorClearMusic = document.getElementById("btn-editor-clear-music");
const editorMusicName = document.getElementById("editor-music-name");
const editorMusicControls = document.getElementById("editor-music-controls");
const editorMusicModePills = document.querySelectorAll("#editor-music-mode-pills .sb-cat-pill");
const editorMusicVolSlider = document.getElementById("editor-music-vol");
const editorMusicVolVal = document.getElementById("editor-music-vol-val");
const btnEditorAddClip = document.getElementById("btn-editor-add-clip");
const editorClipsList = document.getElementById("editor-clips-list");

let editorFilePath = null;
let editorDuration = 0;
let editorStartSec = 0;
let editorEndSec = 0;
let editorAspect = "original";
let editorRotateDeg = 0;
let editorFlipH = false;
let editorFlipV = false;
let editorSpeed = 1;
let editorVolume = 100;
let editorMute = false;
let editorPreviewVolume = 0.6;
let editorPreviewMuted = false;
try {
  const savedVol = parseFloat(localStorage.getItem("vidra_editor_preview_vol") || "");
  if (Number.isFinite(savedVol) && savedVol >= 0 && savedVol <= 1) {
    editorPreviewVolume = savedVol;
  }
} catch {
  // ignore
}
let activeEditorTaskId = null;
let lastEditorOutputPath = null;
let editorOverlayPath = null;
let editorOverlayStreamUrl = null;
let editorOverlayPosition = "bottom-right";
let editorOverlayCustomX = null;
let editorOverlayCustomY = null;
let editorOverlayScalePct = 25;
let editorOverlayOpacityPct = 100;
let editorSubPath = null;
let editorSubBurn = false;
let editorReverse = false;
let editorFadeIn = 0;
let editorFadeOut = 0;
let editorColorPreset = "none";
let editorBrightness = 0;
let editorContrast = 100;
let editorSaturation = 100;
let editorBlur = 0;
let editorStabilize = false;
let editorTextContent = "";
let editorTextPosition = "bottom";
let editorTextCustomX = null;
let editorTextCustomY = null;
let editorTextColor = "white";
let editorTextSize = 38;
let editorNormalize = false;
let editorMusicPath = null;
let editorMusicReplace = false;
let editorMusicVol = 35;
let editorExtraClips = [];

function editorNeedsReencode() {
  const fmt = editorExportFormat ? editorExportFormat.value.toLowerCase() : "mp4";
  const inExt = editorFilePath ? (editorFilePath.split(".").pop() || "").toLowerCase() : "";
  return (
      editorAspect !== "original" ||
      editorRotateDeg !== 0 ||
      editorFlipH ||
      editorFlipV ||
      Math.abs(editorSpeed - 1) >= 0.01 ||
      editorMute ||
      editorVolume !== 100 ||
      editorReverse ||
      editorFadeIn > 0 ||
      editorFadeOut > 0 ||
      editorColorPreset !== "none" ||
      editorBrightness !== 0 ||
      editorContrast !== 100 ||
      editorSaturation !== 100 ||
      editorBlur > 0 ||
      editorStabilize ||
      editorTextContent.trim().length > 0 ||
      editorNormalize ||
      Boolean(editorMusicPath) ||
      editorExtraClips.length > 0 ||
      Boolean(editorOverlayPath) ||
      (Boolean(editorSubPath) && editorSubBurn) ||
      fmt === "gif" ||
      fmt !== inExt
  );
}

function syncEditorFastCopyUI() {
  if (!toggleEditorFastCopy || !editorFastCopyWrap) return;
  const mustReencode = editorNeedsReencode();
  toggleEditorFastCopy.disabled = mustReencode;
  editorFastCopyWrap.classList.toggle("disabled", mustReencode);
  if (mustReencode) {
    toggleEditorFastCopy.checked = false;
  }
  if (editorExportQuality && editorExportFormat) {
    editorExportQuality.style.display = editorExportFormat.value === "GIF" ? "none" : "inline-flex";
  }
}

function updateEditorVisualPreview() {
  if (!editorVideo) return;
  const sx = editorFlipH ? -1 : 1;
  const sy = editorFlipV ? -1 : 1;
  editorVideo.style.transform = `rotate(${editorRotateDeg}deg) scale(${sx}, ${sy})`;
  const cssFilters = [];
  if (editorColorPreset === "bw") cssFilters.push("grayscale(1)");
  else if (editorColorPreset === "sepia") cssFilters.push("sepia(0.9)");
  else if (editorColorPreset === "vivid") cssFilters.push("contrast(1.12) saturate(1.35)");
  else if (editorColorPreset === "warm") cssFilters.push("sepia(0.22) saturate(1.15)");
  if (editorBrightness !== 0) cssFilters.push(`brightness(${(1 + editorBrightness / 100).toFixed(2)})`);
  if (editorContrast !== 100) cssFilters.push(`contrast(${(editorContrast / 100).toFixed(2)})`);
  if (editorSaturation !== 100) cssFilters.push(`saturate(${(editorSaturation / 100).toFixed(2)})`);
  if (editorBlur > 0) cssFilters.push(`blur(${editorBlur}px)`);
  editorVideo.style.filter = cssFilters.join(" ");
  editorVideo.playbackRate = editorSpeed;
  const effectiveMuted = editorMute || editorPreviewMuted || editorPreviewVolume === 0;
  editorVideo.muted = effectiveMuted;
  editorVideo.volume = Math.min(1, Math.max(0, editorPreviewVolume * Math.min(1, editorVolume / 100)));

  if (btnEditorPreviewMute) {
    btnEditorPreviewMute.innerHTML = effectiveMuted ? ICON_VP_MUTE : ICON_VP_VOL;
  }
  if (editorPreviewVolumeSlider) {
    editorPreviewVolumeSlider.value = editorPreviewMuted ? "0" : String(editorPreviewVolume);
  }

  if (btnEditorFlipH) btnEditorFlipH.classList.toggle("active", editorFlipH);
  if (btnEditorFlipV) btnEditorFlipV.classList.toggle("active", editorFlipV);
  if (btnEditorMute) btnEditorMute.classList.toggle("active", editorMute);
  if (editorVolumeVal) editorVolumeVal.textContent = editorMute ? "0%" : `${editorVolume}%`;

  editorAspectPills.forEach((p) => p.classList.toggle("active", p.dataset.aspect === editorAspect));
  editorSpeedPills.forEach((p) => p.classList.toggle("active", Number(p.dataset.speed) === editorSpeed));

  if (editorCropOverlay && editorCropLabel) {
    if (editorAspect === "original") {
      editorCropOverlay.style.display = "none";
    } else {
      const rect = editorVideo.getBoundingClientRect();
      const vw = rect.width || 480;
      const vh = rect.height || 270;
      const ratioMap = { "9:16": 9 / 16, "1:1": 1, "16:9": 16 / 9, "4:3": 4 / 3 };
      const targetRatio = ratioMap[editorAspect] || vw / vh;
      let cw = vw;
      let ch = vw / targetRatio;
      if (ch > vh) {
        ch = vh;
        cw = vh * targetRatio;
      }
      editorCropOverlay.style.width = `${Math.round(cw)}px`;
      editorCropOverlay.style.height = `${Math.round(ch)}px`;
      editorCropLabel.textContent = editorAspect;
      editorCropOverlay.style.display = "flex";
    }
  }

  if (editorOverlayPreview) {
    if (editorOverlayPath && editorOverlayStreamUrl) {
      const rect = editorVideo.getBoundingClientRect();
      const stageRect = editorVideo.parentElement ? editorVideo.parentElement.getBoundingClientRect() : rect;
      const vw = rect.width || 480;
      const vh = rect.height || 270;
      const offLeft = Math.max(0, rect.left - stageRect.left);
      const offTop = Math.max(0, rect.top - stageRect.top);
      const pad = 12;

      editorOverlayPreview.style.display = "block";
      editorOverlayPreview.style.width = `${Math.round((vw * editorOverlayScalePct) / 100)}px`;
      editorOverlayPreview.style.opacity = String(editorOverlayOpacityPct / 100);
      editorOverlayPreview.style.top = "";
      editorOverlayPreview.style.bottom = "";
      editorOverlayPreview.style.left = "";
      editorOverlayPreview.style.right = "";
      editorOverlayPreview.style.transform = "";

      if (editorOverlayCustomX !== null && editorOverlayCustomY !== null) {
        editorOverlayPreview.style.left = `${Math.round(offLeft + vw * editorOverlayCustomX)}px`;
        editorOverlayPreview.style.top = `${Math.round(offTop + vh * editorOverlayCustomY)}px`;
        editorOverlayPreview.style.transform = "translate(-50%, -50%)";
      } else if (editorOverlayPosition === "top-left") {
        editorOverlayPreview.style.top = `${Math.round(offTop + pad)}px`;
        editorOverlayPreview.style.left = `${Math.round(offLeft + pad)}px`;
      } else if (editorOverlayPosition === "top-right") {
        editorOverlayPreview.style.top = `${Math.round(offTop + pad)}px`;
        editorOverlayPreview.style.right = `${Math.round(offLeft + pad)}px`;
      } else if (editorOverlayPosition === "bottom-left") {
        editorOverlayPreview.style.bottom = `${Math.round(offTop + pad)}px`;
        editorOverlayPreview.style.left = `${Math.round(offLeft + pad)}px`;
      } else if (editorOverlayPosition === "center") {
        editorOverlayPreview.style.top = `${Math.round(offTop + vh / 2)}px`;
        editorOverlayPreview.style.left = `${Math.round(offLeft + vw / 2)}px`;
        editorOverlayPreview.style.transform = "translate(-50%, -50%)";
      } else {
        editorOverlayPreview.style.bottom = `${Math.round(offTop + pad)}px`;
        editorOverlayPreview.style.right = `${Math.round(offLeft + pad)}px`;
      }
    } else {
      editorOverlayPreview.style.display = "none";
    }
  }

  if (editorOverlayName) {
    editorOverlayName.textContent = editorOverlayPath
        ? editorOverlayPath.split(/[\\/]/).pop()
        : t("editor_no_overlay");
  }
  if (btnEditorClearOverlay) btnEditorClearOverlay.style.display = editorOverlayPath ? "inline-flex" : "none";
  if (editorOverlayControls) editorOverlayControls.style.display = editorOverlayPath ? "flex" : "none";
  if (editorOverlayScaleVal) editorOverlayScaleVal.textContent = `${editorOverlayScalePct}%`;
  if (editorOverlayOpacityVal) editorOverlayOpacityVal.textContent = `${editorOverlayOpacityPct}%`;
  const hasCustomOv = editorOverlayCustomX !== null && editorOverlayCustomY !== null;
  editorPosPills.forEach((p) => p.classList.toggle("active", !hasCustomOv && p.dataset.pos === editorOverlayPosition));

  if (editorSubName) {
    editorSubName.textContent = editorSubPath ? editorSubPath.split(/[\\/]/).pop() : t("editor_no_subtitle");
  }
  if (btnEditorClearSub) btnEditorClearSub.style.display = editorSubPath ? "inline-flex" : "none";
  if (editorSubModeRow) editorSubModeRow.style.display = editorSubPath ? "flex" : "none";
  editorSubModePills.forEach((p) => p.classList.toggle("active", (p.dataset.burn === "1") === editorSubBurn));

  if (btnEditorReverse) {
    btnEditorReverse.classList.toggle("active", editorReverse);
    btnEditorReverse.textContent = editorReverse ? t("editor_on") : t("editor_off");
  }
  if (btnEditorStabilize) {
    btnEditorStabilize.classList.toggle("active", editorStabilize);
    btnEditorStabilize.textContent = editorStabilize ? t("editor_on") : t("editor_off");
  }
  if (btnEditorNormalize) {
    btnEditorNormalize.classList.toggle("active", editorNormalize);
    btnEditorNormalize.textContent = editorNormalize ? t("editor_on") : t("editor_off");
  }
  editorPresetPills.forEach((p) => p.classList.toggle("active", p.dataset.preset === editorColorPreset));
  if (editorBrVal) editorBrVal.textContent = editorBrightness > 0 ? `+${editorBrightness}` : String(editorBrightness);
  if (editorCtVal) editorCtVal.textContent = `${editorContrast}%`;
  if (editorSatVal) editorSatVal.textContent = `${editorSaturation}%`;
  if (editorBlurVal) editorBlurVal.textContent = String(editorBlur);

  if (editorTextPreview) {
    const txt = editorTextContent.trim();
    if (txt) {
      const rect = editorVideo.getBoundingClientRect();
      const stageRect = editorVideo.parentElement ? editorVideo.parentElement.getBoundingClientRect() : rect;
      const vw = rect.width || 480;
      const vh = rect.height || 270;
      const offLeft = Math.max(0, rect.left - stageRect.left);
      const offTop = Math.max(0, rect.top - stageRect.top);
      const colorMap = { white: "#ffffff", yellow: "#facc15", red: "#ef4444", cyan: "#22d3ee", black: "#0f172a" };
      editorTextPreview.textContent = txt;
      editorTextPreview.style.display = "block";
      editorTextPreview.style.color = colorMap[editorTextColor] || "#ffffff";
      editorTextPreview.style.fontSize = `${Math.max(13, Math.round(editorTextSize * 0.58))}px`;
      editorTextPreview.style.top = "";
      editorTextPreview.style.bottom = "";
      editorTextPreview.style.left = "";
      editorTextPreview.style.transform = "";

      if (editorTextCustomX !== null && editorTextCustomY !== null) {
        editorTextPreview.style.left = `${Math.round(offLeft + vw * editorTextCustomX)}px`;
        editorTextPreview.style.top = `${Math.round(offTop + vh * editorTextCustomY)}px`;
        editorTextPreview.style.transform = "translate(-50%, -50%)";
      } else {
        editorTextPreview.style.left = "50%";
        editorTextPreview.style.top = editorTextPosition === "top" ? `${Math.round(offTop + 16)}px` : editorTextPosition === "center" ? `${Math.round(offTop + vh / 2)}px` : "";
        editorTextPreview.style.bottom = editorTextPosition === "bottom" ? `${Math.round(offTop + 18)}px` : "";
        editorTextPreview.style.transform = editorTextPosition === "center" ? "translate(-50%, -50%)" : "translateX(-50%)";
      }
    } else {
      editorTextPreview.style.display = "none";
    }
  }
  if (editorTextSizeVal) editorTextSizeVal.textContent = `${editorTextSize}px`;
  const hasCustomTxt = editorTextCustomX !== null && editorTextCustomY !== null;
  editorTextPosPills.forEach((p) => p.classList.toggle("active", !hasCustomTxt && p.dataset.tpos === editorTextPosition));
  editorTextColorDots.forEach((d) => d.classList.toggle("active", d.dataset.tcol === editorTextColor));

  if (editorMusicName) {
    editorMusicName.textContent = editorMusicPath ? editorMusicPath.split(/[\\/]/).pop() : t("editor_no_music");
  }
  if (btnEditorClearMusic) btnEditorClearMusic.style.display = editorMusicPath ? "inline-flex" : "none";
  if (editorMusicControls) editorMusicControls.style.display = editorMusicPath ? "flex" : "none";
  if (editorMusicVolVal) editorMusicVolVal.textContent = `${editorMusicVol}%`;
  editorMusicModePills.forEach((p) => p.classList.toggle("active", (p.dataset.replace === "1") === editorMusicReplace));

  syncEditorFastCopyUI();
}

function updateEditorTrimUI() {
  if (editorDuration <= 0) return;
  editorRangeStart.value = String(editorStartSec);
  editorRangeEnd.value = String(editorEndSec);
  inputEditorStart.value = formatSecs(editorStartSec);
  inputEditorEnd.value = formatSecs(editorEndSec);

  const leftPct = (editorStartSec / editorDuration) * 100;
  const widthPct = ((editorEndSec - editorStartSec) / editorDuration) * 100;
  editorTrimFill.style.left = `${leftPct}%`;
  editorTrimFill.style.width = `${Math.max(0, widthPct)}%`;

  if (editorStartSec > editorDuration * 0.5) {
    editorRangeStart.style.zIndex = "3";
    editorRangeEnd.style.zIndex = "2";
  } else {
    editorRangeStart.style.zIndex = "2";
    editorRangeEnd.style.zIndex = "3";
  }

  const isTrimmed = editorStartSec > 0.2 || editorEndSec < editorDuration - 0.2;
  const clipLen = Math.max(0.5, (editorEndSec - editorStartSec) / editorSpeed);
  if (editorClipBadge) editorClipBadge.textContent = formatSecs(clipLen);
  if (editorTrimSummary) {
    editorTrimSummary.textContent = isTrimmed ? formatSecs(clipLen) : t("trim_full_video");
    editorTrimSummary.classList.toggle("active-trim", isTrimmed);
  }
}

function resetEditorSettings() {
  editorStartSec = 0;
  editorEndSec = editorDuration;
  editorAspect = "original";
  editorRotateDeg = 0;
  editorFlipH = false;
  editorFlipV = false;
  editorSpeed = 1;
  editorVolume = 100;
  editorMute = false;
  editorOverlayPath = null;
  editorOverlayStreamUrl = null;
  editorOverlayPosition = "bottom-right";
  editorOverlayCustomX = null;
  editorOverlayCustomY = null;
  editorOverlayScalePct = 25;
  editorOverlayOpacityPct = 100;
  editorSubPath = null;
  editorSubBurn = false;
  editorReverse = false;
  editorFadeIn = 0;
  editorFadeOut = 0;
  editorColorPreset = "none";
  editorBrightness = 0;
  editorContrast = 100;
  editorSaturation = 100;
  editorBlur = 0;
  editorStabilize = false;
  editorTextContent = "";
  editorTextPosition = "bottom";
  editorTextCustomX = null;
  editorTextCustomY = null;
  editorTextColor = "white";
  editorTextSize = 38;
  editorNormalize = false;
  editorMusicPath = null;
  editorMusicReplace = false;
  editorMusicVol = 35;
  editorExtraClips = [];
  if (editorFadeInSelect) editorFadeInSelect.value = "0";
  if (editorFadeOutSelect) editorFadeOutSelect.value = "0";
  if (editorBrightnessSlider) editorBrightnessSlider.value = "0";
  if (editorContrastSlider) editorContrastSlider.value = "100";
  if (editorSaturationSlider) editorSaturationSlider.value = "100";
  if (editorBlurSlider) editorBlurSlider.value = "0";
  if (inputEditorText) inputEditorText.value = "";
  if (editorTextSizeSlider) editorTextSizeSlider.value = "38";
  if (editorMusicVolSlider) editorMusicVolSlider.value = "35";
  renderEditorExtraClips();
  if (editorOverlayPreview) editorOverlayPreview.src = "";
  if (editorOverlayScale) editorOverlayScale.value = "25";
  if (editorOverlayOpacity) editorOverlayOpacity.value = "100";
  if (inputEditorOvStart) inputEditorOvStart.value = "";
  if (inputEditorOvEnd) inputEditorOvEnd.value = "";
  if (editorVolumeSlider) editorVolumeSlider.value = "100";
  if (toggleEditorFastCopy) toggleEditorFastCopy.checked = true;
  updateEditorTrimUI();
  updateEditorVisualPreview();
}

function closeEditorWorkspace() {
  if (activeEditorTaskId) {
    invoke("cancel_task", { id: activeEditorTaskId }).catch(() => {});
    activeEditorTaskId = null;
  }
  if (editorVideo) {
    editorVideo.pause();
    editorVideo.removeAttribute("src");
    editorVideo.load();
  }
  editorFilePath = null;
  editorDuration = 0;
  if (editorWorkspace) editorWorkspace.style.display = "none";
  if (editorTopActions) editorTopActions.style.display = "none";
  if (editorDropzone) editorDropzone.style.display = "flex";
  if (editorExportProgress) editorExportProgress.style.display = "none";
}

async function openVideoInEditor(filePath) {
  try {
    closeMediaPlayer();
    switchTab("editor");
    const info = await invoke("get_media_stream_info", { path: filePath });
    if (!info || !info.url) {
      alert("Unsupported video file.");
      return;
    }
    editorFilePath = filePath;
    if (editorFileNameEl) editorFileNameEl.textContent = filePath.split(/[\\/]/).pop();
    if (editorDropzone) editorDropzone.style.display = "none";
    if (editorWorkspace) editorWorkspace.style.display = "flex";
    if (editorTopActions) editorTopActions.style.display = "flex";
    if (editorExportProgress) editorExportProgress.style.display = "none";

    const extUpper = (filePath.split(".").pop() || "MP4").toUpperCase();
    if (editorExportFormat && ["MP4", "MKV", "WEBM"].includes(extUpper)) {
      editorExportFormat.value = extUpper === "WEBM" ? "WebM" : extUpper;
    }

    editorVideo.src = info.url;
    editorVideo.load();
  } catch (err) {
    alert(String(err));
  }
}

async function pickEditorVideoFile() {
  const selected = await open({
    multiple: false,
    filters: [{ name: "Video Files", extensions: ["mp4", "mkv", "mov", "avi", "webm", "m4v"] }],
  });
  if (selected && typeof selected === "string") {
    openVideoInEditor(selected);
  }
}

if (editorDropzone) editorDropzone.addEventListener("click", pickEditorVideoFile);
if (btnEditorOpenOther) btnEditorOpenOther.addEventListener("click", pickEditorVideoFile);
if (btnEditorReset) btnEditorReset.addEventListener("click", resetEditorSettings);
if (btnEditorClose) btnEditorClose.addEventListener("click", closeEditorWorkspace);

if (editorVideo) {
  const syncEditorPlayIcon = () => {
    const playing = !editorVideo.paused && !editorVideo.ended;
    if (btnEditorPlay) btnEditorPlay.innerHTML = playing ? ICON_VP_PAUSE : ICON_VP_PLAY;
  };
  editorVideo.addEventListener("loadedmetadata", () => {
    editorDuration = Number.isFinite(editorVideo.duration) ? editorVideo.duration : 0;
    editorRangeStart.min = "0";
    editorRangeStart.max = String(editorDuration);
    editorRangeEnd.min = "0";
    editorRangeEnd.max = String(editorDuration);
    resetEditorSettings();
    if (editorTimeLabel) editorTimeLabel.textContent = `00:00 / ${formatSecs(editorDuration)}`;
  });
  editorVideo.addEventListener("timeupdate", () => {
    if (editorTimeLabel) {
      editorTimeLabel.textContent = `${formatSecs(editorVideo.currentTime)} / ${formatSecs(editorDuration)}`;
    }
    if (editorEndSec > 0 && editorVideo.currentTime >= editorEndSec && !editorVideo.paused) {
      editorVideo.pause();
      editorVideo.currentTime = editorStartSec;
    }
  });
  editorVideo.addEventListener("play", syncEditorPlayIcon);
  editorVideo.addEventListener("pause", syncEditorPlayIcon);
  editorVideo.addEventListener("ended", syncEditorPlayIcon);
  editorVideo.addEventListener("click", () => {
    if (editorVideo.paused) {
      if (editorVideo.currentTime < editorStartSec || editorVideo.currentTime >= editorEndSec) {
        editorVideo.currentTime = editorStartSec;
      }
      editorVideo.play().catch(() => {});
    } else {
      editorVideo.pause();
    }
  });
}

if (btnEditorPlay) {
  btnEditorPlay.addEventListener("click", () => {
    if (!editorVideo) return;
    if (editorVideo.paused) {
      if (editorVideo.currentTime < editorStartSec || editorVideo.currentTime >= editorEndSec) {
        editorVideo.currentTime = editorStartSec;
      }
      editorVideo.play().catch(() => {});
    } else {
      editorVideo.pause();
    }
  });
}

if (btnEditorPreviewMute) {
  btnEditorPreviewMute.addEventListener("click", () => {
    editorPreviewMuted = !editorPreviewMuted;
    if (!editorPreviewMuted && editorPreviewVolume === 0) {
      editorPreviewVolume = 0.6;
    }
    updateEditorVisualPreview();
  });
}

if (editorPreviewVolumeSlider) {
  editorPreviewVolumeSlider.value = String(editorPreviewVolume);
  editorPreviewVolumeSlider.addEventListener("input", () => {
    editorPreviewVolume = Math.min(1, Math.max(0, parseFloat(editorPreviewVolumeSlider.value) || 0));
    editorPreviewMuted = editorPreviewVolume === 0;
    try {
      localStorage.setItem("vidra_editor_preview_vol", String(editorPreviewVolume));
    } catch {
      // ignore
    }
    updateEditorVisualPreview();
  });
}

if (btnEditorSetIn) {
  btnEditorSetIn.addEventListener("click", () => {
    if (!editorVideo || editorDuration <= 0) return;
    editorStartSec = Math.min(editorVideo.currentTime, Math.max(0, editorEndSec - 0.5));
    updateEditorTrimUI();
  });
}
if (btnEditorSetOut) {
  btnEditorSetOut.addEventListener("click", () => {
    if (!editorVideo || editorDuration <= 0) return;
    editorEndSec = Math.max(editorVideo.currentTime, Math.min(editorDuration, editorStartSec + 0.5));
    updateEditorTrimUI();
  });
}

if (editorRangeStart) {
  editorRangeStart.addEventListener("input", () => {
    let val = parseFloat(editorRangeStart.value) || 0;
    if (val >= editorEndSec - 0.5) val = Math.max(0, editorEndSec - 0.5);
    editorStartSec = val;
    if (editorVideo) editorVideo.currentTime = val;
    updateEditorTrimUI();
  });
}
if (editorRangeEnd) {
  editorRangeEnd.addEventListener("input", () => {
    let val = parseFloat(editorRangeEnd.value) || editorDuration;
    if (val <= editorStartSec + 0.5) val = Math.min(editorDuration, editorStartSec + 0.5);
    editorEndSec = val;
    if (editorVideo) editorVideo.currentTime = val;
    updateEditorTrimUI();
  });
}

if (inputEditorStart) {
  const commitEdStart = () => {
    const parsed = parseTimeString(inputEditorStart.value);
    if (parsed !== null && editorDuration > 0) {
      editorStartSec = Math.min(Math.max(0, parsed), Math.max(0, editorEndSec - 0.5));
      if (editorVideo) editorVideo.currentTime = editorStartSec;
    }
    updateEditorTrimUI();
  };
  inputEditorStart.addEventListener("blur", commitEdStart);
  inputEditorStart.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      commitEdStart();
      inputEditorStart.blur();
    }
  });
}
if (inputEditorEnd) {
  const commitEdEnd = () => {
    const parsed = parseTimeString(inputEditorEnd.value);
    if (parsed !== null && editorDuration > 0) {
      editorEndSec = Math.max(Math.min(editorDuration, parsed), Math.min(editorDuration, editorStartSec + 0.5));
      if (editorVideo) editorVideo.currentTime = editorEndSec;
    }
    updateEditorTrimUI();
  };
  inputEditorEnd.addEventListener("blur", commitEdEnd);
  inputEditorEnd.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      commitEdEnd();
      inputEditorEnd.blur();
    }
  });
}

editorAspectPills.forEach((pill) => {
  pill.addEventListener("click", () => {
    editorAspect = pill.dataset.aspect || "original";
    updateEditorVisualPreview();
  });
});

if (btnEditorRotLeft) {
  btnEditorRotLeft.addEventListener("click", () => {
    editorRotateDeg = (editorRotateDeg + 270) % 360;
    updateEditorVisualPreview();
  });
}
if (btnEditorRotRight) {
  btnEditorRotRight.addEventListener("click", () => {
    editorRotateDeg = (editorRotateDeg + 90) % 360;
    updateEditorVisualPreview();
  });
}
if (btnEditorFlipH) {
  btnEditorFlipH.addEventListener("click", () => {
    editorFlipH = !editorFlipH;
    updateEditorVisualPreview();
  });
}
if (btnEditorFlipV) {
  btnEditorFlipV.addEventListener("click", () => {
    editorFlipV = !editorFlipV;
    updateEditorVisualPreview();
  });
}

editorSpeedPills.forEach((pill) => {
  pill.addEventListener("click", () => {
    editorSpeed = Number(pill.dataset.speed) || 1;
    updateEditorVisualPreview();
    updateEditorTrimUI();
  });
});

if (editorVolumeSlider) {
  editorVolumeSlider.addEventListener("input", () => {
    editorVolume = Number(editorVolumeSlider.value) || 0;
    editorMute = editorVolume === 0;
    updateEditorVisualPreview();
  });
}
if (btnEditorMute) {
  btnEditorMute.addEventListener("click", () => {
    editorMute = !editorMute;
    updateEditorVisualPreview();
  });
}
if (editorExportFormat) {
  editorExportFormat.addEventListener("change", syncEditorFastCopyUI);
}

if (btnEditorPickOverlay) {
  btnEditorPickOverlay.addEventListener("click", async () => {
    const selected = await open({
      multiple: false,
      filters: [{ name: "Images & GIF", extensions: ["png", "jpg", "jpeg", "webp", "gif"] }],
    });
    if (selected && typeof selected === "string") {
      try {
        const info = await invoke("get_media_stream_info", { path: selected });
        editorOverlayPath = selected;
        editorOverlayStreamUrl = info ? info.url : null;
        if (editorOverlayPreview && editorOverlayStreamUrl) {
          editorOverlayPreview.src = editorOverlayStreamUrl;
        }
        updateEditorVisualPreview();
      } catch (err) {
        alert(String(err));
      }
    }
  });
}

if (btnEditorClearOverlay) {
  btnEditorClearOverlay.addEventListener("click", () => {
    editorOverlayPath = null;
    editorOverlayStreamUrl = null;
    if (editorOverlayPreview) editorOverlayPreview.src = "";
    updateEditorVisualPreview();
  });
}

editorPosPills.forEach((pill) => {
  pill.addEventListener("click", () => {
    editorOverlayPosition = pill.dataset.pos || "bottom-right";
    editorOverlayCustomX = null;
    editorOverlayCustomY = null;
    updateEditorVisualPreview();
  });
});

function attachEditorLayerDrag(el, onCoords) {
  if (!el) return;
  let dragging = false;
  let activePointerId = null;

  const updateFromClient = (clientX, clientY) => {
    if (!editorVideo) return;
    const rect = editorVideo.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const nx = Math.min(0.98, Math.max(0.02, (clientX - rect.left) / rect.width));
    const ny = Math.min(0.98, Math.max(0.02, (clientY - rect.top) / rect.height));
    onCoords(nx, ny);
    updateEditorVisualPreview();
  };

  el.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();
    dragging = true;
    activePointerId = e.pointerId;
    el.classList.add("dragging");
    try {
      el.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    updateFromClient(e.clientX, e.clientY);
  });

  el.addEventListener("pointermove", (e) => {
    if (!dragging || e.pointerId !== activePointerId) return;
    e.preventDefault();
    updateFromClient(e.clientX, e.clientY);
  });

  const endDrag = (e) => {
    if (!dragging || (e && e.pointerId !== activePointerId)) return;
    dragging = false;
    el.classList.remove("dragging");
    try {
      el.releasePointerCapture(activePointerId);
    } catch {
      // ignore
    }
    activePointerId = null;
  };

  el.addEventListener("pointerup", endDrag);
  el.addEventListener("pointercancel", endDrag);
}

attachEditorLayerDrag(editorOverlayPreview, (nx, ny) => {
  editorOverlayCustomX = nx;
  editorOverlayCustomY = ny;
});

attachEditorLayerDrag(editorTextPreview, (nx, ny) => {
  editorTextCustomX = nx;
  editorTextCustomY = ny;
});

window.addEventListener("resize", () => {
  if (editorFilePath) updateEditorVisualPreview();
});

if (editorOverlayScale) {
  editorOverlayScale.addEventListener("input", () => {
    editorOverlayScalePct = Number(editorOverlayScale.value) || 25;
    updateEditorVisualPreview();
  });
}

if (editorOverlayOpacity) {
  editorOverlayOpacity.addEventListener("input", () => {
    editorOverlayOpacityPct = Number(editorOverlayOpacity.value) || 100;
    updateEditorVisualPreview();
  });
}

if (btnEditorPickSub) {
  btnEditorPickSub.addEventListener("click", async () => {
    const selected = await open({
      multiple: false,
      filters: [{ name: "Subtitles", extensions: ["srt", "vtt", "ass"] }],
    });
    if (selected && typeof selected === "string") {
      editorSubPath = selected;
      updateEditorVisualPreview();
    }
  });
}

if (btnEditorClearSub) {
  btnEditorClearSub.addEventListener("click", () => {
    editorSubPath = null;
    updateEditorVisualPreview();
  });
}

editorSubModePills.forEach((pill) => {
  pill.addEventListener("click", () => {
    editorSubBurn = pill.dataset.burn === "1";
    updateEditorVisualPreview();
  });
});

editorInspectorTabs.forEach((tabBtn) => {
  tabBtn.addEventListener("click", () => {
    const target = tabBtn.dataset.etab;
    editorInspectorTabs.forEach((b) => b.classList.toggle("active", b === tabBtn));
    editorInspectorPanels.forEach((p) => p.classList.toggle("active", p.dataset.epanel === target));
  });
});

if (btnEditorSnapshot) {
  btnEditorSnapshot.addEventListener("click", async () => {
    if (!editorFilePath || !editorVideo) return;
    btnEditorSnapshot.disabled = true;
    try {
      await invoke("capture_video_snapshot", {
        inputPath: editorFilePath,
        timestampSec: editorVideo.currentTime || 0,
      });
      if (editorSnapshotToast) {
        editorSnapshotToast.textContent = t("editor_snapshot_saved");
        editorSnapshotToast.style.display = "inline";
        setTimeout(() => {
          if (editorSnapshotToast) editorSnapshotToast.style.display = "none";
        }, 2200);
      }
    } catch (err) {
      alert(String(err));
    } finally {
      btnEditorSnapshot.disabled = false;
    }
  });
}

if (editorFadeInSelect) {
  editorFadeInSelect.addEventListener("change", () => {
    editorFadeIn = Number(editorFadeInSelect.value) || 0;
    updateEditorVisualPreview();
  });
}
if (editorFadeOutSelect) {
  editorFadeOutSelect.addEventListener("change", () => {
    editorFadeOut = Number(editorFadeOutSelect.value) || 0;
    updateEditorVisualPreview();
  });
}
if (btnEditorReverse) {
  btnEditorReverse.addEventListener("click", () => {
    editorReverse = !editorReverse;
    updateEditorVisualPreview();
  });
}
editorPresetPills.forEach((pill) => {
  pill.addEventListener("click", () => {
    editorColorPreset = pill.dataset.preset || "none";
    updateEditorVisualPreview();
  });
});
if (editorBrightnessSlider) {
  editorBrightnessSlider.addEventListener("input", () => {
    editorBrightness = Number(editorBrightnessSlider.value) || 0;
    updateEditorVisualPreview();
  });
}
if (editorContrastSlider) {
  editorContrastSlider.addEventListener("input", () => {
    editorContrast = Number(editorContrastSlider.value) || 100;
    updateEditorVisualPreview();
  });
}
if (editorSaturationSlider) {
  editorSaturationSlider.addEventListener("input", () => {
    editorSaturation = Number(editorSaturationSlider.value) || 100;
    updateEditorVisualPreview();
  });
}
if (editorBlurSlider) {
  editorBlurSlider.addEventListener("input", () => {
    editorBlur = parseFloat(editorBlurSlider.value) || 0;
    updateEditorVisualPreview();
  });
}
if (btnEditorStabilize) {
  btnEditorStabilize.addEventListener("click", () => {
    editorStabilize = !editorStabilize;
    updateEditorVisualPreview();
  });
}
if (inputEditorText) {
  inputEditorText.addEventListener("input", () => {
    editorTextContent = inputEditorText.value;
    updateEditorVisualPreview();
  });
}
editorTextPosPills.forEach((pill) => {
  pill.addEventListener("click", () => {
    editorTextPosition = pill.dataset.tpos || "bottom";
    editorTextCustomX = null;
    editorTextCustomY = null;
    updateEditorVisualPreview();
  });
});
editorTextColorDots.forEach((dot) => {
  dot.addEventListener("click", () => {
    editorTextColor = dot.dataset.tcol || "white";
    updateEditorVisualPreview();
  });
});
if (editorTextSizeSlider) {
  editorTextSizeSlider.addEventListener("input", () => {
    editorTextSize = Number(editorTextSizeSlider.value) || 38;
    updateEditorVisualPreview();
  });
}
if (btnEditorNormalize) {
  btnEditorNormalize.addEventListener("click", () => {
    editorNormalize = !editorNormalize;
    updateEditorVisualPreview();
  });
}
if (btnEditorPickMusic) {
  btnEditorPickMusic.addEventListener("click", async () => {
    const selected = await open({
      multiple: false,
      filters: [{ name: "Audio Files", extensions: ["mp3", "wav", "m4a", "flac", "ogg", "opus", "aac"] }],
    });
    if (selected && typeof selected === "string") {
      editorMusicPath = selected;
      updateEditorVisualPreview();
    }
  });
}
if (btnEditorClearMusic) {
  btnEditorClearMusic.addEventListener("click", () => {
    editorMusicPath = null;
    updateEditorVisualPreview();
  });
}
editorMusicModePills.forEach((pill) => {
  pill.addEventListener("click", () => {
    editorMusicReplace = pill.dataset.replace === "1";
    updateEditorVisualPreview();
  });
});
if (editorMusicVolSlider) {
  editorMusicVolSlider.addEventListener("input", () => {
    editorMusicVol = Number(editorMusicVolSlider.value) || 35;
    updateEditorVisualPreview();
  });
}

function renderEditorExtraClips() {
  if (!editorClipsList) return;
  if (editorExtraClips.length === 0) {
    editorClipsList.innerHTML = "";
    syncEditorFastCopyUI();
    return;
  }
  editorClipsList.innerHTML = editorExtraClips
      .map(
          (p, idx) => `
      <div class="editor-clip-row">
        <span class="editor-clip-row-name" title="${escapeHtml(p)}">${idx + 2}. ${escapeHtml(p.split(/[\\/]/).pop())}</span>
        <button type="button" class="staged-remove-btn editor-clip-del" data-idx="${idx}" title="${escapeHtml(t("remove_file_title"))}">${ICON_CANCEL}</button>
      </div>
    `
      )
      .join("");
  editorClipsList.querySelectorAll(".editor-clip-del").forEach((btn) => {
    btn.addEventListener("click", () => {
      editorExtraClips.splice(Number(btn.dataset.idx), 1);
      renderEditorExtraClips();
    });
  });
  syncEditorFastCopyUI();
}

if (btnEditorAddClip) {
  btnEditorAddClip.addEventListener("click", async () => {
    const selected = await open({
      multiple: true,
      filters: [{ name: "Video Files", extensions: ["mp4", "mkv", "mov", "avi", "webm", "m4v"] }],
    });
    if (selected) {
      const paths = Array.isArray(selected) ? selected : [selected];
      paths.forEach((p) => {
        if (typeof p === "string") editorExtraClips.push(p);
      });
      renderEditorExtraClips();
    }
  });
}

if (btnEditorExport) {
  btnEditorExport.addEventListener("click", () => {
    if (!editorFilePath || activeEditorTaskId) return;
    if (editorVideo) editorVideo.pause();

    const taskId = `ed-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    activeEditorTaskId = taskId;
    lastEditorOutputPath = null;
    btnEditorExport.disabled = true;

    if (editorExportProgress) editorExportProgress.style.display = "block";
    if (editorProgressFill) {
      editorProgressFill.classList.remove("done");
      editorProgressFill.style.background = "";
      editorProgressFill.style.width = "4%";
    }
    if (editorProgressText) {
      editorProgressText.classList.remove("done-text");
      editorProgressText.style.color = "";
      editorProgressText.textContent = t("starting_ffmpeg");
    }
    if (btnEditorCancelExport) btnEditorCancelExport.style.display = "inline-flex";
    if (btnEditorOpenOutput) btnEditorOpenOutput.style.display = "none";
    if (btnEditorRevealOutput) btnEditorRevealOutput.style.display = "none";

    const isTrimmed = editorDuration > 0 && (editorStartSec > 0.2 || editorEndSec < editorDuration - 0.2);

    invoke("export_edited_video", {
      req: {
        id: taskId,
        input_path: editorFilePath,
        output_format: editorExportFormat ? editorExportFormat.value : "MP4",
        quality: editorExportQuality ? editorExportQuality.value : "Same quality",
        start_sec: isTrimmed ? editorStartSec : null,
        end_sec: isTrimmed ? editorEndSec : null,
        aspect_ratio: editorAspect,
        rotate_deg: editorRotateDeg,
        flip_h: editorFlipH,
        flip_v: editorFlipV,
        speed: editorSpeed,
        volume: editorVolume / 100,
        mute: editorMute,
        fast_copy: toggleEditorFastCopy ? toggleEditorFastCopy.checked : false,
        reverse: editorReverse,
        fade_in_sec: editorFadeIn,
        fade_out_sec: editorFadeOut,
        brightness: editorBrightness / 100,
        contrast: editorContrast / 100,
        saturation: editorSaturation / 100,
        color_preset: editorColorPreset,
        blur: editorBlur,
        stabilize: editorStabilize,
        text_content: editorTextContent,
        text_size: editorTextSize,
        text_color: editorTextColor,
        text_position: editorTextPosition,
        text_x: editorTextCustomX,
        text_y: editorTextCustomY,
        normalize_audio: editorNormalize,
        bg_music_path: editorMusicPath || null,
        bg_music_volume: editorMusicVol / 100,
        bg_music_replace: editorMusicReplace,
        extra_clips: [...editorExtraClips],
        subtitle_path: editorSubPath || null,
        subtitle_burn: editorSubBurn,
        overlay_path: editorOverlayPath || null,
        overlay_position: editorOverlayPosition,
        overlay_x: editorOverlayCustomX,
        overlay_y: editorOverlayCustomY,
        overlay_scale_pct: editorOverlayScalePct,
        overlay_opacity: editorOverlayOpacityPct / 100,
        overlay_start_sec: inputEditorOvStart ? parseTimeString(inputEditorOvStart.value) : null,
        overlay_end_sec: inputEditorOvEnd ? parseTimeString(inputEditorOvEnd.value) : null,
      },
    }).catch((err) => {
      activeEditorTaskId = null;
      btnEditorExport.disabled = false;
      if (btnEditorCancelExport) btnEditorCancelExport.style.display = "none";
      if (editorProgressFill) editorProgressFill.style.background = "var(--danger)";
      if (editorProgressText) {
        editorProgressText.style.color = "var(--danger-text)";
        editorProgressText.textContent = String(err);
      }
    });
  });
}

if (btnEditorCancelExport) {
  btnEditorCancelExport.addEventListener("click", () => {
    if (activeEditorTaskId) {
      invoke("cancel_task", { id: activeEditorTaskId }).catch(() => {});
    }
  });
}
if (btnEditorOpenOutput) {
  btnEditorOpenOutput.addEventListener("click", () => {
    if (lastEditorOutputPath) openMediaPlayer(lastEditorOutputPath);
  });
}
if (btnEditorRevealOutput) {
  btnEditorRevealOutput.addEventListener("click", () => {
    if (lastEditorOutputPath) invoke("reveal_file", { path: lastEditorOutputPath });
  });
}

listen("editor-progress", (event) => {
  const { id, status, percent, message, output_path } = event.payload;
  if (id !== activeEditorTaskId) return;

  if (status === "done") {
    activeEditorTaskId = null;
    lastEditorOutputPath = output_path || null;
    btnEditorExport.disabled = false;
    if (editorProgressFill) {
      editorProgressFill.style.width = "100%";
      editorProgressFill.classList.add("done");
    }
    if (editorProgressText) {
      editorProgressText.classList.add("done-text");
      editorProgressText.textContent = message.replace(/^Done/, t("done"));
    }
    if (btnEditorCancelExport) btnEditorCancelExport.style.display = "none";
    if (btnEditorOpenOutput && output_path) btnEditorOpenOutput.style.display = "inline-flex";
    if (btnEditorRevealOutput && output_path) btnEditorRevealOutput.style.display = "inline-flex";
  } else if (status === "cancelled" || status === "error") {
    activeEditorTaskId = null;
    btnEditorExport.disabled = false;
    if (btnEditorCancelExport) btnEditorCancelExport.style.display = "none";
    if (editorProgressFill) {
      editorProgressFill.style.width = "0%";
      editorProgressFill.style.background = "var(--danger)";
    }
    if (editorProgressText) {
      editorProgressText.style.color = "var(--danger-text)";
      editorProgressText.textContent = status === "cancelled" ? t("cancelled") : message;
    }
  } else {
    if (editorProgressFill) editorProgressFill.style.width = `${Math.min(100, Math.max(0, percent))}%`;
    if (editorProgressText) editorProgressText.textContent = message;
  }
});