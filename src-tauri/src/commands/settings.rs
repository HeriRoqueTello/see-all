use crate::error::AppResult;
use crate::settings::Settings;
use crate::state::AppState;
use tauri::State;

#[tauri::command]
pub fn get_settings(state: State<'_, AppState>) -> Settings {
    state.settings.read().clone()
}

/// Guarda las preferencias y devuelve las que quedaron vigentes.
#[tauri::command]
pub fn update_settings(state: State<'_, AppState>, settings: Settings) -> AppResult<Settings> {
    settings.save(&state.paths.settings)?;
    *state.settings.write() = settings.clone();
    Ok(settings)
}
