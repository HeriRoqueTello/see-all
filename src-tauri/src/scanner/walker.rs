use super::ScanProgress;
use crate::model::{extension_of, is_hidden, is_online_only, to_unix_seconds, Category, FileEntry};
use parking_lot::Mutex;
use std::fs::{self, DirEntry, Metadata};
use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicBool, AtomicU64, Ordering};
use std::time::Duration;

/// Carpetas del sistema que no tiene sentido recorrer.
const SKIPPED_DIRS: [&str; 4] = [
    "$Recycle.Bin",
    "System Volume Information",
    "$WinREAgent",
    "Config.Msi",
];

/// Resultado final del recorrido.
pub struct WalkOutput {
    pub files: Vec<FileEntry>,
    pub empty_dirs: Vec<String>,
    pub dirs: u64,
    pub errors: u64,
}

/// Estado compartido entre todos los hilos que recorren carpetas.
pub struct WalkContext<'a> {
    files: Mutex<Vec<FileEntry>>,
    empty_dirs: Mutex<Vec<String>>,
    file_count: AtomicU64,
    dir_count: AtomicU64,
    bytes: AtomicU64,
    errors: AtomicU64,
    current: Mutex<String>,
    /// Rutas excluidas por el usuario, en minúsculas
    excluded: Vec<String>,
    cancel: &'a AtomicBool,
}

impl<'a> WalkContext<'a> {
    pub fn new(cancel: &'a AtomicBool, excluded: &[String]) -> Self {
        Self {
            files: Mutex::new(Vec::with_capacity(64 * 1024)),
            empty_dirs: Mutex::new(Vec::new()),
            file_count: AtomicU64::new(0),
            dir_count: AtomicU64::new(0),
            bytes: AtomicU64::new(0),
            errors: AtomicU64::new(0),
            current: Mutex::new(String::new()),
            excluded: excluded.iter().map(|path| normalize(path)).collect(),
            cancel,
        }
    }

    pub fn progress(&self, elapsed: Duration) -> ScanProgress {
        ScanProgress {
            files: self.file_count.load(Ordering::Relaxed),
            dirs: self.dir_count.load(Ordering::Relaxed),
            bytes: self.bytes.load(Ordering::Relaxed),
            current: self.current.lock().clone(),
            elapsed_ms: elapsed.as_millis() as u64,
        }
    }

    pub fn finish(self) -> WalkOutput {
        WalkOutput {
            dirs: self.dir_count.load(Ordering::Relaxed),
            errors: self.errors.load(Ordering::Relaxed),
            files: self.files.into_inner(),
            empty_dirs: self.empty_dirs.into_inner(),
        }
    }

    fn is_cancelled(&self) -> bool {
        self.cancel.load(Ordering::Relaxed)
    }

    fn is_excluded(&self, path: &Path) -> bool {
        !self.excluded.is_empty() && self.excluded.contains(&normalize(&path.to_string_lossy()))
    }

    fn record_files(&self, batch: Vec<FileEntry>) {
        let bytes: u64 = batch.iter().map(|f| f.size).sum();
        self.file_count.fetch_add(batch.len() as u64, Ordering::Relaxed);
        self.bytes.fetch_add(bytes, Ordering::Relaxed);
        self.files.lock().extend(batch);
    }

    fn record_current(&self, dir: &Path) {
        // try_lock evita que los hilos se bloqueen solo por actualizar el texto de progreso
        if let Some(mut current) = self.current.try_lock() {
            *current = dir.to_string_lossy().into_owned();
        }
    }
}

/// Lee una carpeta, guarda sus archivos y lanza una tarea paralela por cada subcarpeta.
pub fn walk<'scope>(dir: PathBuf, context: &'scope WalkContext<'scope>, scope: &rayon::Scope<'scope>) {
    if context.is_cancelled() {
        return;
    }

    let entries = match fs::read_dir(&dir) {
        Ok(entries) => entries,
        Err(_) => {
            context.errors.fetch_add(1, Ordering::Relaxed);
            return;
        }
    };

    context.dir_count.fetch_add(1, Ordering::Relaxed);
    context.record_current(&dir);

    let mut batch = Vec::new();
    let mut entry_count = 0usize;
    for entry in entries.flatten() {
        entry_count += 1;
        let Ok(file_type) = entry.file_type() else { continue };

        // Los enlaces y uniones se saltan para no entrar en ciclos
        if file_type.is_symlink() {
            continue;
        }

        if file_type.is_dir() {
            let path = entry.path();
            if !is_skipped_dir(&entry) && !context.is_excluded(&path) {
                scope.spawn(move |s| walk(path, context, s));
            }
        } else if file_type.is_file() {
            // En Windows metadata() reutiliza los datos del listado, no hace otra llamada al sistema
            match entry.metadata() {
                Ok(metadata) => batch.push(build_entry(&entry, &metadata)),
                Err(_) => {
                    context.errors.fetch_add(1, Ordering::Relaxed);
                }
            }
        }
    }

    if entry_count == 0 {
        context.empty_dirs.lock().push(dir.to_string_lossy().into_owned());
    }
    if !batch.is_empty() {
        context.record_files(batch);
    }
}

/// Ruta en minúsculas y sin barra final, para comparar sin importar cómo se escribió.
fn normalize(path: &str) -> String {
    path.trim_end_matches(['\\', '/']).to_lowercase()
}

fn is_skipped_dir(entry: &DirEntry) -> bool {
    let name = entry.file_name();
    SKIPPED_DIRS.iter().any(|skipped| name.eq_ignore_ascii_case(skipped))
}

fn build_entry(entry: &DirEntry, metadata: &Metadata) -> FileEntry {
    let name = entry.file_name().to_string_lossy().into_owned();
    let extension = extension_of(&name);
    let path = entry.path().to_string_lossy().into_owned();

    FileEntry {
        online: is_online_only(metadata, &path),
        path,
        name_lower: name.to_lowercase(),
        category: Category::from_extension(&extension),
        size: metadata.len(),
        modified: to_unix_seconds(metadata.modified()),
        accessed: to_unix_seconds(metadata.accessed()),
        created: to_unix_seconds(metadata.created()),
        hidden: is_hidden(metadata),
        extension,
        name,
    }
}
