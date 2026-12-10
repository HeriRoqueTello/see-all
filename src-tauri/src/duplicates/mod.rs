mod hashing;

use crate::error::{AppError, AppResult};
use crate::i18n::{t, Msg};
use crate::model::FileEntry;
use hashing::{full_hash, partial_hash, physical_identity, PARTIAL_CHUNK};
use rayon::prelude::*;
use serde::Serialize;
use std::collections::{HashMap, HashSet};
use std::path::Path;
use std::sync::atomic::{AtomicBool, AtomicU64, Ordering};
use std::time::{Duration, Instant};

const PROGRESS_INTERVAL: Duration = Duration::from_millis(150);
const MAX_GROUPS: usize = 1_000;

#[derive(Clone, Copy, Serialize)]
#[serde(rename_all = "lowercase")]
pub enum Stage {
    Partial,
    Full,
}

#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct DuplicateProgress {
    pub stage: Stage,
    pub done: u64,
    pub total: u64,
}

/// Archivos con exactamente el mismo contenido.
#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct DuplicateGroup {
    /// Identificador estable del grupo para la interfaz
    pub id: String,
    pub size: u64,
    /// Espacio que se liberaría dejando una sola copia
    pub wasted: u64,
    pub files: Vec<FileEntry>,
}

#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct DuplicateReport {
    pub groups: Vec<DuplicateGroup>,
    pub total_wasted: u64,
    pub duplicate_files: u64,
    pub duration_ms: u64,
}

/// Busca duplicados en tres etapas: mismo tamaño, mismo inicio y final, mismo contenido completo.
pub fn find_duplicates(
    files: Vec<FileEntry>,
    cancel: &AtomicBool,
    on_progress: impl Fn(DuplicateProgress) + Sync,
) -> AppResult<DuplicateReport> {
    let started = Instant::now();

    let same_size = group_by_size(files);
    let candidates: Vec<FileEntry> = same_size.into_iter().flatten().collect();

    let counter = AtomicU64::new(0);
    let total = candidates.len() as u64;
    let same_start = with_progress(&counter, Stage::Partial, total, &on_progress, || {
        hash_groups(candidates, cancel, |file| {
            counter.fetch_add(1, Ordering::Relaxed);
            partial_hash(Path::new(&file.path), file.size).ok()
        })
    });
    check_cancelled(cancel)?;
    let same_start = without_hardlinks(same_start);

    // Los archivos chicos ya se leyeron completos en el hash parcial
    let (small, large): (Vec<_>, Vec<_>) = same_start
        .into_iter()
        .partition(|group| group[0].size <= PARTIAL_CHUNK * 2);
    let to_hash: Vec<FileEntry> = large.into_iter().flatten().collect();

    counter.store(0, Ordering::Relaxed);
    let total_bytes = to_hash.iter().map(|file| file.size).sum();
    let same_content = with_progress(&counter, Stage::Full, total_bytes, &on_progress, || {
        hash_groups(to_hash, cancel, |file| full_hash(Path::new(&file.path), &counter, cancel).ok())
    });
    check_cancelled(cancel)?;

    Ok(build_report(small.into_iter().chain(same_content).collect(), started))
}

/// Agrupa por tamaño y devuelve solo los grupos con dos o más archivos.
fn group_by_size(files: Vec<FileEntry>) -> Vec<Vec<FileEntry>> {
    let mut groups: HashMap<u64, Vec<FileEntry>> = HashMap::new();
    for file in files {
        groups.entry(file.size).or_default().push(file);
    }
    groups.into_values().filter(|group| group.len() > 1).collect()
}

/// Calcula un hash por archivo en paralelo y agrupa por (tamaño, hash).
fn hash_groups(
    files: Vec<FileEntry>,
    cancel: &AtomicBool,
    hash: impl Fn(&FileEntry) -> Option<String> + Sync,
) -> Vec<Vec<FileEntry>> {
    let hashed: Vec<(String, FileEntry)> = files
        .into_par_iter()
        .filter_map(|file| {
            if cancel.load(Ordering::Relaxed) {
                return None;
            }
            hash(&file).map(|h| (format!("{}:{h}", file.size), file))
        })
        .collect();

    let mut groups: HashMap<String, Vec<FileEntry>> = HashMap::new();
    for (key, file) in hashed {
        groups.entry(key).or_default().push(file);
    }
    groups.into_values().filter(|group| group.len() > 1).collect()
}

/// Deja una sola ruta por archivo físico. Herramientas como pnpm o Windows (WinSxS) enlazan el mismo
/// archivo desde muchas carpetas: no son copias y borrarlas no libera espacio.
fn without_hardlinks(groups: Vec<Vec<FileEntry>>) -> Vec<Vec<FileEntry>> {
    groups
        .into_par_iter()
        .map(|group| {
            let mut seen = HashSet::new();
            group
                .into_iter()
                .filter(|file| physical_identity(Path::new(&file.path)).map_or(true, |id| seen.insert(id)))
                .collect::<Vec<_>>()
        })
        .filter(|group| group.len() > 1)
        .collect()
}

