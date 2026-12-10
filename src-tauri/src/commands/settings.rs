use crate::error::AppResult;
use crate::settings::Settings;
use crate::state::AppState;
use crate::desktop::apply_system_settings;
use tauri::{AppHandle, Manager, State};

#[tauri::command]
pub fn get_settings(state: State<'_, AppState>) -> Settings {
    state.settings.read().clone()
}

/// Guarda las preferencias, aplica las que tocan el sistema y devuelve lo que quedó vigente.
/// Corre fuera del hilo de la ventana porque toca el registro y reinicia el vigilante de Descargas.
#[tauri::command]
pub async fn update_settings(app: AppHandle, settings: Settings) -> AppResult<Settings> {
    super::in_background(app, move |app| {
        let state = app.state::<AppState>();
        settings.save(&state.paths.settings)?;
        let language_changed = state.settings.read().language != settings.language;
        *state.settings.write() = settings.clone();
        if language_changed {
            crate::i18n::set_language(&settings.language);
            crate::desktop::tray::refresh_menu(app);
        }
        apply_system_settings(app);
        Ok(settings)
    })
    .await
}
