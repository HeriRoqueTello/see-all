use crate::desktop::launch::LaunchRequest;
use crate::state::AppState;
use crate::system::{self, Drive, KnownFolder};
use tauri::{AppHandle, State};

#[tauri::command]
pub fn list_drives() -> Vec<Drive> {
    system::list_drives()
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