/// Ejecuta `work` mientras un hilo aparte reporta el avance de `counter`.
fn with_progress<T>(
    counter: &AtomicU64,
    stage: Stage,
    total: u64,
    on_progress: &(impl Fn(DuplicateProgress) + Sync),
    work: impl FnOnce() -> T,
) -> T {
    let finished = AtomicBool::new(false);
    std::thread::scope(|scope| {
        scope.spawn(|| {
            while !finished.load(Ordering::Relaxed) {
                on_progress(DuplicateProgress { stage, done: counter.load(Ordering::Relaxed), total });
                std::thread::sleep(PROGRESS_INTERVAL);
            }
        });
        let result = work();
        finished.store(true, Ordering::Relaxed);
        result
    })
}

fn build_report(groups: Vec<Vec<FileEntry>>, started: Instant) -> DuplicateReport {
    let mut groups: Vec<DuplicateGroup> = groups
        .into_iter()
        .map(|mut files| {
            // El más antiguo primero: suele ser el original
            files.sort_by_key(|file| file.created.min(file.modified));
            let size = files[0].size;
            DuplicateGroup {
                id: files[0].path.clone(),
                wasted: size * (files.len() as u64 - 1),
                size,
                files,
            }
        })
        .collect();

    groups.sort_unstable_by(|a, b| b.wasted.cmp(&a.wasted));
    let total_wasted = groups.iter().map(|group| group.wasted).sum();
    let duplicate_files = groups.iter().map(|group| group.files.len() as u64 - 1).sum();
    groups.truncate(MAX_GROUPS);

    DuplicateReport {
        groups,
        total_wasted,
        duplicate_files,
        duration_ms: started.elapsed().as_millis() as u64,
    }
}

fn check_cancelled(cancel: &AtomicBool) -> AppResult<()> {
    if cancel.load(Ordering::Relaxed) {
        Err(AppError::new(t(Msg::SearchCancelled)))
    } else {
        Ok(())
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::model::Category;
    use std::fs;

    fn entry(path: &Path, size: u64, created: i64) -> FileEntry {
        let name = path.file_name().unwrap().to_string_lossy().into_owned();
        FileEntry {
            path: path.to_string_lossy().into_owned(),
            name_lower: name.to_lowercase(),
            name,
            extension: String::new(),
            size,
            modified: created,
            accessed: created,
            created,
            category: Category::Other,
            hidden: false,
            online: false,
        }
    }

    #[test]
    fn finds_files_with_same_content() {
        let dir = std::env::temp_dir().join(format!("see-all-dupes-{}", std::process::id()));
        let _ = fs::remove_dir_all(&dir);
        fs::create_dir_all(&dir).unwrap();

        // Dos copias grandes iguales, una del mismo tamaño pero distinta al final, y dos chicas iguales
        let big = vec![7u8; 100_000];
        let mut different_end = big.clone();
        *different_end.last_mut().unwrap() = 8;
        let files = [
            ("a.bin", big.clone(), 3),
            ("b.bin", big, 1),
            ("c.bin", different_end, 2),
            ("x.txt", b"hola".to_vec(), 5),
            ("y.txt", b"hola".to_vec(), 4),
        ];
        let entries: Vec<FileEntry> = files
            .iter()
            .map(|(name, content, created)| {
                let path = dir.join(name);
                fs::write(&path, content).unwrap();
                entry(&path, content.len() as u64, *created)
            })
            .collect();

        let report = find_duplicates(entries, &AtomicBool::new(false), |_| {}).unwrap();

        assert_eq!(report.groups.len(), 2);
        assert_eq!(report.duplicate_files, 2);
        let big_group = &report.groups[0];
        assert_eq!(big_group.files.len(), 2);
        assert_eq!(big_group.wasted, 100_000);
        // El más antiguo va primero
        assert!(big_group.files[0].path.ends_with("b.bin"));

        fs::remove_dir_all(dir).unwrap();
    }

    #[test]
    fn hardlinks_are_not_duplicates() {
        let dir = std::env::temp_dir().join(format!("see-all-hardlinks-{}", std::process::id()));
        let _ = fs::remove_dir_all(&dir);
        fs::create_dir_all(&dir).unwrap();

        let original = dir.join("original.bin");
        let link = dir.join("enlace.bin");
        fs::write(&original, vec![3u8; 50_000]).unwrap();
        fs::hard_link(&original, &link).unwrap();
        let entries = vec![entry(&original, 50_000, 1), entry(&link, 50_000, 2)];

        let report = find_duplicates(entries, &AtomicBool::new(false), |_| {}).unwrap();
        assert!(report.groups.is_empty());

        fs::remove_dir_all(dir).unwrap();
    }
}
