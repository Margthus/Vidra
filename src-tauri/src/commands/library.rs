use std::collections::hash_map::DefaultHasher;
use std::collections::HashMap;
use std::hash::{Hash, Hasher};
use std::io::{Read, Seek, SeekFrom};
use std::path::{Path, PathBuf};
use std::process::{Command, Stdio};
use std::time::UNIX_EPOCH;
use tauri::{AppHandle, Manager, State};
use tauri_plugin_opener::OpenerExt;

#[cfg(windows)]
use std::os::windows::process::CommandExt;

use crate::commands::settings::read_settings;
#[cfg(windows)]
use crate::models::CREATE_NO_WINDOW;
use crate::models::{AllowedMediaState, LibraryItem, MediaStreamInfo};
use crate::services::engine_manager::resolve_binary;
use crate::services::ytdlp::format_bytes;
use crate::system::get_data_dir;

#[tauri::command]
pub(crate) fn open_downloads_folder(app: AppHandle) -> Result<(), String> {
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
pub(crate) fn reveal_file(path: String) -> Result<(), String> {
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
pub(crate) fn open_file(app: AppHandle, path: String) -> Result<(), String> {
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
pub(crate) fn get_file_sizes(paths: Vec<String>) -> HashMap<String, String> {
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


pub(crate) fn classify_media_ext(ext_lower: &str) -> Option<&'static str> {
    match ext_lower {
        "mp4" | "mkv" | "webm" | "mov" | "avi" | "flv" | "wmv" | "m4v" => Some("video"),
        "mp3" | "m4a" | "wav" | "flac" | "ogg" | "aac" | "opus" => Some("audio"),
        _ => None,
    }
}

pub(crate) fn build_library_item(path: &Path, root_dir: &Path) -> Option<LibraryItem> {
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

pub(crate) fn scan_library_dir(dir: &Path, root_dir: &Path, depth: u8, out: &mut Vec<LibraryItem>) {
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
pub(crate) async fn list_library_files(app: AppHandle) -> Result<Vec<LibraryItem>, String> {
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

pub(crate) fn encode_base64(bytes: &[u8]) -> String {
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
pub(crate) async fn get_library_thumbnail(app: AppHandle, path: String) -> Result<String, String> {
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

pub(crate) fn validate_new_stem(new_stem: &str) -> Result<String, String> {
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

pub(crate) fn is_subtitle_ext(ext: &str) -> bool {
    matches!(
        ext.to_ascii_lowercase().as_str(),
        "vtt" | "srt" | "ass" | "ssa" | "sub" | "sbv" | "ttml" | "lrc" | "srv1" | "srv2" | "srv3"
    )
}

pub(crate) fn find_sidecar_subtitles(media_path: &Path) -> Vec<PathBuf> {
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
pub(crate) fn rename_library_file(app: AppHandle, path: String, new_stem: String) -> Result<LibraryItem, String> {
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


pub(crate) fn percent_encode_path(input: &str) -> String {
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

pub(crate) fn percent_decode_str(input: &str) -> Option<String> {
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

pub(crate) fn media_mime_type(path: &Path) -> &'static str {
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

pub(crate) fn parse_byte_range(header_val: &str, total_len: u64) -> Option<(u64, u64)> {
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

pub(crate) fn make_vidramedia_url(path: &Path) -> String {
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

pub(crate) fn handle_vidramedia_request(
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
pub(crate) fn get_media_stream_info(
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


#[tauri::command]
pub(crate) fn delete_library_file(path: String) -> Result<(), String> {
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
