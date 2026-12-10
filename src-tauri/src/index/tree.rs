use super::Index;
use crate::model::Category;
use serde::Serialize;
use std::path::Path;

/// Un bloque del mapa: una subcarpeta, un archivo o el resto agrupado.
#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct TreeNode {
    pub path: String,
    pub name: String,
    pub size: u64,
    pub files: u64,
    pub is_dir: bool,
    pub category: Option<Category>,
    /// Agrupa los elementos chicos que no entran en el mapa
    pub is_rest: bool,
}

/// Contenido directo de una carpeta para dibujar el mapa.
#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct TreeLevel {
    pub path: String,
    pub size: u64,
    pub nodes: Vec<TreeNode>,
}

impl Index {
    /// Hijos directos de `path` de mayor a menor. Los que pasan de `limit` se juntan en un solo bloque.
    pub fn children(&self, path: &str, limit: usize) -> TreeLevel {
        let target = Path::new(path);
        let is_child = |candidate: &str| Path::new(candidate).parent() == Some(target);

        let dirs = self.dirs.iter().filter(|dir| is_child(&dir.path)).map(|dir| TreeNode {
            path: dir.path.clone(),
            name: dir.name.clone(),
            size: dir.size,
            files: dir.files,
            is_dir: true,
            category: None,
            is_rest: false,
        });
        let files = self.files.iter().filter(|file| is_child(&file.path)).map(|file| TreeNode {
            path: file.path.clone(),
            name: file.name().to_owned(),
            size: file.size,
            files: 1,
            is_dir: false,
            category: Some(file.category),
            is_rest: false,
        });

        let mut nodes: Vec<TreeNode> = dirs.chain(files).filter(|node| node.size > 0).collect();
        nodes.sort_unstable_by(|a, b| b.size.cmp(&a.size));
        let size = nodes.iter().map(|node| node.size).sum();

        if nodes.len() > limit {
            let rest: Vec<TreeNode> = nodes.split_off(limit);
            nodes.push(TreeNode {
                path: format!("{path}::rest"),
                name: crate::i18n::more_items(rest.len()),
                size: rest.iter().map(|node| node.size).sum(),
                files: rest.iter().map(|node| node.files).sum(),
                is_dir: false,
                category: None,
                is_rest: true,
            });
        }

        TreeLevel { path: path.to_owned(), size, nodes }
    }
}
