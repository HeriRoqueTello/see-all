mod query;
mod summary;

pub use query::{FileQuery, FilePage};
pub use summary::Summary;

use crate::model::{DirStat, FileEntry};
use std::collections::HashSet;

/// Resultado de un escaneo, guardado en memoria para consultarlo rápido.
pub struct Index {
    pub root: String,
    pub files: Vec<FileEntry>,
    pub dirs: Vec<DirStat>,
    pub dir_count: u64,
    pub errors: u64,
    pub scanned_at: i64,
    pub duration_ms: u64,
}

impl Index {
    /// Quita del índice los archivos que ya no existen (por ejemplo, enviados a la Papelera).
    pub fn remove_paths(&mut self, paths: &HashSet<String>) {
        self.files.retain(|file| !paths.contains(&file.path));
    }

    /// Carpetas más pesadas, hasta `limit`.
    pub fn top_dirs(&self, limit: usize) -> Vec<DirStat> {
        self.dirs.iter().take(limit).cloned().collect()
    }
}
