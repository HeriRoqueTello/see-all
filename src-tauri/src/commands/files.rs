use crate::error::{AppError, AppResult};
use crate::index::{FilePage, FileQuery};
use crate::model::{now_unix_seconds, DirStat};
use crate::state::AppState;
use crate::system::TrashResult;
use crate::workflows;
use tauri::{AppHandle, State};
use tauri_plugin_opener::OpenerExt;

pub const NO_INDEX: &str = "Todavía no hay un escaneo";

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
