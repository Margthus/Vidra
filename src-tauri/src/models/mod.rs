pub mod download;
pub mod settings;

use std::collections::{HashMap, HashSet};
use std::path::PathBuf;
use std::sync::atomic::AtomicBool;
use std::sync::{Arc, Mutex};
use tauri::{menu::MenuItem, Wry};

#[cfg(windows)]
pub(crate) const CREATE_NO_WINDOW: u32 = 0x08000000;

pub(crate) struct ProcessState {
    pub(crate) pids: Arc<Mutex<HashMap<String, u32>>>,
}

pub(crate) struct AllowedMediaState {
    pub(crate) paths: Arc<Mutex<HashSet<PathBuf>>>,
}

pub(crate) struct WindowBehaviorState {
    pub(crate) minimize_to_tray: Arc<AtomicBool>,
}

pub(crate) struct TrayMenuState {
    pub(crate) show_item: MenuItem<Wry>,
    pub(crate) quit_item: MenuItem<Wry>,
}

pub use download::*;
pub use settings::*;