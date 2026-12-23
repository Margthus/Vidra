pub mod commands;
pub mod models;
pub mod services;
pub mod system;

use std::collections::{HashMap, HashSet};
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::{Arc, Mutex};
use tauri::{RunEvent, WindowEvent};

use crate::models::{AllowedMediaState, ProcessState};
use crate::system::kill_all_processes;
use crate::system::tray::{setup_tray, show_main_window};

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let minimize_to_tray_flag = Arc::new(AtomicBool::new(true));
    let minimize_flag_for_event = minimize_to_tray_flag.clone();

    let app = tauri::Builder::default()
        .register_uri_scheme_protocol("vidramedia", |ctx, request| {
            commands::library::handle_vidramedia_request(ctx.app_handle(), request)
        })
        .plugin(tauri_plugin_single_instance::init(|app, _args, _cwd| {
            show_main_window(app);
        }))
        .setup(move |app| setup_tray(app, minimize_to_tray_flag))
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
            commands::settings::check_engines,
            commands::settings::check_ytdlp_update,
            commands::settings::check_all_engines_update,
            commands::settings::update_ytdlp,
            commands::settings::update_engine,
            commands::settings::setup_engines,
            commands::settings::get_settings,
            commands::settings::read_clipboard_text,
            commands::settings::save_settings,
            commands::settings::handle_queue_finished,
            commands::settings::cancel_shutdown,
            commands::settings::get_history,
            commands::settings::delete_history_item,
            commands::settings::clear_history,
            commands::download::fetch_video_info,
            commands::download::start_download,
            commands::download::cancel_task,
            commands::download::read_text_file,
            commands::conversion::get_media_duration,
            commands::conversion::start_conversion,
            commands::conversion::export_edited_video,
            commands::conversion::capture_video_snapshot,
            commands::library::open_downloads_folder,
            commands::library::reveal_file,
            commands::library::open_file,
            commands::library::get_file_sizes,
            commands::library::list_library_files,
            commands::library::get_library_thumbnail,
            commands::library::get_media_stream_info,
            commands::library::rename_library_file,
            commands::library::delete_library_file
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
    use crate::commands::library::delete_library_file;
    use crate::models::{normalize_rate_limit, AppSettings};
    use crate::services::engine_manager::{
        extract_zip_binaries, is_newer_version, platform_bin_name,
    };
    use crate::services::ytdlp::{
        append_ffmpeg_location_args, append_js_runtime_args, unique_output_path,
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
        let deno_path = temp_dir.join(platform_bin_name("deno"));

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
        assert_eq!(crate::commands::library::validate_new_stem("My Video").unwrap(), "My Video");
        assert!(crate::commands::library::validate_new_stem("   ").is_err());
        assert!(crate::commands::library::validate_new_stem("bad/name").is_err());
        assert!(crate::commands::library::validate_new_stem("bad:name").is_err());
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
        assert_eq!(normalize_rate_limit("5"), "5M");
        assert_eq!(normalize_rate_limit("2.5"), "2.5M");
        assert_eq!(normalize_rate_limit("12M"), "12M");
        assert_eq!(normalize_rate_limit("500K"), "500K");
        assert_eq!(normalize_rate_limit("invalid"), "5M");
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

        let ffmpeg_path = temp_dir.join(platform_bin_name("ffmpeg"));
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
        let tracks = crate::services::ytdlp::extract_subtitle_tracks(&json);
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
            crate::models::normalize_sponsorblock_categories("sponsor, invalid, outro, sponsor"),
            "sponsor,outro"
        );
        assert_eq!(crate::models::normalize_sponsorblock_categories("bad"), "sponsor");
        assert_eq!(crate::models::normalize_sponsorblock_mode("mark"), "mark");
        assert_eq!(crate::models::normalize_sponsorblock_mode("other"), "remove");
        assert_eq!(crate::models::normalize_cookies_source("firefox"), "firefox");
        assert_eq!(crate::models::normalize_cookies_source("file"), "file");
        assert_eq!(crate::models::normalize_cookies_source("chrome"), "none");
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

        delete_library_file(video.to_string_lossy().to_string()).unwrap();

        assert!(!video.exists());
        assert!(!sub_tr.exists());
        assert!(!sub_en.exists());
        assert!(other_sub.exists());

        let _ = std::fs::remove_dir_all(&temp_dir);
    }

    #[test]
    fn video_format_selector_respects_codec_and_height() {
        let h264 = crate::services::ytdlp::build_video_format_selector("1080p", "h264");
        assert!(h264.contains("height<=1080") && h264.contains("vcodec^=avc"));

        let av1 = crate::services::ytdlp::build_video_format_selector("720p", "av1");
        assert!(av1.contains("height<=720") && av1.contains("vcodec^=av01"));

        let auto = crate::services::ytdlp::build_video_format_selector("Best", "auto");
        assert_eq!(auto, "bestvideo+bestaudio/best");

        assert_eq!(crate::services::ytdlp::normalize_audio_bitrate(Some("320K")), "320K");
        assert_eq!(crate::services::ytdlp::normalize_audio_bitrate(Some("128k")), "128K");
        assert_eq!(crate::services::ytdlp::normalize_audio_bitrate(None), "0");
        assert_eq!(crate::models::normalize_concurrent_fragments(0), 1);
        assert_eq!(crate::models::normalize_concurrent_fragments(99), 16);
    }

    #[test]
    fn vidramedia_range_and_percent_encoding_work_correctly() {
        let original = r"C:\Users\Test\Downloads\Video (1) #Türkçe.mp4";
        let encoded = crate::commands::library::percent_encode_path(original);
        let decoded = crate::commands::library::percent_decode_str(&encoded).unwrap();
        assert_eq!(decoded, original);

        assert_eq!(crate::commands::library::parse_byte_range("bytes=0-1023", 5000), Some((0, 1023)));
        assert_eq!(crate::commands::library::parse_byte_range("bytes=100-", 500), Some((100, 499)));
        assert_eq!(crate::commands::library::parse_byte_range("bytes=-100", 500), Some((400, 499)));
        assert_eq!(crate::commands::library::parse_byte_range("bytes=600-", 500), None);
    }

    #[test]
    fn editor_filter_builder_handles_crop_rotate_speed_and_volume() {
        let req = crate::models::EditorExportRequest {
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
        let (vf, af, needs_reencode) = crate::services::ffmpeg::build_editor_filters(&req, Some(10.0));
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
            crate::services::ffmpeg::escape_ffmpeg_filter_path(r"C:\Users\Test\sub's [1].srt"),
            r"C\:/Users/Test/sub\'s \[1\].srt"
        );
        assert_eq!(crate::services::ffmpeg::overlay_xy_expr("top-right"), "W-w-20:20");
    }

    #[test]
    fn sha256_hasher_matches_fips_vectors() {
        let h_empty = crate::services::engine_manager::Sha256Hasher::new().finalize_hex();
        assert_eq!(
            h_empty,
            "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
        );

        let mut h_abc = crate::services::engine_manager::Sha256Hasher::new();
        h_abc.update(b"abc");
        assert_eq!(
            h_abc.finalize_hex(),
            "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"
        );

        let mut h_multi = crate::services::engine_manager::Sha256Hasher::new();
        h_multi.update(b"abcdbcdecdefdefgefghfghighij");
        h_multi.update(b"hijkijkljklmklmnlmnomnopnopq");
        assert_eq!(
            h_multi.finalize_hex(),
            "248d6a61d20638b8e5c026930c3e6039a33ce45964ff2167f6ecedd419db06c1"
        );
    }

    #[test]
    fn checksum_manifest_and_engine_version_parsers_work() {
        let sha_a = "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef";
        let sha_b = "fedcba9876543210fedcba9876543210fedcba9876543210fedcba9876543210";

        let sums = format!("{}  yt-dlp\n{} *yt-dlp.exe\n", sha_a, sha_b);
        assert_eq!(
            crate::services::engine_manager::parse_sha256_from_manifest(&sums, "yt-dlp.exe").as_deref(),
            Some(sha_b)
        );
        assert_eq!(
            crate::services::engine_manager::parse_sha256_from_manifest(&format!("sha256:{}\n", sha_a), "ffmpeg.zip")
                .as_deref(),
            Some(sha_a)
        );
        assert_eq!(
            crate::services::engine_manager::parse_ffmpeg_version(
                "ffmpeg version N-118200-g1234567890-20261220 Copyright (c) 2000-2026"
            ),
            "N-118200-g1234567890-20261220"
        );
        assert_eq!(
            crate::services::engine_manager::extract_yyyymmdd_date("N-118200-g1234567890-20261220").as_deref(),
            Some("2026-12-20")
        );
        assert_eq!(
            crate::services::engine_manager::parse_deno_version("deno 2.7.0 (stable, release, x86_64-pc-windows-msvc)"),
            "2.7.0"
        );
    }

    #[test]
    fn atomic_replace_overwrites_existing_file_safely() {
        let temp_dir = std::env::temp_dir().join(format!(
            "vidra_atomic_replace_test_{}",
            std::process::id()
        ));
        let _ = std::fs::remove_dir_all(&temp_dir);
        std::fs::create_dir_all(&temp_dir).unwrap();

        let target = temp_dir.join("engine.bin");
        let staged = crate::services::engine_manager::make_temp_path(&temp_dir, "engine", ".bin");
        std::fs::write(&target, b"old-version").unwrap();
        std::fs::write(&staged, b"new-verified-version").unwrap();

        crate::services::engine_manager::replace_file_atomically(&staged, &target).unwrap();
        assert_eq!(std::fs::read(&target).unwrap(), b"new-verified-version");
        assert!(!staged.exists());

        let _ = std::fs::remove_dir_all(&temp_dir);
    }
}