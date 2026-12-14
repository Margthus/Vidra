const { getCurrentWindow } = window.__TAURI__.window;
const { invoke } = window.__TAURI__.core;
const { listen } = window.__TAURI__.event;
const { open } = window.__TAURI__.dialog;
const appWindow = getCurrentWindow();

const ICON_CANCEL = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`;
const ICON_DONE = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>`;
const ICON_RETRY = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>`;
const ICON_FOLDER = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>`;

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
      convertQualitySelect.style.display = "none";
    } else {
      convertQualitySelect.style.display = "inline-block";
    }
  });
});

// Motor Durumu (yt-dlp & FFmpeg)
const ytdlpDot = document.getElementById("ytdlp-dot");
const ytdlpText = document.getElementById("ytdlp-status-text");
const ffmpegDot = document.getElementById("ffmpeg-dot");
const ffmpegText = document.getElementById("ffmpeg-status-text");
const settingsEngineInfo = document.getElementById("settings-engine-info");
const btnUpdateEngines = document.getElementById("btn-update-engines");

function setIndicator(target, state, text) {
  const dot = target === "ytdlp" ? ytdlpDot : ffmpegDot;
  const label = target === "ytdlp" ? ytdlpText : ffmpegText;
  dot.className = "status-dot " + (state === "ready" ? "green" : state === "error" ? "red" : "yellow");
  label.textContent = text;
}

function applyEngineStatus(status) {
  if (status.ytdlp_ready) {
    setIndicator("ytdlp", "ready", `yt-dlp (${status.ytdlp_version})`);
  } else {
    setIndicator("ytdlp", "error", "yt-dlp missing");
  }

  if (status.ffmpeg_ready) {
    setIndicator("ffmpeg", "ready", "FFmpeg is ready");
  } else {
    setIndicator("ffmpeg", "error", "FFmpeg missing");
  }

  if (settingsEngineInfo) {
    settingsEngineInfo.textContent = `yt-dlp: ${status.ytdlp_ready ? status.ytdlp_version : "Not installed"} · Folder: ${status.bin_dir}`;
  }
}

listen("engine-progress", (event) => {
  const { target, state, text } = event.payload;
  setIndicator(target, state, text);
});

