use crate::desktop::{is_main_window_visible, notify};
use crate::organizer::{OrganizeOptions, OrganizeRequest, Selection};
use crate::state::AppState;
use crate::workflows;
use notify::{recommended_watcher, Event, EventKind, RecommendedWatcher, RecursiveMode, Watcher};
use parking_lot::Mutex;
use serde::Serialize;
use std::collections::HashMap;
use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::Arc;
use std::time::{Duration, Instant};
use tauri::{AppHandle, Emitter, Manager};

pub const EVENT_AUTO_ORGANIZED: &str = "organizer://auto";

/// Cada cuánto se revisan los archivos pendientes.
const CHECK_INTERVAL: Duration = Duration::from_secs(1);
/// Tiempo sin cambios para dar por terminada una descarga.
const SETTLE_TIME: Duration = Duration::from_secs(3);

#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct AutoOrganized {
    pub name: String,
    /// Carpeta destino relativa, por ejemplo "Imágenes/2026/12"
    pub destination: String,
}

/// Un archivo nuevo esperando a que termine de escribirse.
struct Pending {
    size: u64,
    changed_at: Instant,
}

/// Vigila una carpeta y ordena cada archivo nuevo. Se detiene al soltarlo.
pub struct DownloadsWatcher {
    _watcher: RecommendedWatcher,
    stop: Arc<AtomicBool>,
}

impl Drop for DownloadsWatcher {
    fn drop(&mut self) {
        self.stop.store(true, Ordering::Relaxed);
    }
}

/// Enciende o apaga el vigilante según los ajustes actuales.
pub fn sync_downloads_watcher(app: &AppHandle) {
    let state = app.state::<AppState>();
    let enabled = state.settings.read().auto_organize_downloads;
    let mut slot = state.downloads_watcher.lock();

    if !enabled {
        *slot = None;
        return;
    }
    if slot.is_some() {
        return;
    }
    let Ok(folder) = app.path().download_dir() else { return };
    match start(app.clone(), folder) {
        Ok(watcher) => *slot = Some(watcher),
        Err(error) => tracing::warn!("no se pudo vigilar Descargas: {error}"),
    }
}

fn start(app: AppHandle, folder: PathBuf) -> notify::Result<DownloadsWatcher> {
    let pending: Arc<Mutex<HashMap<PathBuf, Pending>>> = Arc::default();
    let stop = Arc::new(AtomicBool::new(false));

    let watched_folder = folder.clone();
    let queue = pending.clone();
    let mut watcher = recommended_watcher(move |result: notify::Result<Event>| {
        let Ok(event) = result else { return };
        if matches!(event.kind, EventKind::Create(_) | EventKind::Modify(_)) {
            enqueue(&queue, &watched_folder, event.paths);
        }
    })?;
    watcher.watch(&folder, RecursiveMode::NonRecursive)?;

    let worker_stop = stop.clone();
    std::thread::spawn(move || {
        while !worker_stop.load(Ordering::Relaxed) {
            std::thread::sleep(CHECK_INTERVAL);
            for path in take_settled(&pending) {
                organize_file(&app, &folder, &path);
            }
        }
    });

    Ok(DownloadsWatcher { _watcher: watcher, stop })
}

/// Anota archivos nuevos o modificados que están directamente en la carpeta vigilada.
fn enqueue(queue: &Mutex<HashMap<PathBuf, Pending>>, folder: &Path, paths: Vec<PathBuf>) {
    let mut queue = queue.lock();
    for path in paths {
        if path.parent() == Some(folder) {
            queue.insert(path, Pending { size: u64::MAX, changed_at: Instant::now() });
        }
    }
}

/// Devuelve los archivos que no cambiaron de tamaño durante `SETTLE_TIME` y los quita de la cola.
fn take_settled(queue: &Mutex<HashMap<PathBuf, Pending>>) -> Vec<PathBuf> {
    let mut queue = queue.lock();
    let mut settled = Vec::new();

    queue.retain(|path, pending| {
        let Ok(metadata) = std::fs::metadata(path) else { return false };
        if !metadata.is_file() {
            return false;
        }
        if metadata.len() != pending.size {
            pending.size = metadata.len();
            pending.changed_at = Instant::now();
            return true;
        }
        if pending.changed_at.elapsed() >= SETTLE_TIME {
            settled.push(path.clone());
            return false;
        }
        true
    });
    settled
}

/// Ordena un solo archivo con las preferencias del usuario y avisa a la interfaz.
fn organize_file(app: &AppHandle, folder: &Path, path: &Path) {
    let by_date = app.state::<AppState>().settings.read().organize_by_date;
    let request = OrganizeRequest {
        folder: folder.to_string_lossy().into_owned(),
        options: OrganizeOptions { by_date, include_folders: false, recursive: false },
        selection: Some(vec![Selection { from: path.to_string_lossy().into_owned(), category: None }]),
    };

    let Ok(result) = workflows::organize(app, &request) else { return };
    for (_, to) in &result.moves {
        let to = Path::new(to);
        let destination = to
            .parent()
            .and_then(|parent| parent.strip_prefix(folder).ok())
            .map(|relative| relative.to_string_lossy().replace('\\', "/"))
            .unwrap_or_default();
        let name = to.file_name().map(|n| n.to_string_lossy().into_owned()).unwrap_or_default();
        // Si la app está en la bandeja el aviso llega como notificación de Windows
        if !is_main_window_visible(app) {
            let (title, body) = crate::i18n::auto_organized(&name, &destination);
            notify(app, &title, &body);
        }
        let _ = app.emit(EVENT_AUTO_ORGANIZED, AutoOrganized { name, destination });
    }
}
