//! Operaciones que combinan varios módulos: mueven o borran archivos,
//! actualizan el índice en memoria y lo guardan en disco.

use crate::error::AppResult;
use crate::organizer::{self, ExecutionResult, OrganizeRequest, UndoResult};
use crate::state::{save_index_in_background, AppState};
use crate::system::{move_to_trash, TrashResult};
use std::collections::HashSet;
use tauri::{AppHandle, Manager};

/// Ordena según el pedido, guarda el historial y actualiza el índice.
pub fn organize(app: &AppHandle, request: &OrganizeRequest) -> AppResult<ExecutionResult> {
    let state = app.state::<AppState>();
    let plan = organizer::plan(request)?;
    let (result, entry) = organizer::execute(&plan);
    let moves = entry.move_pairs();

    state.journal.lock().record(entry)?;
    update_index_after_moves(app, &moves);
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
