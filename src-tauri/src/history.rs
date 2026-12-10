use crate::error::AppResult;
use crate::index::Index;
use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use std::fs;
use std::path::{Path, PathBuf};

/// Escaneos que se guardan por carpeta raíz.
const MAX_SNAPSHOTS_PER_ROOT: usize = 60;
/// Carpetas que se recuerdan de cada escaneo para comparar.
const DIRS_PER_SNAPSHOT: usize = 300;
/// Cambios que se devuelven en cada dirección.
const CHANGES_LIMIT: usize = 12;

/// Foto liviana de un escaneo: totales y carpetas más pesadas.
#[derive(Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ScanSnapshot {
    pub root: String,
    pub scanned_at: i64,
    pub total_bytes: u64,
    pub total_files: u64,
    pub dirs: Vec<(String, u64)>,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct HistoryPoint {
    pub scanned_at: i64,
    pub total_bytes: u64,
    pub total_files: u64,
}

#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct DirChange {
    pub path: String,
    pub before: u64,
    pub after: u64,
    pub delta: i64,
}

/// Diferencia entre los dos últimos escaneos de una misma carpeta.
#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ScanComparison {
    pub previous_at: i64,
    pub current_at: i64,
    pub delta_bytes: i64,
    pub delta_files: i64,
    pub grown: Vec<DirChange>,
    pub shrunk: Vec<DirChange>,
}

/// Historial de escaneos guardado en scan-history.json.
pub struct ScanHistory {
    file: PathBuf,
    snapshots: Vec<ScanSnapshot>,
}

impl ScanHistory {
    pub fn load(file: PathBuf) -> Self {
        let snapshots = fs::read_to_string(&file)
            .ok()
            .and_then(|content| serde_json::from_str(&content).ok())
            .unwrap_or_default();
        Self { file, snapshots }
    }

    /// Agrega la foto de un escaneo y descarta las más viejas de esa carpeta.
    pub fn record(&mut self, index: &Index) -> AppResult<()> {
        self.snapshots.push(ScanSnapshot {
            root: index.root.clone(),
            scanned_at: index.scanned_at,
            total_bytes: index.files.iter().map(|file| file.size).sum(),
            total_files: index.files.len() as u64,
            dirs: index.dirs.iter().take(DIRS_PER_SNAPSHOT).map(|dir| (dir.path.clone(), dir.size)).collect(),
        });

        let same_root = self.snapshots.iter().filter(|s| s.root == index.root).count();
        if same_root > MAX_SNAPSHOTS_PER_ROOT {
            let oldest = self.snapshots.iter().position(|s| s.root == index.root);
            if let Some(position) = oldest {
                self.snapshots.remove(position);
            }
        }
        self.save()
    }

    /// Totales de cada escaneo de `root`, del más viejo al más nuevo.
    pub fn points(&self, root: &str) -> Vec<HistoryPoint> {
        self.for_root(root)
            .map(|snapshot| HistoryPoint {
                scanned_at: snapshot.scanned_at,
                total_bytes: snapshot.total_bytes,
                total_files: snapshot.total_files,
            })
            .collect()
    }

    /// Compara los dos últimos escaneos de `root`, si hay al menos dos.
    pub fn compare_latest(&self, root: &str) -> Option<ScanComparison> {
        let snapshots: Vec<&ScanSnapshot> = self.for_root(root).collect();
        let [.., previous, current] = snapshots.as_slice() else { return None };
        Some(compare(previous, current))
    }

    fn for_root<'a>(&'a self, root: &'a str) -> impl Iterator<Item = &'a ScanSnapshot> {
        self.snapshots.iter().filter(move |snapshot| snapshot.root == root)
    }

    fn save(&self) -> AppResult<()> {
        if let Some(parent) = self.file.parent() {
            fs::create_dir_all(parent)?;
        }
        fs::write(&self.file, serde_json::to_string(&self.snapshots)?)?;
        Ok(())
    }
}

/// Cambios por carpeta entre dos escaneos, priorizando la carpeta más específica
/// (así "Usuarios" no tapa a "Usuarios\\Ana\\Videos").
fn compare(previous: &ScanSnapshot, current: &ScanSnapshot) -> ScanComparison {
    let before: HashMap<&str, u64> = previous.dirs.iter().map(|(path, size)| (path.as_str(), *size)).collect();
    let after: HashMap<&str, u64> = current.dirs.iter().map(|(path, size)| (path.as_str(), *size)).collect();

    let mut changes: Vec<DirChange> = before
        .keys()
        .chain(after.keys())
        .collect::<std::collections::HashSet<_>>()
        .into_iter()
        .map(|path| {
            let old = before.get(path).copied().unwrap_or(0);
            let new = after.get(path).copied().unwrap_or(0);
            DirChange { path: (*path).to_owned(), before: old, after: new, delta: new as i64 - old as i64 }
        })
        .filter(|change| change.delta != 0)
        .collect();
    changes.sort_unstable_by_key(|change| std::cmp::Reverse(change.delta.unsigned_abs()));

    // Una carpeta se omite si una subcarpeta explica al menos el 90% de su cambio
    let most_specific = |growing: bool| -> Vec<DirChange> {
        let same_direction: Vec<&DirChange> = changes.iter().filter(|change| (change.delta > 0) == growing).collect();
        same_direction
            .iter()
            .filter(|change| {
                !same_direction.iter().any(|other| {
                    other.path != change.path
                        && Path::new(&other.path).starts_with(&change.path)
                        && other.delta.unsigned_abs() * 10 >= change.delta.unsigned_abs() * 9
                })
            })
            .take(CHANGES_LIMIT)
            .map(|change| (*change).clone())
            .collect()
    };

    ScanComparison {
        previous_at: previous.scanned_at,
        current_at: current.scanned_at,
        delta_bytes: current.total_bytes as i64 - previous.total_bytes as i64,
        delta_files: current.total_files as i64 - previous.total_files as i64,
        grown: most_specific(true),
        shrunk: most_specific(false),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn snapshot(at: i64, dirs: &[(&str, u64)]) -> ScanSnapshot {
        ScanSnapshot {
            root: "C:\\r".into(),
            scanned_at: at,
            total_bytes: dirs.iter().map(|(_, size)| size).sum(),
            total_files: 1,
            dirs: dirs.iter().map(|(path, size)| ((*path).to_owned(), *size)).collect(),
        }
    }

    #[test]
    fn compares_two_scans() {
        let previous = snapshot(1, &[("C:\\r\\a", 100), ("C:\\r\\a\\videos", 60), ("C:\\r\\b", 50)]);
        let current = snapshot(2, &[("C:\\r\\a", 300), ("C:\\r\\a\\videos", 260), ("C:\\r\\b", 20)]);
        let result = compare(&previous, &current);

        assert_eq!(result.grown.len(), 1);
        assert_eq!(result.grown[0].path, "C:\\r\\a\\videos");
        assert_eq!(result.grown[0].delta, 200);
        assert_eq!(result.shrunk[0].path, "C:\\r\\b");
        assert_eq!(result.shrunk[0].delta, -30);
    }
}
