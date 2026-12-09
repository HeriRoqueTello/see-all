mod aggregate;
mod walker;

use crate::error::{AppError, AppResult};
use crate::index::Index;
use crate::model::now_unix_seconds;
use serde::Serialize;
use std::path::Path;
use std::sync::atomic::{AtomicBool, Ordering};
use std::time::{Duration, Instant};
use walker::WalkContext;

const PROGRESS_INTERVAL: Duration = Duration::from_millis(120);

/// Estado del escaneo que se envía a la interfaz mientras avanza.
#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ScanProgress {
    pub files: u64,
    pub dirs: u64,
    pub bytes: u64,
    pub current: String,
    pub elapsed_ms: u64,
}

/// Escanea `root` en paralelo y devuelve el índice completo.
/// `on_progress` se llama periódicamente desde un hilo aparte.
pub fn scan(
    root: &Path,
    cancel: &AtomicBool,
    on_progress: impl Fn(ScanProgress) + Sync,
) -> AppResult<Index> {
    if !root.is_dir() {
        return Err(AppError::new(format!("La ruta no es una carpeta: {}", root.display())));
    }

    let started = Instant::now();
    let context = WalkContext::new(cancel);
    let finished = AtomicBool::new(false);

    std::thread::scope(|scope| {
        scope.spawn(|| {
            while !finished.load(Ordering::Relaxed) {
                on_progress(context.progress(started.elapsed()));
                std::thread::sleep(PROGRESS_INTERVAL);
            }
        });

        rayon::scope(|s| walker::walk(root.to_path_buf(), &context, s));
        finished.store(true, Ordering::Relaxed);
    });

    if cancel.load(Ordering::Relaxed) {
        return Err(AppError::new("Escaneo cancelado"));
    }

    on_progress(context.progress(started.elapsed()));
    let stats = context.stats();
    let files = context.into_files();
    let dirs = aggregate::top_directories(root, &files);

    Ok(Index {
        root: root.to_string_lossy().into_owned(),
        files,
        dirs,
        dir_count: stats.dirs,
        errors: stats.errors,
        scanned_at: now_unix_seconds(),
        duration_ms: started.elapsed().as_millis() as u64,
    })
}
