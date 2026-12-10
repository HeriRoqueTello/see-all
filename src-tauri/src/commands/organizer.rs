use crate::error::AppResult;
use crate::organizer::{self, ExecutionResult, HistoryItem, OrganizePlan, OrganizeRequest, UndoResult};
use crate::state::AppState;
use crate::workflows;
use tauri::{AppHandle, State};

/// Calcula la vista previa sin mover nada, aplicando las reglas del usuario.
#[tauri::command]
pub fn organize_preview(state: State<'_, AppState>, request: OrganizeRequest) -> AppResult<OrganizePlan> {
    let rules = state.settings.read().organize_rules.clone();
    organizer::plan(&request, &rules)
}

/// Recalcula el plan con lo que eligió el usuario, lo ejecuta y lo guarda en el historial.
#[tauri::command]
pub fn organize_apply(app: AppHandle, request: OrganizeRequest) -> AppResult<ExecutionResult> {
    workflows::organize(&app, &request)
}

#[tauri::command]
pub fn organize_undo(app: AppHandle, id: String) -> AppResult<UndoResult> {
    workflows::undo_organize(&app, &id)
}

#[tauri::command]
pub fn organize_history(state: State<'_, AppState>) -> Vec<HistoryItem> {
    state.journal.lock().history()
}
