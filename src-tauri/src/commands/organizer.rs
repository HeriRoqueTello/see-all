use crate::error::AppResult;
use crate::organizer::{self, ExecutionResult, HistoryItem, OrganizePlan, OrganizeRequest, UndoResult};
use crate::state::AppState;
use tauri::State;

/// Calcula la vista previa sin mover nada.
#[tauri::command]
pub fn organize_preview(request: OrganizeRequest) -> AppResult<OrganizePlan> {
    organizer::plan(&request)
}

/// Recalcula el plan con lo que eligió el usuario, lo ejecuta y lo guarda en el historial.
#[tauri::command]
pub fn organize_apply(state: State<'_, AppState>, request: OrganizeRequest) -> AppResult<ExecutionResult> {
    let plan = organizer::plan(&request)?;
    let (result, entry) = organizer::execute(&plan);
    state.journal.lock().record(entry)?;
    Ok(result)
}

#[tauri::command]
pub fn organize_undo(state: State<'_, AppState>, id: String) -> AppResult<UndoResult> {
    state.journal.lock().undo(&id)
}

#[tauri::command]
pub fn organize_history(state: State<'_, AppState>) -> Vec<HistoryItem> {
    state.journal.lock().history()
}
