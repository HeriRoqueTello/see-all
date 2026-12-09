use crate::model::{DirStat, FileEntry};
use std::collections::HashMap;
use std::path::Path;

#[derive(Default)]
struct Totals {
    size: u64,
    files: u64,
    newest: i64,
}

/// Suma el tamaño de cada carpeta (incluyendo subcarpetas). Devuelve todas, de más pesada a más liviana.
pub fn directory_stats(root: &Path, files: &[FileEntry]) -> Vec<DirStat> {
    let root_len = root.as_os_str().len();
    let mut totals: HashMap<&Path, Totals> = HashMap::new();

    for file in files {
        let last_used = file.last_used();
        let mut ancestor = Path::new(&file.path).parent();
        while let Some(dir) = ancestor {
            // Se detiene al llegar a la raíz escaneada
            if dir.as_os_str().len() <= root_len {
                break;
            }
            let total = totals.entry(dir).or_default();
            total.size += file.size;
            total.files += 1;
            total.newest = total.newest.max(last_used);
            ancestor = dir.parent();
        }
    }

    let mut dirs: Vec<DirStat> = totals
        .into_iter()
        .map(|(path, totals)| DirStat {
            path: path.to_string_lossy().into_owned(),
            name: path
                .file_name()
                .map(|n| n.to_string_lossy().into_owned())
                .unwrap_or_default(),
            size: totals.size,
            files: totals.files,
            newest: totals.newest,
        })
        .collect();

    dirs.sort_unstable_by(|a, b| b.size.cmp(&a.size));
    dirs
}
