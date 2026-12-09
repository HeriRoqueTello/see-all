use crate::error::AppResult;
use crate::settings::Settings;
use crate::state::AppState;
use crate::watcher::sync_downloads_watcher;
use tauri::{AppHandle, State};

#[tauri::command]
pub fn get_settings(state: State<'_, AppState>) -> Settings {
    state.settings.read().clone()
}

/// Guarda las preferencias, enciende o apaga el orden automático y devuelve lo que quedó vigente.
#[tauri::command]
pub fn update_settings(app: AppHandle, state: State<'_, AppState>, settings: Settings) -> AppResult<Settings> {
    settings.save(&state.paths.settings)?;
    *state.settings.write() = settings.clone();
    sync_downloads_watcher(&app);
    Ok(settings)
}
