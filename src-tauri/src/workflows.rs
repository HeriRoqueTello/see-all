//! Operaciones que combinan varios módulos: mueven o borran archivos,
//! actualizan el índice en memoria y lo guardan en disco.

use crate::error::{AppError, AppResult};
use crate::i18n::{t, Msg};
use crate::organizer::{self, ExecutionResult, OrganizeRequest, PendingOperation, UndoResult};
use crate::state::{save_index_in_background, AppState};
use crate::system::{self as fs_ops, is_protected, move_to_trash, MoveResult, TrashResult};
use std::path::{Path, PathBuf};
use std::collections::HashSet;
use tauri::{AppHandle, Manager};

/// Ordena según el pedido, guarda el historial y actualiza el índice.
pub fn organize(app: &AppHandle, request: &OrganizeRequest) -> AppResult<ExecutionResult> {
    let state = app.state::<AppState>();
    let rules = state.settings.read().organize_rules.clone();
    let plan = organizer::plan(request, &rules)?;
    let pending_file = state.journal.lock().pending_file();
    let mut pending = PendingOperation::begin(&pending_file, &plan.folder, crate::model::now_unix_seconds())
        .inspect_err(|error| tracing::warn!("no se pudo anotar la operación en curso: {error}"))
        .ok();
    let (result, entry) = organizer::execute(&plan, |record| {
        if let Some(pending) = pending.as_mut() {
            pending.record(record);
        }
    });
    if request.options.recursive {
        remove_emptied_folders(Path::new(&request.folder), &result.moves);
    }

    state.journal.lock().record(entry)?;
    if let Some(pending) = pending {
        pending.finish();
    }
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
    let touches_protected = paths.iter().map(String::as_str).chain([destination]).any(|path| is_protected(Path::new(path)));
    if touches_protected {
        return Err(AppError::new(t(Msg::ProtectedPath)));
    }
    let result = fs_ops::move_paths(paths, Path::new(destination))?;
    update_index_after_moves(app, &result.pairs);
    Ok(result)
}

/// Renombra un archivo o carpeta y actualiza el índice. Devuelve la ruta nueva.
pub fn rename(app: &AppHandle, path: &str, new_name: &str) -> AppResult<String> {
    if is_protected(Path::new(path)) {
        return Err(AppError::new(t(Msg::ProtectedPath)));
    }
    let target = fs_ops::rename_path(Path::new(path), new_name)?.to_string_lossy().into_owned();
    update_index_after_moves(app, &[(path.to_owned(), target.clone())]);
    Ok(target)
}

/// Borra las subcarpetas que quedaron vacías al sacarles los archivos. Deshacer las vuelve a crear.
fn remove_emptied_folders(root: &Path, moves: &[(String, String)]) {
    let mut folders: Vec<PathBuf> = moves
        .iter()
        .filter_map(|(from, _)| Path::new(from).parent().map(Path::to_path_buf))
        .flat_map(|parent| parent.ancestors().map(Path::to_path_buf).collect::<Vec<_>>())
        .filter(|folder| folder.starts_with(root) && folder != root)
        .collect();
    folders.sort();
    folders.dedup();
    organizer::remove_empty_dirs(&folders);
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
