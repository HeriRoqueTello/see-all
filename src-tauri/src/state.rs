use crate::index::Index;
use crate::organizer::Journal;
use parking_lot::{Mutex, RwLock};
use std::path::PathBuf;
use std::sync::atomic::AtomicBool;
use std::sync::Arc;

/// Estado global de la app, compartido por todos los comandos.
pub struct AppState {
    pub index: RwLock<Option<Index>>,
    pub scanning: Arc<AtomicBool>,
    pub cancel_scan: Arc<AtomicBool>,
    pub journal: Mutex<Journal>,
}

impl AppState {
    pub fn new(journal_file: PathBuf) -> Self {
        Self {
            index: RwLock::new(None),
            scanning: Arc::new(AtomicBool::new(false)),
            cancel_scan: Arc::new(AtomicBool::new(false)),
            journal: Mutex::new(Journal::load(journal_file)),
        }
    }
}
