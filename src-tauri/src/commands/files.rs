use crate::error::{AppError, AppResult};
use crate::index::{FilePage, FileQuery, TreeLevel};
use crate::model::{now_unix_seconds, DirStat};
use crate::state::AppState;
use crate::system::TrashResult;
use crate::workflows;
use tauri::{AppHandle, State};
use tauri_plugin_opener::OpenerExt;

pub const NO_INDEX: &str = "Todavía no hay un escaneo";
/// Bloques máximos por nivel del mapa del disco.
const MAP_NODE_LIMIT: usize = 80;

/// Consulta archivos del índice con filtros, orden y paginación.
#[tauri::command]
pub fn query_files(state: State<'_, AppState>, query: FileQuery) -> AppResult<FilePage> {
    let guard = state.index.read();
    let index = guard.as_ref().ok_or_else(|| AppError::new(NO_INDEX))?;
    Ok(index.query(&query, now_unix_seconds()))
}

#[tauri::command]
pub fn top_dirs(state: State<'_, AppState>, limit: usize) -> AppResult<Vec<DirStat>> {
    let guard = state.index.read();
    let index = guard.as_ref().ok_or_else(|| AppError::new(NO_INDEX))?;
    Ok(index.top_dirs(limit))
}

/// Contenido directo de una carpeta para el mapa del disco. Sin ruta usa la raíz del escaneo.
#[tauri::command]
pub fn dir_children(state: State<'_, AppState>, path: Option<String>) -> AppResult<TreeLevel> {
    let guard = state.index.read();
    let index = guard.as_ref().ok_or_else(|| AppError::new(NO_INDEX))?;
    let path = path.unwrap_or_else(|| index.root.clone());
    Ok(index.children(&path, MAP_NODE_LIMIT))
}

/// Envía archivos o carpetas a la Papelera y los quita del índice.
#[tauri::command]
pub fn trash_files(app: AppHandle, paths: Vec<String>) -> TrashResult {
    workflows::trash(&app, &paths)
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
