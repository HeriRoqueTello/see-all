use serde::Serialize;
use std::fs;
use std::path::PathBuf;

#[derive(Clone, Copy, Serialize)]
#[serde(rename_all = "camelCase")]
pub enum SystemFileKind {
    Hibernation,
    Pagefile,
    Swapfile,
}

/// Archivo enorme de Windows que no se borra a mano pero sí se puede reducir.
#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct SystemFile {
    pub kind: SystemFileKind,
    pub path: String,
    pub size: u64,
}

const SYSTEM_FILES: [(&str, SystemFileKind); 3] = [
    ("hiberfil.sys", SystemFileKind::Hibernation),
    ("pagefile.sys", SystemFileKind::Pagefile),
    ("swapfile.sys", SystemFileKind::Swapfile),
];

/// Busca los archivos de hibernación y memoria virtual en la raíz del disco del sistema.
/// Se leen desde el listado de la carpeta porque abrirlos directamente falla (están en uso).
pub fn find_system_files() -> Vec<SystemFile> {
    let drive = std::env::var("SystemDrive").unwrap_or_else(|_| "C:".into());
    let root = PathBuf::from(format!("{drive}\\"));
    let Ok(entries) = fs::read_dir(&root) else { return Vec::new() };

    entries
        .flatten()
        .filter_map(|entry| {
            let name = entry.file_name().to_string_lossy().to_lowercase();
            let (_, kind) = SYSTEM_FILES.iter().find(|(file, _)| *file == name)?;
            let size = entry.metadata().ok()?.len();
            Some(SystemFile { kind: *kind, path: entry.path().to_string_lossy().into_owned(), size })
        })
        .collect()
}
