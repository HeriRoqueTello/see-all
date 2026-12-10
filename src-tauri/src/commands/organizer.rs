use super::in_background;
use crate::error::AppResult;
use crate::organizer::{self, ExecutionResult, HistoryItem, OrganizePlan, OrganizeRequest, UndoResult};
use crate::state::AppState;
use crate::workflows;
use tauri::{AppHandle, Manager};

/// Calcula la vista previa sin mover nada, aplicando las reglas del usuario.
#[tauri::command]
pub async fn organize_preview(app: AppHandle, request: OrganizeRequest) -> AppResult<OrganizePlan> {
    in_background(app, move |app| {
        let rules = app.state::<AppState>().settings.read().organize_rules.clone();
        organizer::plan(&request, &rules)
    })
    .await
}

/// Recalcula el plan con lo que eligió el usuario, lo ejecuta y lo guarda en el historial.
#[tauri::command]
pub async fn organize_apply(app: AppHandle, request: OrganizeRequest) -> AppResult<ExecutionResult> {
    in_background(app, move |app| workflows::organize(app, &request)).await
}

#[tauri::command]
pub async fn organize_undo(app: AppHandle, id: String) -> AppResult<UndoResult> {
    in_background(app, move |app| workflows::undo_organize(app, &id)).await
}

#[tauri::command]
pub async fn organize_history(app: AppHandle) -> AppResult<Vec<HistoryItem>> {
    in_background(app, |app| Ok(app.state::<AppState>().journal.lock().history())).await
}
