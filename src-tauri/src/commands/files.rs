use super::{in_background, with_index};
use crate::error::AppResult;
use crate::index::{FilePage, FileQuery, TreeLevel};
use crate::model::{now_unix_seconds, DirStat};
use crate::system::{preview_info, write_csv, MoveResult, PreviewInfo, TrashResult};
use crate::workflows;
use std::path::Path;
use tauri::AppHandle;
use tauri_plugin_opener::OpenerExt;

/// Bloques máximos por nivel del mapa del disco.
const MAP_NODE_LIMIT: usize = 80;

/// Consulta archivos del índice con filtros, orden y paginación.
#[tauri::command]
pub async fn query_files(app: AppHandle, query: FileQuery) -> AppResult<FilePage> {
    with_index(app, move |index| Ok(index.query(&query, now_unix_seconds()))).await
}

#[tauri::command]
pub async fn top_dirs(app: AppHandle, limit: usize) -> AppResult<Vec<DirStat>> {
    with_index(app, move |index| Ok(index.top_dirs(limit))).await
}

/// Contenido directo de una carpeta para el mapa del disco. Sin ruta usa la raíz del escaneo.
#[tauri::command]
pub async fn dir_children(app: AppHandle, path: Option<String>) -> AppResult<TreeLevel> {
    with_index(app, move |index| {
        let path = path.unwrap_or_else(|| index.root.clone());
        Ok(index.children(&path, MAP_NODE_LIMIT))
    })
    .await
}

/// Envía archivos o carpetas a la Papelera y los quita del índice.
#[tauri::command]
pub async fn trash_files(app: AppHandle, paths: Vec<String>) -> AppResult<TrashResult> {
    in_background(app, move |app| Ok(workflows::trash(app, &paths))).await
}

/// Mueve archivos o carpetas a otra carpeta.
#[tauri::command]
pub async fn move_paths(app: AppHandle, paths: Vec<String>, destination: String) -> AppResult<MoveResult> {
    in_background(app, move |app| workflows::move_paths(app, &paths, &destination)).await
}

/// Renombra y devuelve la ruta nueva.
#[tauri::command]
pub async fn rename_path(app: AppHandle, path: String, new_name: String) -> AppResult<String> {
    in_background(app, move |app| workflows::rename(app, &path, &new_name)).await
}

/// Exporta a CSV todos los archivos que cumplen la consulta. Devuelve cuántas filas escribió.
#[tauri::command]
pub async fn export_csv(app: AppHandle, query: FileQuery, destination: String) -> AppResult<usize> {
    with_index(app, move |index| {
        let files = index.matching(&query, now_unix_seconds());
        write_csv(&files, Path::new(&destination))
    })
    .await
}

/// Datos para el panel de vista previa.
#[tauri::command]
pub async fn get_preview(app: AppHandle, path: String) -> AppResult<PreviewInfo> {
    in_background(app, move |_| Ok(preview_info(Path::new(&path))?)).await
}

#[tauri::command]
pub fn open_path(app: AppHandle, path: String) -> AppResult<()> {
    app.opener().open_path(path, None::<&str>)?;
    Ok(())
}

#[tauri::command]
pub fn reveal_path(app: AppHandle, path: String) -> AppResult<()> {
    app.opener().reveal_item_in_dir(path)?;
    Ok(())
}
