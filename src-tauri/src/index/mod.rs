mod query;
pub mod snapshot;
mod summary;
mod tree;

pub use query::{FilePage, FileQuery};
use query::QueryCache;
pub use summary::Summary;
pub use tree::TreeLevel;

use crate::model::{DirStat, FileEntry};
use crate::scanner::rebuild_directory_stats;
use serde::{Deserialize, Serialize};
use std::collections::{HashMap, HashSet};
use std::path::{Path, MAIN_SEPARATOR};

/// Resultado de un escaneo, guardado en memoria para consultarlo rápido.
#[derive(Serialize, Deserialize)]
pub struct Index {
    pub root: String,
    pub files: Vec<FileEntry>,
    /// Todas las carpetas, de más pesada a más liviana
    pub dirs: Vec<DirStat>,
    pub empty_dirs: Vec<String>,
    pub dir_count: u64,
    pub errors: u64,
    pub scanned_at: i64,
    pub duration_ms: u64,
    /// Resultado de la última consulta, para que pedir otra página no vuelva a filtrar y ordenar todo
    #[serde(skip)]
    pub(crate) query_cache: parking_lot::Mutex<QueryCache>,
}

impl Index {
    /// Carpetas más pesadas, hasta `limit`.
    pub fn top_dirs(&self, limit: usize) -> Vec<DirStat> {
        self.dirs.iter().take(limit).cloned().collect()
    }

    /// Quita del índice las rutas borradas. Si una ruta es una carpeta, quita todo lo que tenga dentro.
    pub fn remove_paths(&mut self, paths: &HashSet<String>) {
        if paths.is_empty() {
            return;
        }
        let is_removed = |path: &str| Path::new(path).ancestors().any(|p| paths.contains(&*p.to_string_lossy()));

        self.files.retain(|file| !is_removed(&file.path));
        self.empty_dirs.retain(|dir| !is_removed(dir));
        self.after_change();
    }

    /// Actualiza las rutas de archivos movidos (origen, destino). Acepta archivos y carpetas.
    pub fn apply_moves(&mut self, moves: &[(String, String)]) {
        let exact: HashMap<&str, &str> = moves.iter().map(|(from, to)| (from.as_str(), to.as_str())).collect();
        let folder_moves: Vec<(String, &str)> = moves
            .iter()
            .filter(|(_, to)| Path::new(to).is_dir())
            .map(|(from, to)| (format!("{from}{MAIN_SEPARATOR}"), to.as_str()))
            .collect();

        let mut changed = false;
        for file in &mut self.files {
            if let Some(to) = exact.get(file.path.as_str()) {
                file.relocate((*to).to_owned());
                changed = true;
                continue;
            }
            let moved_parent = folder_moves.iter().find(|(prefix, _)| file.path.starts_with(prefix));
            if let Some((prefix, to)) = moved_parent {
                let relative = &file.path[prefix.len()..];
                file.relocate(format!("{to}{MAIN_SEPARATOR}{relative}"));
                changed = true;
            }
        }

        if changed {
            // Lo que salió de la carpeta escaneada ya no pertenece a este índice
            let root = Path::new(&self.root);
            self.files.retain(|file| Path::new(&file.path).starts_with(root));
            self.after_change();
        }
    }

    /// Reemplaza todo lo que hay dentro de `folder` con un escaneo nuevo de esa carpeta.
    pub fn replace_folder(&mut self, folder: &str, fresh: Index) {
        let base = Path::new(folder);
        let inside = |path: &str| Path::new(path).starts_with(base);

        self.files.retain(|file| !inside(&file.path));
        self.empty_dirs.retain(|dir| !inside(dir));
        self.files.extend(fresh.files);
        self.empty_dirs.extend(fresh.empty_dirs);
        self.errors += fresh.errors;
        self.after_change();
        self.dir_count = self.dirs.len() as u64;
    }

    /// Recalcula las carpetas y descarta la consulta guardada, que ya no vale.
    fn after_change(&mut self) {
        rebuild_directory_stats(self);
        *self.query_cache.get_mut() = QueryCache::default();
    }

