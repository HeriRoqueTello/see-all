use serde::Serialize;
use std::path::PathBuf;
use tauri::{AppHandle, Manager, Runtime};

/// Carpeta del usuario con un identificador fijo para la interfaz.
#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct KnownFolder {
    pub id: &'static str,
    pub path: String,
}

/// Devuelve las carpetas personales que existen en este equipo.
pub fn known_folders<R: Runtime>(app: &AppHandle<R>) -> Vec<KnownFolder> {
    let resolver = app.path();
    let candidates: [(&'static str, tauri::Result<PathBuf>); 6] = [
        ("downloads", resolver.download_dir()),
        ("desktop", resolver.desktop_dir()),
        ("documents", resolver.document_dir()),
        ("pictures", resolver.picture_dir()),
        ("videos", resolver.video_dir()),
        ("music", resolver.audio_dir()),
    ];

    candidates
        .into_iter()
        .filter_map(|(id, path)| path.ok().filter(|p| p.is_dir()).map(|p| (id, p)))
        .map(|(id, path)| KnownFolder { id, path: path.to_string_lossy().into_owned() })
        .collect()
}
