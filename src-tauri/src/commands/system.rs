use crate::system::{self, Drive, KnownFolder};
use tauri::AppHandle;

#[tauri::command]
pub fn list_drives() -> Vec<Drive> {
    system::list_drives()
}

#[tauri::command]
pub fn known_folders(app: AppHandle) -> Vec<KnownFolder> {
    system::known_folders(&app)
}
