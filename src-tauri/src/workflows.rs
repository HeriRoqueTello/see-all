//! Operaciones que combinan varios módulos: mueven o borran archivos,
//! actualizan el índice en memoria y lo guardan en disco.

use crate::error::AppResult;
use crate::organizer::{self, ExecutionResult, OrganizeRequest, UndoResult};
use crate::state::{save_index_in_background, AppState};
use crate::system::{self as fs_ops, move_to_trash, MoveResult, TrashResult};
use std::path::Path;
use std::collections::HashSet;
use tauri::{AppHandle, Manager};

/// Ordena según el pedido, guarda el historial y actualiza el índice.
pub fn organize(app: &AppHandle, request: &OrganizeRequest) -> AppResult<ExecutionResult> {
    let state = app.state::<AppState>();
    let plan = organizer::plan(request)?;
    let (result, entry) = organizer::execute(&plan);

    state.journal.lock().record(entry)?;
    update_index_after_moves(app, &result.moves);
    Ok(result)
}

/// Deshace una operación de ordenar y actualiza el índice.
pub fn undo_organize(app: &AppHandle, id: &str) -> AppResult<UndoResult> {
    let state = app.state::<AppState>();
    let result = state.journal.lock().undo(id)?;
    update_index_after_moves(app, &result.moves);
    Ok(result)
}

/// Envía rutas a la Papelera y las quita del índice.
pub fn trash(app: &AppHandle, paths: &[String]) -> TrashResult {
    let state = app.state::<AppState>();
    let result = move_to_trash(paths);
    if result.trashed.is_empty() {
        return result;
    }

    if let Some(index) = state.index.write().as_mut() {
        let trashed: HashSet<String> = result.trashed.iter().cloned().collect();
        index.remove_paths(&trashed);
    }
    save_index_in_background(app);
    result
}

/// Mueve archivos o carpetas a otra carpeta y actualiza el índice.
pub fn move_paths(app: &AppHandle, paths: &[String], destination: &str) -> AppResult<MoveResult> {
    let result = fs_ops::move_paths(paths, Path::new(destination))?;
    update_index_after_moves(app, &result.pairs);
    Ok(result)
}

/// Renombra un archivo o carpeta y actualiza el índice. Devuelve la ruta nueva.
pub fn rename(app: &AppHandle, path: &str, new_name: &str) -> AppResult<String> {
    let target = fs_ops::rename_path(Path::new(path), new_name)?.to_string_lossy().into_owned();
    update_index_after_moves(app, &[(path.to_owned(), target.clone())]);
    Ok(target)
}

fn update_index_after_moves(app: &AppHandle, moves: &[(String, String)]) {
    if moves.is_empty() {
        return;
    }
    let state = app.state::<AppState>();
    if let Some(index) = state.index.write().as_mut() {
        index.apply_moves(moves);
    }
    save_index_in_background(app);
}
