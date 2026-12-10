use crate::error::AppResult;
use crate::settings::Settings;
use crate::state::AppState;
use crate::desktop::apply_system_settings;
use tauri::{AppHandle, State};

#[tauri::command]
pub fn get_settings(state: State<'_, AppState>) -> Settings {
    state.settings.read().clone()
}

/// Guarda las preferencias, aplica las que tocan el sistema y devuelve lo que quedó vigente.
#[tauri::command]
pub fn update_settings(app: AppHandle, state: State<'_, AppState>, settings: Settings) -> AppResult<Settings> {
    settings.save(&state.paths.settings)?;
    *state.settings.write() = settings.clone();
    apply_system_settings(&app);
    Ok(settings)
}