async function initEngines(forceUpdate = false) {
  btnUpdateEngines.disabled = true;
  try {
    let status = await invoke("check_engines");
    applyEngineStatus(status);

    if (!status.ytdlp_ready || !status.ffmpeg_ready || forceUpdate) {
      status = await invoke("setup_engines", { forceUpdate });
      applyEngineStatus(status);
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
// SETTINGS YÖNETİMİ
// ==========================================
const settingsDownloadPath = document.getElementById("settings-download-path");
const btnOpenDownloadDir = document.getElementById("btn-open-download-dir");
const btnChangeDownloadDir = document.getElementById("btn-change-download-dir");
const selectConvertOutputMode = document.getElementById("select-convert-output-mode");

let currentSettings = {
  download_dir: "",
  convert_to_download_dir: false,
};

async function loadSettings() {
  try {
    currentSettings = await invoke("get_settings");
    settingsDownloadPath.textContent = currentSettings.download_dir;
    selectConvertOutputMode.value = currentSettings.convert_to_download_dir ? "downloads" : "same";
  } catch (err) {
    console.error("Settings load error:", err);
  }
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

let allHistoryItems = [];
let activeHistoryFilter = "all";

function renderHistory() {
  const filtered = allHistoryItems.filter((item) => {
    if (activeHistoryFilter === "all") return true;
    return item.kind === activeHistoryFilter;
  });

  if (filtered.length === 0) {
    historyListEl.innerHTML = `<div class="empty-queue-box">No history records found for this view.</div>`;
    return;
  }

  historyListEl.innerHTML = filtered
      .map((item) => {
        const badgeLabel = item.kind === "download" ? "Download" : "Convert";
        const timeStr = formatDate(item.timestamp_ms);
        return `
        <div class="history-card" data-id="${escapeHtml(item.id)}">
          <div class="history-left">
            <span class="history-kind-badge ${escapeHtml(item.kind)}">${badgeLabel}</span>
            <div class="history-meta-wrap">
              <div class="history-title" title="${escapeHtml(item.title)}">${escapeHtml(item.title)}</div>
              <div class="history-sub">${escapeHtml(item.detail)}${timeStr ? ` · ${timeStr}` : ""}</div>
            </div>
          </div>
          <div class="history-actions">
            <button class="action-square-btn btn-history-open" data-path="${escapeHtml(item.output_path)}" title="Show in folder">${ICON_FOLDER}</button>
            <button class="action-square-btn btn-history-del" data-id="${escapeHtml(item.id)}" title="Remove from history">${ICON_CANCEL}</button>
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

// Fetch Video Info
const urlInput = document.getElementById("url-input");
const btnFetch = document.getElementById("btn-fetch");
const fetchError = document.getElementById("fetch-error");
const previewThumb = document.getElementById("preview-thumb");
const previewTitle = document.getElementById("preview-title");
const previewMeta = document.getElementById("preview-meta");
const btnStartDownload = document.getElementById("btn-start-download");

let currentVideoInfo = null;

async function handleFetch() {
  const url = urlInput.value.trim();
  if (!url) return;

  fetchError.style.display = "none";
  btnFetch.disabled = true;
  btnFetch.textContent = "Fetching...";
  btnStartDownload.disabled = true;

  try {
    const info = await invoke("fetch_video_info", { url });
    currentVideoInfo = info;

    previewTitle.textContent = info.title;
    previewMeta.textContent = `${info.channel} · ${info.duration}`;

    if (info.thumbnail) {
      previewThumb.src = info.thumbnail;
      previewThumb.style.display = "block";
    } else {
      previewThumb.style.display = "none";
    }

    qualitySelect.innerHTML = info.qualities
        .map((q) => `<option value="${q}">${q}</option>`)
        .join("");

    btnStartDownload.disabled = false;
  } catch (err) {
    fetchError.textContent = String(err);
    fetchError.style.display = "block";
  } finally {
    btnFetch.disabled = false;
    btnFetch.textContent = "Fetch";
  }
}

btnFetch.addEventListener("click", handleFetch);
urlInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") handleFetch();
});

// Download Queue Yönetimi
const queueList = document.getElementById("download-queue-list");
const btnClearFinished = document.getElementById("btn-clear-finished");

function ensureDownloadEmptyState() {
  if (queueList.children.length === 0) {
    queueList.innerHTML = `<div class="empty-queue-box">No active downloads. Paste a link above and click Fetch.</div>`;
  }
}

function setCardRetryState(card, message) {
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
  actionBtn.title = "Retry";
  actionBtn.innerHTML = ICON_RETRY;
}

function createDownloadCard(info, jobParams) {
  const emptyBox = queueList.querySelector(".empty-queue-box");
  if (emptyBox) emptyBox.remove();

  const card = document.createElement("div");
  card.className = "queue-card";

  const badgeText =
      jobParams.mode === "audio"
          ? jobParams.format
          : `${jobParams.quality} ${jobParams.format}`;

  const thumbHtml = info.thumbnail
      ? `<img src="${escapeHtml(info.thumbnail)}" style="width:100%;height:100%;object-fit:cover;border-radius:6px;" />`
      : "";

  card.innerHTML = `
    <div class="mini-thumb">${thumbHtml}</div>
    <div class="queue-details">
      <div class="queue-title">${escapeHtml(info.title)} <span class="arrow-muted">· ${escapeHtml(badgeText)}</span></div>
      <div class="progress-track"><div class="progress-fill" style="width: 0%;"></div></div>
      <div class="queue-sub">Starting download...</div>
    </div>
    <button class="action-square-btn" title="Cancel">${ICON_CANCEL}</button>
  `;

  const actionBtn = card.querySelector(".action-square-btn");
  const fill = card.querySelector(".progress-fill");
  const sub = card.querySelector(".queue-sub");

  const runJob = () => {
    const taskId = `dl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    card.id = `queue-${taskId}`;
    card.dataset.taskId = taskId;
    card.dataset.state = "running";
    card.classList.remove("finished");

    fill.classList.remove("done");
    fill.style.background = "";
    fill.style.width = "0%";
    sub.classList.remove("done-text");
    sub.style.color = "";
    sub.textContent = "Starting download...";

    actionBtn.classList.remove("done-btn", "retry-btn");
    actionBtn.title = "Cancel";
    actionBtn.innerHTML = ICON_CANCEL;

    invoke("start_download", {
      id: taskId,
      url: jobParams.url,
      title: info.title,
      mode: jobParams.mode,
      quality: jobParams.quality,
      format: jobParams.format,
    }).catch((err) => {
      setCardRetryState(card, String(err));
    });
  };

  actionBtn.addEventListener("click", () => {
    const state = card.dataset.state;
    if (state === "done") {
      invoke("open_downloads_folder");
    } else if (state === "retry") {
      runJob();
    } else {
      invoke("cancel_task", { id: card.dataset.taskId });
    }
  });

  queueList.prepend(card);
  runJob();
}

listen("download-progress", (event) => {
  const { id, status, percent, message } = event.payload;
  const card = document.getElementById(`queue-${id}`);
  if (!card) return;

  const fill = card.querySelector(".progress-fill");
  const sub = card.querySelector(".queue-sub");
  const actionBtn = card.querySelector(".action-square-btn");

  if (status === "done") {
    card.dataset.state = "done";
    card.classList.add("finished");
    fill.style.width = "100%";
    fill.classList.add("done");
    sub.classList.add("done-text");
    sub.textContent = message;
    actionBtn.classList.remove("retry-btn");
    actionBtn.classList.add("done-btn");
    actionBtn.title = "Open download folder";
    actionBtn.innerHTML = ICON_DONE;
  } else if (status === "error" || status === "cancelled") {
    setCardRetryState(card, message);
  } else {
    fill.style.width = `${Math.min(100, Math.max(0, percent))}%`;
    sub.textContent = message;
  }
});

btnStartDownload.addEventListener("click", () => {
  if (!currentVideoInfo) return;

  createDownloadCard(currentVideoInfo, {
    url: currentVideoInfo.url,
    mode: currentMode,
    quality: qualitySelect.value,
    format: formatSelect.value,
  });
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

let stagedConvertFiles = [];

function renderStagedFiles() {
  if (stagedConvertFiles.length === 0) {
    stagedFilesList.style.display = "none";
    stagedFilesList.innerHTML = "";
    convertDropzone.classList.remove("has-files");
    btnStartConvert.disabled = true;
    btnConvertLabel.textContent = "Convert";
    return;
  }

  stagedFilesList.style.display = "flex";
  convertDropzone.classList.add("has-files");
  btnStartConvert.disabled = false;
  btnConvertLabel.textContent =
      stagedConvertFiles.length > 1
          ? `Convert (${stagedConvertFiles.length})`
          : "Convert";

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
          <button class="staged-remove-btn" data-index="${idx}" title="Remove file">${ICON_CANCEL}</button>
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

function ensureConvertEmptyState() {
  if (convertQueueList.children.length === 0) {
    convertQueueList.innerHTML = `<div class="empty-queue-box">No active conversions. Select files above, choose a format, and click Convert.</div>`;
  }
}

function createConvertCard(filePath, targetFormat, quality) {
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
      <div class="progress-track"><div class="progress-fill" style="width: 2%;"></div></div>
      <div class="queue-sub">Starting FFmpeg...</div>
    </div>
    <button class="action-square-btn" title="Cancel">${ICON_CANCEL}</button>
  `;

  const actionBtn = card.querySelector(".action-square-btn");
  const fill = card.querySelector(".progress-fill");
  const sub = card.querySelector(".queue-sub");

  const runJob = () => {
    const taskId = `cv-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    card.id = `conv-${taskId}`;
    card.dataset.taskId = taskId;
    card.dataset.state = "running";
    card.dataset.outputPath = "";
    card.classList.remove("finished");

    fill.classList.remove("done");
    fill.style.background = "";
    fill.style.width = "2%";
    sub.classList.remove("done-text");
    sub.style.color = "";
    sub.textContent = "Starting FFmpeg...";

    actionBtn.classList.remove("done-btn", "retry-btn");
    actionBtn.title = "Cancel";
    actionBtn.innerHTML = ICON_CANCEL;

    invoke("start_conversion", {
      id: taskId,
      inputPath: filePath,
      targetFormat,
      quality,
    }).catch((err) => {
      setCardRetryState(card, String(err));
    });
  };

  actionBtn.addEventListener("click", () => {
    const state = card.dataset.state;
    if (state === "done" && card.dataset.outputPath) {
      invoke("reveal_file", { path: card.dataset.outputPath });
    } else if (state === "retry") {
      runJob();
    } else {
      invoke("cancel_task", { id: card.dataset.taskId });
    }
  });

  convertQueueList.prepend(card);
  runJob();
}

btnStartConvert.addEventListener("click", () => {
  if (stagedConvertFiles.length === 0) return;

  const filesToConvert = [...stagedConvertFiles];
  stagedConvertFiles = [];
  renderStagedFiles();

  const targetFormat = selectedConvertFormat;
  const quality = convertQualitySelect.value;

  filesToConvert.forEach((filePath) => {
    createConvertCard(filePath, targetFormat, quality);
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
    fill.style.width = "100%";
    fill.classList.add("done");
    sub.classList.add("done-text");
    sub.textContent = message;
    actionBtn.classList.remove("retry-btn");
    actionBtn.classList.add("done-btn");
    actionBtn.title = "Show file in folder";
    actionBtn.innerHTML = ICON_DONE;
  } else if (status === "error" || status === "cancelled") {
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