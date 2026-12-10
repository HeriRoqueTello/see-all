pub mod caches;
pub mod recycle_bin;
mod rules;
pub mod system_files;

use crate::index::Index;
use crate::model::{DirStat, FileEntry};
use rules::{is_dev_artifact, is_log, is_old_installer, is_suspicious, is_temp};
use serde::Serialize;
use std::path::Path;

pub use rules::CleanupContext;

const MAX_ITEMS_PER_GROUP: usize = 500;

#[derive(Clone, Copy, PartialEq, Eq, Serialize)]
#[serde(rename_all = "camelCase")]
pub enum CleanupKind {
    Temp,
    Logs,
    DevArtifacts,
    OldInstallers,
    EmptyFiles,
    EmptyFolders,
    /// No suma espacio recuperable: es un aviso de seguridad
    Suspicious,
}

/// Algo que se puede borrar: un archivo o una carpeta completa.
#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct CleanupItem {
    pub path: String,
    pub name: String,
    pub size: u64,
    pub is_dir: bool,
    pub last_used: i64,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct CleanupGroup {
    pub kind: CleanupKind,
    pub count: u64,
    pub bytes: u64,
    /// Los más pesados primero, hasta 500
    pub items: Vec<CleanupItem>,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct CleanupReport {
    pub groups: Vec<CleanupGroup>,
    pub total_bytes: u64,
}

/// Revisa el índice y agrupa lo que probablemente se puede borrar sin problema.
pub fn analyze(index: &Index, context: &CleanupContext) -> CleanupReport {
    let files_matching = |rule: &dyn Fn(&FileEntry) -> bool| -> Vec<CleanupItem> {
        index.files.iter().filter(|file| rule(file)).map(file_item).collect()
    };

    let groups = vec![
        build_group(CleanupKind::Temp, files_matching(&|file| is_temp(file, context))),
        build_group(CleanupKind::Logs, files_matching(&|file| is_log(file, context))),
        build_group(CleanupKind::DevArtifacts, dev_artifacts(&index.dirs, context)),
        build_group(CleanupKind::OldInstallers, files_matching(&|file| is_old_installer(file, context))),
        build_group(CleanupKind::EmptyFiles, files_matching(&|file| file.size == 0 && !file.hidden)),
        build_group(CleanupKind::EmptyFolders, index.empty_dirs.iter().map(|dir| folder_item(dir)).collect()),
        build_group(CleanupKind::Suspicious, files_matching(&|file| is_suspicious(file))),
    ];

    let groups: Vec<CleanupGroup> = groups.into_iter().filter(|group| group.count > 0).collect();
    let total_bytes = groups
        .iter()
        .filter(|group| group.kind != CleanupKind::Suspicious)
        .map(|group| group.bytes)
        .sum();
    CleanupReport { groups, total_bytes }
}

/// Carpetas de compilación o dependencias que se regeneran solas. Si una está dentro de otra, solo cuenta la de afuera.
fn dev_artifacts(dirs: &[DirStat], context: &CleanupContext) -> Vec<CleanupItem> {
    let mut matches: Vec<&DirStat> = dirs.iter().filter(|dir| is_dev_artifact(dir, context)).collect();
    matches.sort_by_key(|dir| dir.path.len());

    let mut kept: Vec<&DirStat> = Vec::new();
    for dir in matches {
        let nested = kept.iter().any(|outer| Path::new(&dir.path).starts_with(&outer.path));
        if !nested {
            kept.push(dir);
        }
    }

    kept.into_iter()
        .map(|dir| CleanupItem {
            path: dir.path.clone(),
            name: dir.name.clone(),
            size: dir.size,
            is_dir: true,
            last_used: dir.newest,
        })
        .collect()
}

fn build_group(kind: CleanupKind, mut items: Vec<CleanupItem>) -> CleanupGroup {
    let count = items.len() as u64;
    let bytes = items.iter().map(|item| item.size).sum();
    items.sort_unstable_by(|a, b| b.size.cmp(&a.size));
    items.truncate(MAX_ITEMS_PER_GROUP);
    CleanupGroup { kind, count, bytes, items }
}

fn file_item(file: &FileEntry) -> CleanupItem {
    CleanupItem {
        path: file.path.clone(),
        name: file.name().to_owned(),
        size: file.size,
        is_dir: false,
        last_used: file.last_used(),
    }
}

fn folder_item(path: &str) -> CleanupItem {
    CleanupItem {
        path: path.to_owned(),
        name: Path::new(path)
            .file_name()
            .map(|n| n.to_string_lossy().into_owned())
            .unwrap_or_default(),
        size: 0,
        is_dir: true,
        last_used: 0,
    }
}
