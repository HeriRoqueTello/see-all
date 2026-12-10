use super::Index;
use crate::error::AppResult;
use serde::{Deserialize, Serialize};
use std::fs::{self, File};
use std::io::{BufReader, BufWriter};
use std::path::Path;

/// Sube cuando cambia la estructura del índice, así se descartan snapshots viejos.
const SNAPSHOT_VERSION: u32 = 1;

#[derive(Serialize)]
struct SnapshotRef<'a> {
    version: u32,
    index: &'a Index,
}

#[derive(Deserialize)]
struct SnapshotOwned {
    version: u32,
    index: Index,
}

/// Guarda el índice en disco en formato MessagePack. Escribe primero a un archivo temporal
/// para no dejar un snapshot roto si la app se cierra a mitad.
pub fn save(index: &Index, file: &Path) -> AppResult<()> {
    if let Some(parent) = file.parent() {
        fs::create_dir_all(parent)?;
    }
    let temp = file.with_extension("tmp");
    let mut writer = BufWriter::new(File::create(&temp)?);
    rmp_serde::encode::write(&mut writer, &SnapshotRef { version: SNAPSHOT_VERSION, index })?;
    drop(writer);
    fs::rename(temp, file)?;
    Ok(())
}

/// Carga el último índice guardado, o None si no hay uno válido.
pub fn load(file: &Path) -> Option<Index> {
    let reader = BufReader::new(File::open(file).ok()?);
    let snapshot: SnapshotOwned = rmp_serde::from_read(reader).ok()?;
    if snapshot.version != SNAPSHOT_VERSION {
        return None;
    }
    let mut index = snapshot.index;
    index.refresh_derived();
    Some(index)
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::model::{Category, FileEntry};

    #[test]
    fn saves_and_loads_index() {
        let file = std::env::temp_dir().join(format!("see-all-snapshot-{}.bin", std::process::id()));
        let index = Index {
            root: "C:\\raiz".into(),
            files: vec![FileEntry {
                path: "C:\\raiz\\Foto.JPG".into(),
                name: "Foto.JPG".into(),
                extension: "jpg".into(),
                size: 42,
                modified: 1,
                accessed: 2,
                created: 0,
                category: Category::Image,
                hidden: false,
                online: false,
                name_lower: String::new(),
            }],
            dirs: Vec::new(),
            empty_dirs: Vec::new(),
            dir_count: 1,
            errors: 0,
            scanned_at: 3,
            duration_ms: 4,
            query_cache: Default::default(),
        };

        save(&index, &file).unwrap();
        let loaded = load(&file).unwrap();
        assert_eq!(loaded.files[0].size, 42);
        assert_eq!(loaded.files[0].name_lower, "foto.jpg");
        std::fs::remove_file(file).unwrap();
    }

    /// Un archivo tal como lo guardaba la versión 0.3.0, sin el campo `online`.
    #[derive(Serialize)]
    struct LegacyEntry {
        path: String,
        name: String,
        extension: String,
        size: u64,
        modified: i64,
        accessed: i64,
        created: i64,
        category: Category,
        hidden: bool,
    }

    #[test]
    fn reads_entries_saved_without_online_flag() {
        let legacy = LegacyEntry {
            path: "C:\\a.txt".into(),
            name: "a.txt".into(),
            extension: "txt".into(),
            size: 7,
            modified: 1,
            accessed: 1,
            created: 1,
            category: Category::Document,
            hidden: false,
        };
        let bytes = rmp_serde::to_vec(&vec![legacy]).unwrap();
        let entries: Vec<FileEntry> = rmp_serde::from_slice(&bytes).unwrap();
        assert_eq!(entries[0].size, 7);
        assert!(!entries[0].online);
    }
}
