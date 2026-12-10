use crate::desktop::launch::LaunchRequest;
use crate::state::AppState;
use crate::error::{AppError, AppResult};
use crate::i18n::{t, Msg};
use crate::system::{self, Drive, InstalledProgram, KnownFolder};
use tauri::{AppHandle, State};

#[tauri::command]
pub async fn list_drives(app: AppHandle) -> AppResult<Vec<Drive>> {
    super::in_background(app, |_| Ok(system::list_drives())).await
}

#[tauri::command]
pub fn known_folders(app: AppHandle) -> Vec<KnownFolder> {
    system::known_folders(&app)
}

/// Devuelve (una sola vez) lo que se pidió al abrir la app desde el Explorador.
#[tauri::command]
pub fn take_launch_request(state: State<'_, AppState>) -> Option<LaunchRequest> {
    state.pending_launch.lock().take()
}

/// Programas instalados según el registro de Windows.
#[tauri::command]
pub async fn list_programs() -> Vec<InstalledProgram> {
    tauri::async_runtime::spawn_blocking(system::list_programs).await.unwrap_or_default()
}

/// Abre el desinstalador de un programa. Solo recibe el identificador y busca el comando en el registro.
#[tauri::command]
pub async fn uninstall_program(app: AppHandle, id: String) -> AppResult<()> {
    super::in_background(app, move |_| {
        let program = system::list_programs()
            .into_iter()
            .find(|program| program.id == id)
            .ok_or_else(|| AppError::new(t(Msg::ProgramNotFound)))?;
        system::uninstall(&program.uninstall_command)
    })
    .await
}
