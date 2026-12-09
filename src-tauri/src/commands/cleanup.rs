use super::files::NO_INDEX;
use crate::cleanup::{analyze, CleanupContext, CleanupReport};
use crate::error::{AppError, AppResult};
use crate::model::now_unix_seconds;
use crate::state::AppState;
use tauri::{AppHandle, Manager, State};

/// Revisa el índice y devuelve lo que se puede limpiar, agrupado por tipo.
#[tauri::command]
pub fn analyze_cleanup(app: AppHandle, state: State<'_, AppState>) -> AppResult<CleanupReport> {
    let downloads = app.path().download_dir().ok();
    let context = CleanupContext::new(now_unix_seconds(), &std::env::temp_dir(), downloads.as_deref());

    let guard = state.index.read();
    let index = guard.as_ref().ok_or_else(|| AppError::new(NO_INDEX))?;
    Ok(analyze(index, &context))
}
