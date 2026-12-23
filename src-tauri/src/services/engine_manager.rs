use serde::{Deserialize, Serialize};
use serde_json::Value;
use std::io::{Read, Write};
use std::path::{Path, PathBuf};
use std::process::{Command, Stdio};
use std::sync::atomic::{AtomicU64, Ordering};
use std::time::Duration;
use tauri::{AppHandle, Emitter};

#[cfg(windows)]
use std::os::windows::process::CommandExt;

#[cfg(windows)]
use crate::models::CREATE_NO_WINDOW;
use crate::models::{
    AllEnginesUpdateInfo, EngineProgress, EngineStatus, EngineUpdateInfo, YtdlpUpdateInfo,
};
use crate::system::get_bin_dir;

pub(crate) fn platform_bin_name(name: &str) -> String {
    #[cfg(windows)]
    {
        format!("{}.exe", name)
    }
    #[cfg(not(windows))]
    {
        name.to_string()
    }
}

pub(crate) fn make_executable(path: &Path) {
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


pub(crate) const ENGINE_USER_AGENT: &str = "Vidra-App/0.6.0";
pub(crate) const API_TIMEOUT_SECS: u64 = 15;
pub(crate) const DOWNLOAD_CONNECT_TIMEOUT_SECS: u64 = 15;
pub(crate) const DOWNLOAD_TOTAL_TIMEOUT_SECS: u64 = 300;
pub(crate) const MAX_API_RESPONSE_BYTES: u64 = 5 * 1024 * 1024;
pub(crate) const MAX_YTDLP_BYTES: u64 = 100 * 1024 * 1024;
pub(crate) const MAX_FFMPEG_BYTES: u64 = 300 * 1024 * 1024;
pub(crate) const MAX_DENO_BYTES: u64 = 150 * 1024 * 1024;
pub(crate) const MAX_EXTRACTED_BIN_BYTES: u64 = 512 * 1024 * 1024;

static TEMP_FILE_SEQ: AtomicU64 = AtomicU64::new(0);

pub(crate) fn make_temp_path(dir: &Path, prefix: &str, ext: &str) -> PathBuf {
    let seq = TEMP_FILE_SEQ.fetch_add(1, Ordering::Relaxed);
    let pid = std::process::id();
    let suffix = if ext.is_empty() {
        String::new()
    } else if ext.starts_with('.') {
        ext.to_string()
    } else {
        format!(".{}", ext)
    };
    dir.join(format!(".{}.{}.{}.tmp{}", prefix, pid, seq, suffix))
}

pub(crate) fn replace_file_atomically(temp_path: &Path, final_path: &Path) -> Result<(), String> {
    make_executable(temp_path);

    #[cfg(windows)]
    {
        if final_path.exists() {
            let parent = final_path.parent().unwrap_or_else(|| Path::new("."));
            let stem = final_path
                .file_name()
                .and_then(|s| s.to_str())
                .unwrap_or("bin");
            let backup_path = make_temp_path(parent, stem, ".bak");
            let _ = std::fs::remove_file(&backup_path);
            std::fs::rename(final_path, &backup_path).map_err(|e| {
                format!(
                    "Failed to prepare existing file {} for replacement (it may be in use): {}",
                    final_path.display(),
                    e
                )
            })?;
            if let Err(e) = std::fs::rename(temp_path, final_path) {
                let _ = std::fs::rename(&backup_path, final_path);
                return Err(format!(
                    "Failed to move verified file into {}: {}",
                    final_path.display(),
                    e
                ));
            }
            let _ = std::fs::remove_file(&backup_path);
            return Ok(());
        }
    }

    std::fs::rename(temp_path, final_path).map_err(|e| {
        format!(
            "Failed to move verified file into {}: {}",
            final_path.display(),
            e
        )
    })
}

pub(crate) struct Sha256Hasher {
    state: [u32; 8],
    buffer: [u8; 64],
    buffer_len: usize,
    total_len: u64,
}

impl Sha256Hasher {
    const K: [u32; 64] = [
        0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4,
        0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe,
        0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f,
        0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7,
        0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc,
        0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b,
        0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070, 0x19a4c116,
        0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
        0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7,
        0xc67178f2,
    ];

    pub(crate) fn new() -> Self {
        Self {
            state: [
                0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c,
                0x1f83d9ab, 0x5be0cd19,
            ],
            buffer: [0u8; 64],
            buffer_len: 0,
            total_len: 0,
        }
    }

    fn compress(state: &mut [u32; 8], block: &[u8; 64]) {
        let mut w = [0u32; 64];
        for i in 0..16 {
            w[i] = u32::from_be_bytes([
                block[i * 4],
                block[i * 4 + 1],
                block[i * 4 + 2],
                block[i * 4 + 3],
            ]);
        }
        for i in 16..64 {
            let s0 = w[i - 15].rotate_right(7) ^ w[i - 15].rotate_right(18) ^ (w[i - 15] >> 3);
            let s1 = w[i - 2].rotate_right(17) ^ w[i - 2].rotate_right(19) ^ (w[i - 2] >> 10);
            w[i] = w[i - 16]
                .wrapping_add(s0)
                .wrapping_add(w[i - 7])
                .wrapping_add(s1);
        }

        let [mut a, mut b, mut c, mut d, mut e, mut f, mut g, mut h] = *state;
        for i in 0..64 {
            let s1 = e.rotate_right(6) ^ e.rotate_right(11) ^ e.rotate_right(25);
            let ch = (e & f) ^ ((!e) & g);
            let temp1 = h
                .wrapping_add(s1)
                .wrapping_add(ch)
                .wrapping_add(Self::K[i])
                .wrapping_add(w[i]);
            let s0 = a.rotate_right(2) ^ a.rotate_right(13) ^ a.rotate_right(22);
            let maj = (a & b) ^ (a & c) ^ (b & c);
            let temp2 = s0.wrapping_add(maj);

            h = g;
            g = f;
            f = e;
            e = d.wrapping_add(temp1);
            d = c;
            c = b;
            b = a;
            a = temp1.wrapping_add(temp2);
        }

        state[0] = state[0].wrapping_add(a);
        state[1] = state[1].wrapping_add(b);
        state[2] = state[2].wrapping_add(c);
        state[3] = state[3].wrapping_add(d);
        state[4] = state[4].wrapping_add(e);
        state[5] = state[5].wrapping_add(f);
        state[6] = state[6].wrapping_add(g);
        state[7] = state[7].wrapping_add(h);
    }

    pub(crate) fn update(&mut self, mut data: &[u8]) {
        self.total_len = self.total_len.wrapping_add(data.len() as u64);
        if self.buffer_len > 0 {
            let need = 64 - self.buffer_len;
            let take = data.len().min(need);
            self.buffer[self.buffer_len..self.buffer_len + take].copy_from_slice(&data[..take]);
            self.buffer_len += take;
            data = &data[take..];
            if self.buffer_len == 64 {
                let block = self.buffer;
                Self::compress(&mut self.state, &block);
                self.buffer_len = 0;
            }
        }
        while data.len() >= 64 {
            let mut block = [0u8; 64];
            block.copy_from_slice(&data[..64]);
            Self::compress(&mut self.state, &block);
            data = &data[64..];
        }
        if !data.is_empty() {
            self.buffer[..data.len()].copy_from_slice(data);
            self.buffer_len = data.len();
        }
    }

    pub(crate) fn finalize_hex(mut self) -> String {
        let bit_len = self.total_len.wrapping_mul(8);
        self.buffer[self.buffer_len] = 0x80;
        self.buffer_len += 1;

        if self.buffer_len > 56 {
            self.buffer[self.buffer_len..64].fill(0);
            let block = self.buffer;
            Self::compress(&mut self.state, &block);
            self.buffer_len = 0;
        }
        self.buffer[self.buffer_len..56].fill(0);
        self.buffer[56..64].copy_from_slice(&bit_len.to_be_bytes());
        let block = self.buffer;
        Self::compress(&mut self.state, &block);

        let mut out = String::with_capacity(64);
        for word in self.state {
            out.push_str(&format!("{:08x}", word));
        }
        out
    }
}

pub(crate) fn normalize_sha256_hex(raw: &str) -> Option<String> {
    let trimmed = raw.trim();
    let stripped = trimmed
        .strip_prefix("sha256:")
        .or_else(|| trimmed.strip_prefix("SHA256:"))
        .unwrap_or(trimmed)
        .trim();
    if stripped.len() == 64 && stripped.bytes().all(|b| b.is_ascii_hexdigit()) {
        Some(stripped.to_ascii_lowercase())
    } else {
        None
    }
}

pub(crate) fn parse_sha256_from_manifest(content: &str, asset_name: &str) -> Option<String> {
    let non_empty: Vec<&str> = content
        .lines()
        .map(str::trim)
        .filter(|l| !l.is_empty() && !l.starts_with('#'))
        .collect();

    for line in &non_empty {
        let mut parts = line.split_whitespace();
        let first = parts.next().unwrap_or("");
        if let Some(hash) = normalize_sha256_hex(first) {
            if let Some(file_part) = parts.next() {
                let clean_name = file_part
                    .trim_start_matches('*')
                    .trim_start_matches("./")
                    .trim_start_matches('/');
                let basename = clean_name
                    .rsplit(|c| c == '/' || c == '\\')
                    .next()
                    .unwrap_or(clean_name);
                if clean_name.eq_ignore_ascii_case(asset_name)
                    || basename.eq_ignore_ascii_case(asset_name)
                {
                    return Some(hash);
                }
            }
        }
    }

    if non_empty.len() == 1 {
        let first_token = non_empty[0].split_whitespace().next().unwrap_or("");
        if let Some(hash) = normalize_sha256_hex(first_token) {
            return Some(hash);
        }
    }

    None
}

pub(crate) fn extract_zip_binaries(zip_path: &Path, targets: &[(&str, PathBuf)]) -> Result<(), String> {
    let file = std::fs::File::open(zip_path).map_err(|e| e.to_string())?;
    let mut archive = zip::ZipArchive::new(file).map_err(|e| e.to_string())?;
    let mut staged: Vec<Option<(PathBuf, PathBuf)>> = vec![None; targets.len()];

    let cleanup_staged = |items: &[Option<(PathBuf, PathBuf)>]| {
        for item in items.iter().flatten() {
            let _ = std::fs::remove_file(&item.0);
        }
    };

    for i in 0..archive.len() {
        let entry = match archive.by_index(i) {
            Ok(e) => e,
            Err(e) => {
                cleanup_staged(&staged);
                return Err(e.to_string());
            }
        };
        if entry.is_dir() {
            continue;
        }
        let name = entry.name().to_string();
        for (idx, (target_suffix, dest_path)) in targets.iter().enumerate() {
            if staged[idx].is_some() {
                continue;
            }
            if name.eq_ignore_ascii_case(target_suffix)
                || name.ends_with(&format!("/{}", target_suffix))
                || name.ends_with(&format!("\\{}", target_suffix))
            {
                let parent = dest_path.parent().unwrap_or_else(|| Path::new("."));
                let temp_path = make_temp_path(parent, target_suffix, "");
                let mut out = match std::fs::File::create(&temp_path) {
                    Ok(f) => f,
                    Err(e) => {
                        cleanup_staged(&staged);
                        return Err(e.to_string());
                    }
                };
                let mut limited = entry.take(MAX_EXTRACTED_BIN_BYTES + 1);
                let copied = match std::io::copy(&mut limited, &mut out) {
                    Ok(n) => n,
                    Err(e) => {
                        drop(out);
                        let _ = std::fs::remove_file(&temp_path);
                        cleanup_staged(&staged);
                        return Err(e.to_string());
                    }
                };
                if copied == 0 || copied > MAX_EXTRACTED_BIN_BYTES {
                    drop(out);
                    let _ = std::fs::remove_file(&temp_path);
                    cleanup_staged(&staged);
                    return Err(format!(
                        "Extracted {} has invalid size ({} bytes).",
                        target_suffix, copied
                    ));
                }
                if let Err(e) = out.flush() {
                    drop(out);
                    let _ = std::fs::remove_file(&temp_path);
                    cleanup_staged(&staged);
                    return Err(e.to_string());
                }
                drop(out);
                make_executable(&temp_path);
                staged[idx] = Some((temp_path, dest_path.clone()));
                break;
            }
        }
        if staged.iter().all(|s| s.is_some()) {
            break;
        }
    }

    if let Some((missing, _)) = targets
        .iter()
        .zip(staged.iter())
        .find(|(_, item)| item.is_none())
        .map(|(t, _)| t)
    {
        cleanup_staged(&staged);
        return Err(format!("Failed to find {} in archive.", missing));
    }

    for item in staged.iter().flatten() {
        if let Err(e) = replace_file_atomically(&item.0, &item.1) {
            cleanup_staged(&staged);
            return Err(e);
        }
    }

    Ok(())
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

pub(crate) fn check_command_version(bin: &Path, arg: &str) -> Option<String> {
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

pub(crate) fn parse_version_parts(ver: &str) -> Option<Vec<u64>> {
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

pub(crate) fn is_newer_version(current: &str, latest: &str) -> bool {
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

#[derive(Serialize, Deserialize, Default, Clone)]
pub(crate) struct EngineMeta {
    #[serde(default)]
    ffmpeg_sha256: String,
    #[serde(default)]
    ffmpeg_release_id: String,
}

pub(crate) fn engine_meta_path(bin_dir: &Path) -> PathBuf {
    bin_dir.join(".engine-meta.json")
}

pub(crate) fn read_engine_meta(bin_dir: &Path) -> EngineMeta {
    std::fs::read_to_string(engine_meta_path(bin_dir))
        .ok()
        .and_then(|s| serde_json::from_str::<EngineMeta>(&s).ok())
        .unwrap_or_default()
}

pub(crate) fn write_engine_meta(bin_dir: &Path, meta: &EngineMeta) {
    if let Ok(json) = serde_json::to_string_pretty(meta) {
        let tmp = make_temp_path(bin_dir, "engine-meta", ".json");
        if std::fs::write(&tmp, json).is_ok() {
            let _ = replace_file_atomically(&tmp, &engine_meta_path(bin_dir));
        } else {
            let _ = std::fs::remove_file(&tmp);
        }
    }
}

pub(crate) fn parse_ffmpeg_version(first_line: &str) -> String {
    let trimmed = first_line.trim();
    if let Some(rest) = trimmed.strip_prefix("ffmpeg version ") {
        rest.split_whitespace().next().unwrap_or("").to_string()
    } else {
        trimmed.split_whitespace().next().unwrap_or("").to_string()
    }
}

pub(crate) fn extract_yyyymmdd_date(ver: &str) -> Option<String> {
    let bytes = ver.as_bytes();
    if bytes.len() < 8 {
        return None;
    }
    for i in (0..=bytes.len() - 8).rev() {
        let slice = &bytes[i..i + 8];
        if slice.iter().all(|b| b.is_ascii_digit()) {
            let year: u32 = std::str::from_utf8(&slice[0..4]).ok()?.parse().ok()?;
            let month: u32 = std::str::from_utf8(&slice[4..6]).ok()?.parse().ok()?;
            let day: u32 = std::str::from_utf8(&slice[6..8]).ok()?.parse().ok()?;
            if (2020..=2100).contains(&year) && (1..=12).contains(&month) && (1..=31).contains(&day)
            {
                return Some(format!("{:04}-{:02}-{:02}", year, month, day));
            }
        }
    }
    None
}

pub(crate) fn parse_deno_version(first_line: &str) -> String {
    let trimmed = first_line.trim();
    if let Some(rest) = trimmed.strip_prefix("deno ") {
        rest.split_whitespace()
            .next()
            .unwrap_or("")
            .trim_start_matches('v')
            .to_string()
    } else {
        trimmed
            .split_whitespace()
            .next()
            .unwrap_or("")
            .trim_start_matches('v')
            .to_string()
    }
}

pub(crate) fn build_http_client(timeout_secs: u64) -> Result<reqwest::Client, String> {
    reqwest::Client::builder()
        .user_agent(ENGINE_USER_AGENT)
        .connect_timeout(Duration::from_secs(DOWNLOAD_CONNECT_TIMEOUT_SECS))
        .timeout(Duration::from_secs(timeout_secs))
        .redirect(reqwest::redirect::Policy::limited(10))
        .build()
        .map_err(|e| e.to_string())
}

pub(crate) async fn fetch_https_text_limited(url: &str, max_bytes: u64) -> Result<String, String> {
    if !url.starts_with("https://") {
        return Err(format!("Refusing non-HTTPS URL: {}", url));
    }
    let client = build_http_client(API_TIMEOUT_SECS)?;
    let mut resp = client.get(url).send().await.map_err(|e| e.to_string())?;
    if resp.url().scheme() != "https" {
        return Err("Refusing redirect to non-HTTPS URL.".to_string());
    }
    if !resp.status().is_success() {
        return Err(format!("HTTP error: {}", resp.status()));
    }
    if let Some(len) = resp.content_length() {
        if len > max_bytes {
            return Err(format!(
                "Response too large ({} bytes, max {} bytes).",
                len, max_bytes
            ));
        }
    }
    let mut buf = Vec::new();
    while let Some(chunk) = resp.chunk().await.map_err(|e| e.to_string())? {
        if (buf.len() as u64).saturating_add(chunk.len() as u64) > max_bytes {
            return Err(format!("Response exceeded {} byte limit.", max_bytes));
        }
        buf.extend_from_slice(&chunk);
    }
    String::from_utf8(buf).map_err(|e| e.to_string())
}

pub(crate) async fn download_verified_to_temp(
    app: &AppHandle,
    url: &str,
    temp_path: &Path,
    max_bytes: u64,
    expected_sha256: Option<&str>,
    target: &str,
    label: &str,
) -> Result<String, String> {
    if !url.starts_with("https://") {
        return Err(format!("Refusing non-HTTPS download URL: {}", url));
    }

    let client = build_http_client(DOWNLOAD_TOTAL_TIMEOUT_SECS)?;
    let mut resp = client.get(url).send().await.map_err(|e| e.to_string())?;
    if resp.url().scheme() != "https" {
        return Err("Refusing redirect to non-HTTPS download URL.".to_string());
    }
    if !resp.status().is_success() {
        return Err(format!("HTTP error: {}", resp.status()));
    }

    let total = resp.content_length().unwrap_or(0);
    if total > max_bytes {
        return Err(format!(
            "{} download ({} bytes) exceeds maximum allowed size ({} bytes).",
            label, total, max_bytes
        ));
    }

    let mut file = std::fs::File::create(temp_path).map_err(|e| e.to_string())?;
    let mut hasher = Sha256Hasher::new();
    let mut downloaded: u64 = 0;
    let mut last_pct: u64 = 999;

    while let Some(chunk) = match resp.chunk().await {
        Ok(c) => c,
        Err(e) => {
            drop(file);
            let _ = std::fs::remove_file(temp_path);
            return Err(e.to_string());
        }
    } {
        downloaded = downloaded.saturating_add(chunk.len() as u64);
        if downloaded > max_bytes {
            drop(file);
            let _ = std::fs::remove_file(temp_path);
            return Err(format!(
                "{} download exceeded maximum allowed size ({} bytes).",
                label, max_bytes
            ));
        }

        if let Err(e) = file.write_all(&chunk) {
            drop(file);
            let _ = std::fs::remove_file(temp_path);
            return Err(e.to_string());
        }
        hasher.update(&chunk);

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

    if downloaded == 0 {
        drop(file);
        let _ = std::fs::remove_file(temp_path);
        return Err(format!("Downloaded {} file is empty.", label));
    }

    if let Err(e) = file.flush().and_then(|_| file.sync_all()) {
        drop(file);
        let _ = std::fs::remove_file(temp_path);
        return Err(e.to_string());
    }
    drop(file);

    let actual_sha256 = hasher.finalize_hex();
    if let Some(expected) = expected_sha256 {
        let _ = app.emit(
            "engine-progress",
            EngineProgress {
                target: target.to_string(),
                state: "downloading".to_string(),
                text: format!("Verifying {}...", label),
            },
        );
        let Some(norm_expected) = normalize_sha256_hex(expected) else {
            let _ = std::fs::remove_file(temp_path);
            return Err(format!("Invalid expected SHA-256 format for {}.", label));
        };
        if !actual_sha256.eq_ignore_ascii_case(&norm_expected) {
            let _ = std::fs::remove_file(temp_path);
            return Err(format!(
                "SHA-256 checksum mismatch for {} (expected {}, got {}).",
                label, norm_expected, actual_sha256
            ));
        }
    }

    Ok(actual_sha256)
}

pub(crate) fn find_github_asset<'a>(release: &'a Value, asset_name: &str) -> Option<&'a Value> {
    release["assets"]
        .as_array()?
        .iter()
        .find(|a| a["name"].as_str().map(|n| n == asset_name).unwrap_or(false))
}

pub(crate) fn asset_github_sha256(asset: &Value) -> Option<String> {
    asset["digest"].as_str().and_then(normalize_sha256_hex)
}

pub(crate) struct ResolvedReleaseAsset {
    version: String,
    download_url: String,
    sha256: Option<String>,
}

pub(crate) fn ytdlp_asset_name() -> &'static str {
    if cfg!(windows) {
        "yt-dlp.exe"
    } else if cfg!(target_os = "macos") {
        "yt-dlp_macos"
    } else {
        "yt-dlp"
    }
}

pub(crate) async fn resolve_ytdlp_release() -> Result<ResolvedReleaseAsset, String> {
    let asset_name = ytdlp_asset_name();
    let body = fetch_https_text_limited(
        "https://api.github.com/repos/yt-dlp/yt-dlp/releases/latest",
        MAX_API_RESPONSE_BYTES,
    )
    .await?;
    let json: Value = serde_json::from_str(&body).map_err(|e| e.to_string())?;
    let version = json["tag_name"]
        .as_str()
        .unwrap_or("")
        .trim()
        .trim_start_matches('v')
        .to_string();

    let asset = find_github_asset(&json, asset_name);
    let download_url = asset
        .and_then(|a| a["browser_download_url"].as_str())
        .map(str::to_string)
        .unwrap_or_else(|| {
            format!(
                "https://github.com/yt-dlp/yt-dlp/releases/latest/download/{}",
                asset_name
            )
        });

    let mut sha256 = asset.and_then(asset_github_sha256);
    if sha256.is_none() {
        let sums_url = find_github_asset(&json, "SHA2-256SUMS")
            .and_then(|a| a["browser_download_url"].as_str())
            .unwrap_or("https://github.com/yt-dlp/yt-dlp/releases/latest/download/SHA2-256SUMS");
        if let Ok(sums_text) = fetch_https_text_limited(sums_url, MAX_API_RESPONSE_BYTES).await {
            sha256 = parse_sha256_from_manifest(&sums_text, asset_name);
        }
    }

    Ok(ResolvedReleaseAsset {
        version,
        download_url,
        sha256,
    })
}

pub(crate) fn btbn_ffmpeg_asset_name() -> &'static str {
    if cfg!(target_os = "linux") {
        "ffmpeg-master-latest-linux64-gpl.tar.xz"
    } else {
        "ffmpeg-master-latest-win64-gpl.zip"
    }
}

pub(crate) async fn resolve_btbn_ffmpeg_release() -> Result<ResolvedReleaseAsset, String> {
    let asset_name = btbn_ffmpeg_asset_name();
    let body = fetch_https_text_limited(
        "https://api.github.com/repos/BtbN/FFmpeg-Builds/releases/tags/latest",
        MAX_API_RESPONSE_BYTES,
    )
    .await?;
    let json: Value = serde_json::from_str(&body).map_err(|e| e.to_string())?;

    let asset = find_github_asset(&json, asset_name);
    let download_url = asset
        .and_then(|a| a["browser_download_url"].as_str())
        .map(str::to_string)
        .unwrap_or_else(|| {
            format!(
                "https://github.com/BtbN/FFmpeg-Builds/releases/download/latest/{}",
                asset_name
            )
        });

    let date_raw = asset
        .and_then(|a| a["updated_at"].as_str())
        .or_else(|| json["published_at"].as_str())
        .unwrap_or("");
    let version = date_raw.get(..10).unwrap_or("").to_string();

    let mut sha256 = asset.and_then(asset_github_sha256);
    if sha256.is_none() {
        let manifest_url = find_github_asset(&json, "checksums.sha256")
            .and_then(|a| a["browser_download_url"].as_str())
            .unwrap_or(
                "https://github.com/BtbN/FFmpeg-Builds/releases/download/latest/checksums.sha256",
            );
        if let Ok(sums_text) = fetch_https_text_limited(manifest_url, MAX_API_RESPONSE_BYTES).await
        {
            sha256 = parse_sha256_from_manifest(&sums_text, asset_name);
        }
    }
    if sha256.is_none() {
        let single_sha_url = format!("{}.sha256", download_url);
        if let Ok(sha_text) =
            fetch_https_text_limited(&single_sha_url, MAX_API_RESPONSE_BYTES).await
        {
            sha256 = parse_sha256_from_manifest(&sha_text, asset_name);
        }
    }

    Ok(ResolvedReleaseAsset {
        version,
        download_url,
        sha256,
    })
}

pub(crate) fn deno_asset_name() -> &'static str {
    if cfg!(windows) {
        "deno-x86_64-pc-windows-msvc.zip"
    } else if cfg!(all(target_os = "macos", target_arch = "aarch64")) {
        "deno-aarch64-apple-darwin.zip"
    } else if cfg!(target_os = "macos") {
        "deno-x86_64-apple-darwin.zip"
    } else {
        "deno-x86_64-unknown-linux-gnu.zip"
    }
}

pub(crate) async fn resolve_deno_release() -> Result<ResolvedReleaseAsset, String> {
    let asset_name = deno_asset_name();
    let body = fetch_https_text_limited(
        "https://api.github.com/repos/denoland/deno/releases/latest",
        MAX_API_RESPONSE_BYTES,
    )
    .await?;
    let json: Value = serde_json::from_str(&body).map_err(|e| e.to_string())?;
    let version = json["tag_name"]
        .as_str()
        .unwrap_or("")
        .trim()
        .trim_start_matches('v')
        .to_string();

    let asset = find_github_asset(&json, asset_name);
    let download_url = asset
        .and_then(|a| a["browser_download_url"].as_str())
        .map(str::to_string)
        .unwrap_or_else(|| {
            format!(
                "https://github.com/denoland/deno/releases/latest/download/{}",
                asset_name
            )
        });

    let mut sha256 = asset.and_then(asset_github_sha256);
    if sha256.is_none() {
        let sha_asset_name = format!("{}.sha256sum", asset_name);
        let sha_url = find_github_asset(&json, &sha_asset_name)
            .and_then(|a| a["browser_download_url"].as_str())
            .map(str::to_string)
            .unwrap_or_else(|| format!("{}.sha256sum", download_url));
        if let Ok(sha_text) = fetch_https_text_limited(&sha_url, MAX_API_RESPONSE_BYTES).await {
            sha256 = parse_sha256_from_manifest(&sha_text, asset_name);
        }
    }

    Ok(ResolvedReleaseAsset {
        version,
        download_url,
        sha256,
    })
}

pub(crate) async fn install_or_update_ytdlp(app: &AppHandle, bin_dir: &Path) -> Result<(), String> {
    let _ = app.emit(
        "engine-progress",
        EngineProgress {
            target: "ytdlp".to_string(),
            state: "downloading".to_string(),
            text: "Downloading yt-dlp...".to_string(),
        },
    );

    let release = resolve_ytdlp_release().await.map_err(|e| {
        let _ = app.emit(
            "engine-progress",
            EngineProgress {
                target: "ytdlp".to_string(),
                state: "error".to_string(),
                text: "yt-dlp failed".to_string(),
            },
        );
        e
    })?;

    let expected_sha = release.sha256.as_deref().ok_or_else(|| {
        let _ = app.emit(
            "engine-progress",
            EngineProgress {
                target: "ytdlp".to_string(),
                state: "error".to_string(),
                text: "yt-dlp checksum unavailable".to_string(),
            },
        );
        "Could not retrieve official SHA-256 checksum for yt-dlp.".to_string()
    })?;

    let ytdlp_dest = bin_dir.join(platform_bin_name("yt-dlp"));
    let temp_path = make_temp_path(bin_dir, "yt-dlp", if cfg!(windows) { ".exe" } else { "" });

    if let Err(e) = download_verified_to_temp(
        app,
        &release.download_url,
        &temp_path,
        MAX_YTDLP_BYTES,
        Some(expected_sha),
        "ytdlp",
        "yt-dlp",
    )
    .await
    {
        let _ = std::fs::remove_file(&temp_path);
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

    if let Err(e) = replace_file_atomically(&temp_path, &ytdlp_dest) {
        let _ = std::fs::remove_file(&temp_path);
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

    Ok(())
}

pub(crate) async fn install_or_update_ffmpeg(app: &AppHandle, bin_dir: &Path) -> Result<(), String> {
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
        let release = resolve_btbn_ffmpeg_release().await?;
        let expected_sha = release.sha256.as_deref().ok_or_else(|| {
            "Could not retrieve official SHA-256 checksum for FFmpeg.".to_string()
        })?;
        let tar_path = make_temp_path(bin_dir, "ffmpeg", ".tar.xz");
        let actual_sha = download_verified_to_temp(
            app,
            &release.download_url,
            &tar_path,
            MAX_FFMPEG_BYTES,
            Some(expected_sha),
            "ffmpeg",
            "FFmpeg",
        )
        .await?;

        let _ = app.emit(
            "engine-progress",
            EngineProgress {
                target: "ffmpeg".to_string(),
                state: "downloading".to_string(),
                text: "Extracting FFmpeg...".to_string(),
            },
        );

        let tar_clone = tar_path.clone();
        let stage_dir = make_temp_path(bin_dir, "ffmpeg_extract", "");
        let ffmpeg_dest_clone = ffmpeg_dest.clone();
        let ffprobe_dest_clone = ffprobe_dest.clone();

        tokio::task::spawn_blocking(move || -> Result<(), String> {
            std::fs::create_dir_all(&stage_dir).map_err(|e| e.to_string())?;
            let status = Command::new("tar")
                .args([
                    "-xf",
                    &tar_clone.to_string_lossy(),
                    "--wildcards",
                    "--strip-components=2",
                    "-C",
                    &stage_dir.to_string_lossy(),
                    "*/bin/ffmpeg",
                    "*/bin/ffprobe",
                ])
                .stdin(Stdio::null())
                .status()
                .map_err(|e| e.to_string())?;
            let _ = std::fs::remove_file(&tar_clone);
            if !status.success() {
                let _ = std::fs::remove_dir_all(&stage_dir);
                return Err("Failed to extract FFmpeg archive.".to_string());
            }
            let staged_ffmpeg = stage_dir.join("ffmpeg");
            let staged_ffprobe = stage_dir.join("ffprobe");
            if !staged_ffmpeg.is_file() || !staged_ffprobe.is_file() {
                let _ = std::fs::remove_dir_all(&stage_dir);
                return Err("Extracted FFmpeg archive is missing binaries.".to_string());
            }
            let res = replace_file_atomically(&staged_ffmpeg, &ffmpeg_dest_clone)
                .and_then(|_| replace_file_atomically(&staged_ffprobe, &ffprobe_dest_clone));
            let _ = std::fs::remove_dir_all(&stage_dir);
            res
        })
        .await
        .map_err(|e| e.to_string())??;

        let mut meta = read_engine_meta(bin_dir);
        meta.ffmpeg_sha256 = actual_sha;
        meta.ffmpeg_release_id = release.version;
        write_engine_meta(bin_dir, &meta);
    } else if cfg!(windows) {
        let release = resolve_btbn_ffmpeg_release().await?;
        let expected_sha = release.sha256.as_deref().ok_or_else(|| {
            "Could not retrieve official SHA-256 checksum for FFmpeg.".to_string()
        })?;
        let zip_path = make_temp_path(bin_dir, "ffmpeg", ".zip");
        let actual_sha = download_verified_to_temp(
            app,
            &release.download_url,
            &zip_path,
            MAX_FFMPEG_BYTES,
            Some(expected_sha),
            "ffmpeg",
            "FFmpeg",
        )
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

        let mut meta = read_engine_meta(bin_dir);
        meta.ffmpeg_sha256 = actual_sha;
        meta.ffmpeg_release_id = release.version;
        write_engine_meta(bin_dir, &meta);
    } else {
        // macOS (evermeet.cx publishes GPG .asc signatures, not SHA-256 files; enforce HTTPS, timeout, size limit, and atomic temp install)
        let zip_path = make_temp_path(bin_dir, "ffmpeg", ".zip");
        let ffmpeg_url = "https://evermeet.cx/ffmpeg/getrelease/zip";
        download_verified_to_temp(
            app,
            ffmpeg_url,
            &zip_path,
            MAX_FFMPEG_BYTES,
            None,
            "ffmpeg",
            "FFmpeg",
        )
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

        let zip_path = make_temp_path(bin_dir, "ffprobe", ".zip");
        let ffprobe_url = "https://evermeet.cx/ffmpeg/getrelease/ffprobe/zip";
        download_verified_to_temp(
            app,
            ffprobe_url,
            &zip_path,
            MAX_FFMPEG_BYTES,
            None,
            "ffmpeg",
            "FFprobe",
        )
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

    Ok(())
}

pub(crate) async fn install_or_update_deno(app: &AppHandle, bin_dir: &Path) -> Result<(), String> {
    let _ = app.emit(
        "engine-progress",
        EngineProgress {
            target: "deno".to_string(),
            state: "downloading".to_string(),
            text: "Downloading Deno (0%)".to_string(),
        },
    );

    let release = resolve_deno_release().await.map_err(|e| {
        let _ = app.emit(
            "engine-progress",
            EngineProgress {
                target: "deno".to_string(),
                state: "error".to_string(),
                text: "Deno failed".to_string(),
            },
        );
        e
    })?;

    let expected_sha = release.sha256.as_deref().ok_or_else(|| {
        let _ = app.emit(
            "engine-progress",
            EngineProgress {
                target: "deno".to_string(),
                state: "error".to_string(),
                text: "Deno checksum unavailable".to_string(),
            },
        );
        "Could not retrieve official SHA-256 checksum for Deno.".to_string()
    })?;

    let zip_path = make_temp_path(bin_dir, "deno", ".zip");
    let deno_bin_name = platform_bin_name("deno");
    let deno_dest = bin_dir.join(&deno_bin_name);

    if let Err(e) = download_verified_to_temp(
        app,
        &release.download_url,
        &zip_path,
        MAX_DENO_BYTES,
        Some(expected_sha),
        "deno",
        "Deno",
    )
    .await
    {
        let _ = std::fs::remove_file(&zip_path);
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
        let res = extract_zip_binaries(&zip_clone, &[(&target_suffix, dest_clone)]);
        let _ = std::fs::remove_file(&zip_clone);
        res
    })
    .await
    .map_err(|e| e.to_string())??;

    Ok(())
}

pub(crate) async fn check_engines(app: AppHandle) -> Result<EngineStatus, String> {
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
        let ffmpeg_raw = check_command_version(&ffmpeg_bin, "-version");
        let ffprobe_ver = check_command_version(&ffprobe_bin, "-version");
        let deno_raw = if deno_bin.exists() {
            check_command_version(&deno_bin, "--version")
        } else {
            None
        };

        let ffmpeg_version = ffmpeg_raw
            .as_deref()
            .map(parse_ffmpeg_version)
            .unwrap_or_default();
        let deno_version = deno_raw
            .as_deref()
            .map(parse_deno_version)
            .unwrap_or_default();

        EngineStatus {
            ytdlp_ready: ytdlp_ver.is_some(),
            ytdlp_version: ytdlp_ver.unwrap_or_default(),
            ffmpeg_ready: ffmpeg_raw.is_some() && ffprobe_ver.is_some(),
            ffmpeg_version,
            deno_ready: deno_raw.is_some(),
            deno_version,
            bin_dir: bin_dir.to_string_lossy().to_string(),
        }
    })
    .await
    .map_err(|e| e.to_string())
}

