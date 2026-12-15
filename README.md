# Vidra

**Vidra** is a lightweight, desktop video and audio downloader/converter powered by **Tauri v2**, **Rust**, **yt-dlp**, and **FFmpeg**.

## Screenshots

<!-- Add your screenshots to the repository (e.g., inside a docs/ or assets/ folder) and update the paths below -->
![Vidra Download View](docs/download-page.jpg)
![Vidra Convert View](docs/convert-page.jpg)
![Settings View](docs/settings-page.jpg)

## Features

* **Broad Platform Support:** Download video and audio from hundreds of supported platforms via `yt-dlp`.
* **Playlist Support:** Fetch full playlists, select specific entries, and save them into indexed subfolders.
* **Timeline Trimming:** Select exact start and end timestamps before downloading using the interactive range slider.
* **SponsorBlock Integration:** Automatically cut sponsor segments, intros, and outros from YouTube downloads.
* **Concurrency & Bandwidth Control:** Configure simultaneous download limits (1–5) and per-download speed caps (`1 MB/s` – `25 MB/s` or `Unlimited`).
* **Local Media Conversion:** Batch convert local video and audio files across formats and quality presets using `FFmpeg`.
* **System Tray & Single Instance:** Minimize to the system tray to keep downloads running in the background, with single-instance protection bringing the active window to focus.
* **Queue Completion & Power Actions:** Receive desktop notifications when the queue finishes, with optional post-queue **Sleep** or **Shut down** actions.
* **Browser Cookies Integration:** Use session cookies (`--cookies-from-browser`) for age-restricted or login-required content.
* **Clipboard Watcher:** Automatically detect copied media links and populate the download bar.
* **Themes & Multi-Language Interface:** Dark, Light, and System themes with built-in support for English, Turkish, Spanish, German, and French.
* **Queue & History Management:** Track real-time progress, cancel individual or all active tasks, and browse completed items.
* **Automated Releases:** Automated Windows installer builds published via GitHub Actions on version tags (`v*`).

## Tech Stack

* **Desktop Framework:** Tauri v2 + Rust
* **Frontend:** HTML, CSS, JavaScript
* **Media Engines:** `yt-dlp` & `FFmpeg`
* **CI/CD:** GitHub Actions (`tauri-action`)

## Getting Started

### Prerequisites

* [Rust](https://www.rust-lang.org/) and Cargo
* [Tauri v2](https://v2.tauri.app/) system prerequisites (WebView2 and Visual Studio C++ Build Tools on Windows)
* `yt-dlp` and `FFmpeg` *(automatically downloaded on first launch if missing)*

### Run in Development

```bash
git clone https://github.com/Margthus/Vidra.git
cd Vidra
cargo tauri dev
```

# Disclaimer
This software is intended solely for downloading and converting content that you own, have explicit permission to access, or that is in the public domain. Users are solely responsible for ensuring that their use of Vidra complies with applicable copyright laws and the Terms of Service of any third-party platforms. The author assumes no responsibility or liability for any misuse of this application.

* **[FFmpeg](https://ffmpeg.org/):** Vidra uses FFmpeg binaries for media processing and format conversion. FFmpeg is licensed under the [GNU General Public License (GPL)](https://www.gnu.org/licenses/old-licenses/gpl-2.0.html) / [GNU Lesser General Public License (LGPL)](https://www.gnu.org/licenses/old-licenses/lgpl-2.1.html). FFmpeg is a trademark of Fabrice Bellard.
* **[yt-dlp](https://github.com/yt-dlp/yt-dlp):** Used as the media extraction backend, released under [The Unlicense](https://unlicense.org/).

