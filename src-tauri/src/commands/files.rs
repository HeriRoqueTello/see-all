use crate::error::{AppError, AppResult};
use crate::index::{FilePage, FileQuery};
use crate::model::{now_unix_seconds, DirStat};
use crate::state::AppState;
use crate::system::{move_to_trash, TrashResult};
use std::collections::HashSet;
use tauri::{AppHandle, State};
use tauri_plugin_opener::OpenerExt;

const NO_INDEX: &str = "Todavía no hay un escaneo";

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

/// Envía archivos a la Papelera y los quita del índice.
#[tauri::command]
pub fn trash_files(state: State<'_, AppState>, paths: Vec<String>) -> TrashResult {
    let result = move_to_trash(&paths);
    if let Some(index) = state.index.write().as_mut() {
        let trashed: HashSet<String> = result.trashed.iter().cloned().collect();
        index.remove_paths(&trashed);
    }
    result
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