pub(crate) async fn check_ytdlp_update(app: AppHandle) -> Result<YtdlpUpdateInfo, String> {
    let ytdlp_bin = resolve_binary(&app, "yt-dlp");
    let current_version = tokio::task::spawn_blocking(move || {
        check_command_version(&ytdlp_bin, "--version").unwrap_or_default()
    })
    .await
    .map_err(|e| e.to_string())?;

    if current_version.is_empty() {
        return Ok(EngineUpdateInfo {
            current_version: String::new(),
            latest_version: String::new(),
            update_available: false,
        });
    }

    let release = resolve_ytdlp_release().await?;
    let update_available =
        !release.version.is_empty() && is_newer_version(&current_version, &release.version);

    Ok(EngineUpdateInfo {
        current_version,
        latest_version: release.version,
        update_available,
    })
}

pub(crate) async fn check_ffmpeg_update_inner(app: AppHandle) -> Result<EngineUpdateInfo, String> {
    let bin_dir = get_bin_dir(&app)?;
    let ffmpeg_bin = resolve_binary(&app, "ffmpeg");
    let current_version = tokio::task::spawn_blocking(move || {
        check_command_version(&ffmpeg_bin, "-version")
            .as_deref()
            .map(parse_ffmpeg_version)
            .unwrap_or_default()
    })
    .await
    .map_err(|e| e.to_string())?;

    if current_version.is_empty() {
        return Ok(EngineUpdateInfo {
            current_version: String::new(),
            latest_version: String::new(),
            update_available: false,
        });
    }

    if cfg!(target_os = "macos") {
        let body = fetch_https_text_limited(
            "https://evermeet.cx/ffmpeg/info/ffmpeg/release",
            MAX_API_RESPONSE_BYTES,
        )
        .await?;
        let json: Value = serde_json::from_str(&body).map_err(|e| e.to_string())?;
        let latest_version = json["version"]
            .as_str()
            .or_else(|| json.as_array().and_then(|a| a.first()).and_then(|v| v["version"].as_str()))
            .unwrap_or("")
            .trim()
            .to_string();
        let update_available =
            !latest_version.is_empty() && is_newer_version(&current_version, &latest_version);
        return Ok(EngineUpdateInfo {
            current_version,
            latest_version,
            update_available,
        });
    }

    let release = resolve_btbn_ffmpeg_release().await?;
    let meta = read_engine_meta(&bin_dir);
    let update_available = if !meta.ffmpeg_sha256.is_empty() {
        if let Some(latest_sha) = release.sha256.as_deref() {
            !meta.ffmpeg_sha256.eq_ignore_ascii_case(latest_sha)
        } else if !meta.ffmpeg_release_id.is_empty() && !release.version.is_empty() {
            release.version > meta.ffmpeg_release_id
        } else {
            false
        }
    } else if let Some(cur_date) = extract_yyyymmdd_date(&current_version) {
        !release.version.is_empty() && release.version > cur_date
    } else {
        false
    };

    Ok(EngineUpdateInfo {
        current_version,
        latest_version: release.version,
        update_available,
    })
}