    /// Recalcula lo que no se guarda en disco después de cargar un snapshot.
    fn refresh_derived(&mut self) {
        for file in &mut self.files {
            file.refresh_derived();
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::model::{Category, FileEntry};

    fn entry(path: &str) -> FileEntry {
        let name = Path::new(path).file_name().unwrap().to_string_lossy().into_owned();
        FileEntry {
            path: path.into(),
            name_lower: name.to_lowercase(),
            name,
            extension: String::new(),
            size: 10,
            modified: 0,
            accessed: 0,
            created: 0,
            category: Category::Other,
            hidden: false,
            online: false,
        }
    }

    fn index(files: Vec<FileEntry>) -> Index {
        Index {
            root: "C:\\r".into(),
            files,
            dirs: Vec::new(),
            empty_dirs: Vec::new(),
            dir_count: 0,
            errors: 0,
            scanned_at: 0,
            duration_ms: 0,
            query_cache: Default::default(),
        }
    }

    #[test]
    fn follows_moved_files() {
        let mut index = index(vec![entry("C:\\r\\a.txt"), entry("C:\\r\\b.txt")]);
        index.apply_moves(&[("C:\\r\\a.txt".into(), "C:\\r\\Docs\\a (1).txt".into())]);

        assert_eq!(index.files[0].path, "C:\\r\\Docs\\a (1).txt");
        assert_eq!(index.files[0].name, "a (1).txt");
        assert_eq!(index.files[1].path, "C:\\r\\b.txt");
    }

    #[test]
    fn removes_whole_folders() {
        let mut index = index(vec![entry("C:\\r\\x\\a.txt"), entry("C:\\r\\x\\y\\b.txt"), entry("C:\\r\\c.txt")]);
        index.remove_paths(&HashSet::from(["C:\\r\\x".to_owned()]));

        assert_eq!(index.files.len(), 1);
        assert_eq!(index.files[0].path, "C:\\r\\c.txt");
    }

    #[test]
    fn lists_direct_children_for_the_map() {
        let mut index = index(vec![entry("C:\\r\\x\\a.txt"), entry("C:\\r\\x\\y\\b.txt"), entry("C:\\r\\c.txt")]);
        rebuild_directory_stats(&mut index);

        let level = index.children("C:\\r", 10);
        assert_eq!(level.size, 30);
        assert_eq!(level.nodes.len(), 2);
        assert!(level.nodes[0].is_dir && level.nodes[0].size == 20);

        let grouped = index.children("C:\\r", 1);
        assert!(grouped.nodes[1].is_rest);
    }

    #[test]
    fn replaces_only_the_rescanned_folder() {
        let mut current = index(vec![entry("C:\\r\\x\\viejo.txt"), entry("C:\\r\\otro.txt")]);
        let fresh = Index { root: "C:\\r\\x".into(), ..index(vec![entry("C:\\r\\x\\nuevo.txt")]) };
        current.replace_folder("C:\\r\\x", fresh);

        let paths: Vec<&str> = current.files.iter().map(|f| f.path.as_str()).collect();
        assert_eq!(paths.len(), 2);
        assert!(paths.contains(&"C:\\r\\otro.txt") && paths.contains(&"C:\\r\\x\\nuevo.txt"));
    }

    #[test]
    fn query_pages_come_from_cache_until_the_index_changes() {
        let mut index = index(vec![entry("C:\\r\\a.txt"), entry("C:\\r\\b.txt"), entry("C:\\r\\c.txt")]);
        let mut query = FileQuery { limit: 2, ..Default::default() };

        assert_eq!(index.query(&query, 0).items.len(), 2);
        query.offset = 2;
        let second_page = index.query(&query, 0);
        assert_eq!((second_page.total, second_page.items.len()), (3, 1));

        index.remove_paths(&HashSet::from(["C:\\r\\a.txt".to_owned()]));
        assert_eq!(index.query(&query, 0).total, 2);
    }
}
