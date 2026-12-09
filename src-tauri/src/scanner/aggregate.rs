use crate::model::{DirStat, FileEntry};
use std::collections::HashMap;
use std::path::Path;

const TOP_DIRS_LIMIT: usize = 300;

/// Suma el tamaño de cada carpeta (incluyendo subcarpetas) y devuelve las más pesadas.
pub fn top_directories(root: &Path, files: &[FileEntry]) -> Vec<DirStat> {
    let root_len = root.as_os_str().len();
    let mut totals: HashMap<&Path, (u64, u64)> = HashMap::new();

    for file in files {
        let mut ancestor = Path::new(&file.path).parent();
        while let Some(dir) = ancestor {
            // Se detiene al llegar a la raíz escaneada
            if dir.as_os_str().len() <= root_len {
                break;
            }
            let total = totals.entry(dir).or_default();
            total.0 += file.size;
            total.1 += 1;
            ancestor = dir.parent();
        }
    }

    let mut dirs: Vec<DirStat> = totals
        .into_iter()
        .map(|(path, (size, files))| DirStat {
            path: path.to_string_lossy().into_owned(),
            name: path
                .file_name()
                .map(|n| n.to_string_lossy().into_owned())
                .unwrap_or_default(),
            size,
            files,
        })
        .collect();

    dirs.sort_unstable_by(|a, b| b.size.cmp(&a.size));
    dirs.truncate(TOP_DIRS_LIMIT);
    dirs
}