pub(crate) async fn check_deno_update_inner(app: AppHandle) -> Result<EngineUpdateInfo, String> {
    let bin_dir = get_bin_dir(&app)?;
    let deno_bin = bin_dir.join(platform_bin_name("deno"));
    let current_version = tokio::task::spawn_blocking(move || {
        if deno_bin.exists() {
            check_command_version(&deno_bin, "--version")
                .as_deref()
                .map(parse_deno_version)
                .unwrap_or_default()
        } else {
            String::new()
        }
    })
    .await
    .map_err(|e| e.to_string())?;

    if current_version.is_empty() {
        return Ok(EngineUpdateInfo {
            current_version: String::new(),
            latest_version: String::new(),
            update_available: false,
        });
    }

    let release = resolve_deno_release().await?;
    let update_available =
        !release.version.is_empty() && is_newer_version(&current_version, &release.version);

    Ok(EngineUpdateInfo {
        current_version,
        latest_version: release.version,
        update_available,
    })
}

pub(crate) async fn check_all_engines_update(app: AppHandle) -> Result<AllEnginesUpdateInfo, String> {
    let (ytdlp_res, ffmpeg_res, deno_res) = tokio::join!(
        check_ytdlp_update(app.clone()),
        check_ffmpeg_update_inner(app.clone()),
        check_deno_update_inner(app.clone()),
    );

    let fallback = || EngineUpdateInfo {
        current_version: String::new(),
        latest_version: String::new(),
        update_available: false,
    };

    Ok(AllEnginesUpdateInfo {
        ytdlp: ytdlp_res.unwrap_or_else(|_| fallback()),
        ffmpeg: ffmpeg_res.unwrap_or_else(|_| fallback()),
        deno: deno_res.unwrap_or_else(|_| fallback()),
    })
}

