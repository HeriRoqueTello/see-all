use crate::thumbnails::ThumbnailCache;
use crate::desktop::launch::LaunchRequest;
use crate::history::ScanHistory;
use crate::index::{snapshot, Index};
use crate::jobs::JobFlags;
use crate::organizer::Journal;
use crate::settings::Settings;
use crate::watcher::DownloadsWatcher;
use parking_lot::{Mutex, RwLock};
use std::path::{Path, PathBuf};
use std::sync::atomic::AtomicBool;
use std::sync::Arc;
use tauri::{AppHandle, Manager};

const JOURNAL_FILE: &str = "organize-journal.json";
const SETTINGS_FILE: &str = "settings.json";
const SNAPSHOT_FILE: &str = "index.msgpack";
const HISTORY_FILE: &str = "scan-history.json";
const THUMBNAILS_FILE: &str = "thumbnails.db";

/// Archivos que la app guarda en su carpeta de datos.
pub struct AppPaths {
    pub journal: PathBuf,
    pub settings: PathBuf,
    pub snapshot: PathBuf,
    pub history: PathBuf,
    pub thumbnails: PathBuf,
}

impl AppPaths {
    pub fn new(data_dir: &Path) -> Self {
        Self {
            journal: data_dir.join(JOURNAL_FILE),
            settings: data_dir.join(SETTINGS_FILE),
            snapshot: data_dir.join(SNAPSHOT_FILE),
            history: data_dir.join(HISTORY_FILE),
            thumbnails: data_dir.join(THUMBNAILS_FILE),
        }
    }
}

/// Estado global de la app, compartido por todos los comandos.
pub struct AppState {
    pub paths: AppPaths,
    pub index: RwLock<Option<Index>>,
    pub settings: RwLock<Settings>,
    pub journal: Mutex<Journal>,
    pub scanning: Arc<AtomicBool>,
    pub cancel_scan: Arc<AtomicBool>,
    pub history: Mutex<ScanHistory>,
    /// Caché de miniaturas; None si no se pudo abrir (la app sigue funcionando sin miniaturas)
    pub thumbnails: Option<ThumbnailCache>,
    pub duplicates_job: JobFlags,
    pub similar_job: JobFlags,
    pub downloads_watcher: Mutex<Option<DownloadsWatcher>>,
    /// Pedido recibido por argumentos antes de que la interfaz estuviera lista
    pub pending_launch: Mutex<Option<LaunchRequest>>,
}

impl AppState {
    pub fn new(data_dir: &Path) -> Self {
        let paths = AppPaths::new(data_dir);
        let settings = Settings::load(&paths.settings);
        crate::i18n::set_language(&settings.language);
        Self {
            index: RwLock::new(None),
            settings: RwLock::new(settings),
            journal: Mutex::new(Journal::load(paths.journal.clone())),
            scanning: Arc::new(AtomicBool::new(false)),
            cancel_scan: Arc::new(AtomicBool::new(false)),
            history: Mutex::new(ScanHistory::load(paths.history.clone())),
            thumbnails: ThumbnailCache::open(&paths.thumbnails)
                .inspect_err(|error| tracing::warn!("no se pudo abrir la caché de miniaturas: {error}"))
                .ok(),
            duplicates_job: JobFlags::default(),
            similar_job: JobFlags::default(),
            downloads_watcher: Mutex::new(None),
            pending_launch: Mutex::new(None),
            paths,
        }
    }
}

/// Guarda el índice actual en disco desde un hilo aparte, para no frenar la interfaz.
pub fn save_index_in_background(app: &AppHandle) {
    let app = app.clone();
    std::thread::spawn(move || {
        let state = app.state::<AppState>();
        let guard = state.index.read();
        if let Some(index) = guard.as_ref() {
            if let Err(error) = snapshot::save(index, &state.paths.snapshot) {
                tracing::warn!("no se pudo guardar el índice: {error:?}");
            }
        }
    });
}
