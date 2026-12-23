<div align="center">

<img src="src/assets/vidra-icon.png" alt="Vidra Logo" width="88" height="88" />

# Vidra

**A fast, lightweight, cross-platform desktop video & audio downloader, converter, media library, and video editor — built with Tauri v2, Rust, yt-dlp, FFmpeg, and Deno.**

[![Latest Release](https://img.shields.io/github/v/release/Margthus/Vidra?style=flat-square&color=6366f1)](https://github.com/Margthus/Vidra/releases/latest)
[![Platforms](https://img.shields.io/badge/platforms-Windows%20%7C%20macOS%20%7C%20Linux-0ea5e9?style=flat-square)](https://github.com/Margthus/Vidra/releases/latest)
[![Tauri v2](https://img.shields.io/badge/Tauri-v2-24c8db?style=flat-square&logo=tauri&logoColor=white)](https://v2.tauri.app/)
[![Rust](https://img.shields.io/badge/Rust-Backend-f97316?style=flat-square&logo=rust&logoColor=white)](https://www.rust-lang.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-22c55e?style=flat-square)](LICENSE)

[Download](#-download) · [Screenshots](#-screenshots) · [Features](#-features) · [Tech Stack](#-tech-stack) · [Development](#-development)

</div>

---

## 📦 Download

Pre-built installers for **Windows**, **macOS**, and **Linux** are published automatically on the **[GitHub Releases](https://github.com/Margthus/Vidra/releases/latest)** page.

- **Zero manual setup:** `yt-dlp`, `FFmpeg`, and `Deno` are automatically downloaded, verified via **SHA-256**, and configured on first launch if missing.
- **Auto-Updates:** Vidra includes a built-in signed app updater and one-click engine update checks right from Settings.

---

## 📸 Screenshots

<table>
  <tr>
    <td align="center" width="50%">
      <img src="docs/download-page.jpg" alt="Vidra Download View" />
      <br />
      <strong>Download &amp; Queue</strong><br />
      <sub>Video/playlist fetching, editable titles, timeline trim, subtitles, and speed limits</sub>
    </td>
    <td align="center" width="50%">
      <img src="docs/convert-page.jpg" alt="Vidra Convert View" />
      <br />
      <strong>Local Media Converter</strong><br />
      <sub>Batch drag-and-drop conversion with format pills and Discord/WhatsApp presets</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src="docs/editor-page.jpg" alt="Vidra Video Editor Studio" />
      <br />
      <strong>Video Editor Studio</strong><br />
      <sub>Live preview, In/Out timeline, Cut, Look, Layers, Audio, and Clips inspector</sub>
    </td>
    <td align="center" width="50%">
      <img src="docs/video-player.jpg" alt="Vidra Built-in Media Player" />
      <br />
      <strong>Built-in Vidra Player</strong><br />
      <sub>Custom HTML5 player with byte-range seeking, subtitles (CC), and speed controls</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src="docs/library-page.jpg" alt="Vidra Media Library" />
      <br />
      <strong>Media Library</strong><br />
      <sub>Auto-refreshing media browser with thumbnails, search, filters, and quick actions</sub>
    </td>
    <td align="center" width="50%">
      <img src="docs/settings-page.jpg" alt="Vidra Settings View" />
      <br />
      <strong>Settings &amp; Engines</strong><br />
      <sub>Themes, languages, SponsorBlock, codecs, proxy, and engine update management</sub>
    </td>
  </tr>
</table>

---

## ✨ Features

### ⬇️ Downloading & Queue Management
- **Broad Platform Support:** Download video and audio from hundreds of supported sites via `yt-dlp` paired with a managed `Deno` JavaScript runtime.
- **Playlist & Batch Import:** Fetch full playlists, pick specific entries into indexed subfolders, or import multiple links at once via the **Batch URLs** modal (paste lines or load a `.txt` file).
- **Pre-Download Customization:** Edit output titles directly in the preview card, choose filename templates (`Title`, `Channel - Title`, `Date - Title`), select manual or auto-generated subtitles, and embed cover art & metadata.
- **Timeline Trimming:** Pick exact start and end timestamps before downloading with the interactive dual-range slider.
- **Quality, Codec & Speed Control:** Choose preferred video codecs (`Auto`, `H.264`, `VP9`, `AV1`), audio bitrates (up to `320 kbps`), parallel fragment downloads (`1x`–`16x`), concurrent download limits (`1`–`5`), and custom per-download bandwidth caps (`MB/s`).
- **SponsorBlock Integration:** Automatically cut sponsor segments or mark them as chapters across customizable categories (`Sponsor`, `Self-promo`, `Intro`, `Outro`, `Interaction`, `Filler`).
- **Cookies & Proxy Support:** Authenticate age-restricted or member-only content using **Firefox** cookies or a `cookies.txt` file, and route requests through an optional **HTTP / SOCKS5 proxy**.
- **Smart Queue & Power Actions:** Pause, resume, reorder, or cancel individual/all tasks, receive desktop notifications on completion, and optionally trigger **Sleep** or **Shut down** (with a cancellable countdown dialog).

### 🔄 Local Media Conversion
- **Batch FFmpeg Conversion:** Drag and drop local video or audio files to convert between `MP4`, `MKV`, `WebM`, `MP3`, `M4A`, `WAV`, `FLAC`, and `GIF`.
- **Smart Quality Presets:** Choose from *Same quality*, *High (1080p)*, *Medium (720p)*, *Compressed (Small)*, and **Discord / WhatsApp (< 25 MB)**.
- **Quick Trim:** Trim single local files right inside the Convert tab before exporting.

### 🎬 Video Editor Studio
- **Live Preview & Timeline:** Interactive playback preview with `Set In [` / `Set Out ]` markers, one-click **PNG frame snapshots**, and a **Fast lossless cut** mode when no re-encoding is needed.
- **Cut:** Aspect ratio cropping (`Original`, `9:16`, `1:1`, `16:9`, `4:3`), `±90°` rotation, horizontal/vertical flip, playback speed (`0.5x`–`2x`), fade in/out (`1s`–`3s`), and video/audio reverse.
- **Look:** Color presets (`Normal`, `B&W`, `Sepia`, `Vivid`, `Warm`), brightness, contrast, saturation, blur, and video stabilization (`deshake`).
- **Layers:** Customizable text overlays (position, color, size), image/GIF overlays (position, scale, opacity, time window), and `.srt`/`.vtt` subtitles (soft embed or burn-in).
- **Audio:** Export volume (`0%`–`200%`), mute, EBU R128 loudness normalization (`loudnorm`), and background music/audio track (mix or replace).
- **Clips:** Append and concatenate extra video clips directly on export.

### 📚 Media Library & Built-in Player
- **Auto-Refreshing Library:** Browse downloaded and exported media with automatic thumbnails, `All` / `Video` / `Audio` filters, instant search, in-app rename, safe delete (including sidecar subtitles), Reveal in Folder, and one-click **Edit in Studio**.
- **Custom Vidra Player:** Stream local video and audio smoothly inside the app via a custom `vidramedia://` protocol with HTTP byte-range seeking, hover time tooltip, `±10s` skip, `0.5x`–`2x` speed pills, `CC` subtitle toggle, fullscreen, audio disc stage, and external player fallback.
- **History Tracking:** Filterable history of completed downloads and conversions.

### 🖥️ Desktop Experience & Security
- **Modern UI:** Custom frameless window, collapsible sidebar, **Dark / Light / System** themes, and 5 built-in languages (**English**, **Türkçe**, **Español**, **Deutsch**, **Français**).
- **Background & Clipboard Workflow:** Optional clipboard link watcher, single-instance focus protection, and minimize-to-system-tray support with localized tray actions.
- **Hardened & Modular Backend:** Strict Content Security Policy (CSP), allowlisted local media streaming, SHA-256 checksum verification with atomic binary replacement for engine updates, and automatic child-process cleanup on exit.

---

## 🛠️ Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Desktop Framework** | [Tauri v2](https://v2.tauri.app/) + [Rust](https://www.rust-lang.org/) |
| **Frontend** | Vanilla HTML, CSS, ES Modules JavaScript |
| **Media & Runtime Engines** | [`yt-dlp`](https://github.com/yt-dlp/yt-dlp), [`FFmpeg`](https://ffmpeg.org/) (`ffmpeg` + `ffprobe`), [`Deno`](https://deno.com/) |
| **CI/CD & Updates** | GitHub Actions (`tauri-action`) for Windows, macOS & Linux + Tauri Auto-Updater |

### Project Architecture

```text
Vidra/
├── src/                        # Frontend UI (index.html, styles.css, main.js, assets/)
├── src-tauri/src/
│   ├── commands/               # Tauri IPC commands (download, conversion, library, settings)
│   ├── models/                 # Request/response & settings data models
│   ├── services/               # Engine manager (SHA-256), yt-dlp, and FFmpeg pipelines
│   └── system/                 # System tray, notifications, process & path utilities
├── docs/                       # Application screenshots
└── .github/workflows/          # Cross-platform build & release pipeline
```

---

## 🚀 Development

### Prerequisites

- [Rust](https://www.rust-lang.org/tools/install) (stable toolchain) and Cargo
- [Tauri CLI v2](https://v2.tauri.app/start/prerequisites/) (`cargo install tauri-cli --version "^2"`)
- Platform dependencies:
  - **Windows:** WebView2 and Visual Studio C++ Build Tools
  - **macOS:** Xcode Command Line Tools
  - **Linux:** `libwebkit2gtk-4.1-dev`, `libappindicator3-dev`, `librsvg2-dev`, `patchelf`, `libxdo-dev`, `libssl-dev`
- `yt-dlp`, `FFmpeg`, and `Deno` *(automatically downloaded into Vidra's app data folder on first launch if missing)*

### Run Locally

```bash
git clone https://github.com/Margthus/Vidra.git
cd Vidra
cargo tauri dev
```

### Build & Test

```bash
# Run Rust backend unit tests
cargo test --manifest-path src-tauri/Cargo.toml

# Build production installer for your current platform
cargo tauri build
```

---

## 📄 License & Disclaimer

Vidra is released under the **[MIT License](LICENSE)**.

> **Disclaimer:** This software is intended solely for downloading, editing, and converting content that you own, have explicit permission to access, or that is in the public domain. Users are solely responsible for ensuring that their use of Vidra complies with applicable copyright laws and the Terms of Service of any third-party platforms. The author assumes no responsibility or liability for any misuse of this application.

### Third-Party Attributions
- **[FFmpeg](https://ffmpeg.org/):** Used for media processing, editing, and format conversion. Licensed under the [GPL](https://www.gnu.org/licenses/old-licenses/gpl-2.0.html) / [LGPL](https://www.gnu.org/licenses/old-licenses/lgpl-2.1.html). FFmpeg is a trademark of Fabrice Bellard.
- **[yt-dlp](https://github.com/yt-dlp/yt-dlp):** Used as the media extraction backend, released under [The Unlicense](https://unlicense.org/).
- **[Deno](https://deno.com/):** Used as a managed JavaScript runtime for `yt-dlp` extractors, licensed under the [MIT License](https://github.com/denoland/deno/blob/main/LICENSE.md).