pub(crate) async fn update_ytdlp(app: AppHandle) -> Result<EngineStatus, String> {
    let bin_dir = get_bin_dir(&app)?;
    install_or_update_ytdlp(&app, &bin_dir).await?;
    check_engines(app).await
}

pub(crate) async fn update_engine(app: AppHandle, target: String) -> Result<EngineStatus, String> {
    let bin_dir = get_bin_dir(&app)?;
    match target.as_str() {
        "ytdlp" => install_or_update_ytdlp(&app, &bin_dir).await?,
        "ffmpeg" => install_or_update_ffmpeg(&app, &bin_dir).await?,
        "deno" => install_or_update_deno(&app, &bin_dir).await?,
        other => return Err(format!("Unknown engine target: {}", other)),
    }
    check_engines(app).await
}

pub(crate) async fn setup_engines(app: AppHandle, force_update: bool) -> Result<EngineStatus, String> {
    let bin_dir = get_bin_dir(&app)?;
    let status = check_engines(app.clone()).await?;

    let update_info = if force_update {
        check_all_engines_update(app.clone()).await.ok()
    } else {
        None
    };

    let should_install_ytdlp = !status.ytdlp_ready
        || update_info
            .as_ref()
            .map(|u| u.ytdlp.update_available)
            .unwrap_or(false);
    if should_install_ytdlp {
        install_or_update_ytdlp(&app, &bin_dir).await?;
    }

    let should_install_ffmpeg = !status.ffmpeg_ready
        || update_info
            .as_ref()
            .map(|u| u.ffmpeg.update_available)
            .unwrap_or(false);
    if should_install_ffmpeg {
        install_or_update_ffmpeg(&app, &bin_dir).await?;
    }

    let should_install_deno = !status.deno_ready
        || update_info
            .as_ref()
            .map(|u| u.deno.update_available)
            .unwrap_or(false);
    if should_install_deno {
        install_or_update_deno(&app, &bin_dir).await?;
    }

    check_engines(app).await
}
