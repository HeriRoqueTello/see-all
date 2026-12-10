mod aggregate;
mod walker;

use crate::error::{AppError, AppResult};
use crate::i18n::{self, Msg};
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
/// Las carpetas de `excluded` no se recorren.
/// `on_progress` se llama periódicamente desde un hilo aparte.
pub fn scan(
    root: &Path,
    excluded: &[String],
    cancel: &AtomicBool,
    on_progress: impl Fn(ScanProgress) + Sync,
) -> AppResult<Index> {
    if !root.is_dir() {
        return Err(AppError::new(i18n::not_a_folder(&root.display().to_string())));
    }

    let started = Instant::now();
    let context = WalkContext::new(cancel, excluded);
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
        return Err(AppError::new(i18n::t(Msg::ScanCancelled)));
    }

    on_progress(context.progress(started.elapsed()));
    let output = context.finish();
    let dirs = aggregate::directory_stats(root, &output.files);

    Ok(Index {
        root: root.to_string_lossy().into_owned(),
        files: output.files,
        dirs,
        empty_dirs: output.empty_dirs,
        dir_count: output.dirs,
        errors: output.errors,
        scanned_at: now_unix_seconds(),
        duration_ms: started.elapsed().as_millis() as u64,
        query_cache: Default::default(),
    })
}

/// Recalcula los tamaños de carpetas después de mover o borrar archivos.
pub fn rebuild_directory_stats(index: &mut Index) {
    index.dirs = aggregate::directory_stats(Path::new(&index.root), &index.files);
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::fs;

    #[test]
    fn scans_nested_folders_and_sums_sizes() {
        let root = std::env::temp_dir().join(format!("see-all-scan-{}", std::process::id()));
        let _ = fs::remove_dir_all(&root);
        fs::create_dir_all(root.join("a").join("b")).unwrap();
        fs::write(root.join("uno.txt"), vec![0u8; 100]).unwrap();
        fs::write(root.join("a").join("dos.png"), vec![0u8; 200]).unwrap();
        fs::write(root.join("a").join("b").join("tres.mp4"), vec![0u8; 300]).unwrap();

        let cancel = AtomicBool::new(false);
        let index = scan(&root, &[], &cancel, |_| {}).unwrap();

        assert_eq!(index.files.len(), 3);
        assert_eq!(index.files.iter().map(|f| f.size).sum::<u64>(), 600);
        // La carpeta "a" incluye lo que hay en "a/b"
        let folder_a = index.dirs.iter().find(|d| d.name == "a").unwrap();
        assert_eq!(folder_a.size, 500);
        assert_eq!(folder_a.files, 2);

        // Una carpeta excluida no se recorre
        let index = scan(&root, &[root.join("a").to_string_lossy().into_owned()], &cancel, |_| {}).unwrap();
        assert_eq!(index.files.len(), 1);

        fs::remove_dir_all(root).unwrap();
    }
}

#[cfg(test)]
mod benchmarks {
    use super::*;

    /// Mide el escaneo de la carpeta del usuario. Correr con:
    /// cargo test --release --lib -- --ignored --nocapture scan_user_profile
    #[test]
    #[ignore]
    fn scan_user_profile() {
        let Ok(profile) = std::env::var("USERPROFILE") else { return };
        let started = Instant::now();
        let index = scan(Path::new(&profile), &[], &AtomicBool::new(false), |_| {}).unwrap();
        let scan_time = started.elapsed();

        let started = Instant::now();
        let summary = index.summary(now_unix_seconds());
        let summary_time = started.elapsed();

        println!(
            "archivos: {} | carpetas: {} | GB: {:.1} | escaneo: {:?} | resumen: {:?}",
            index.files.len(),
            index.dir_count,
            summary.total_bytes as f64 / 1024f64.powi(3),
            scan_time,
            summary_time
        );
    }
}
