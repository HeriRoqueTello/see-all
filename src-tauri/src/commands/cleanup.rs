use super::{in_background, with_index};
use crate::cleanup::caches::{find_app_caches, AppCache};
use crate::cleanup::recycle_bin::{self, RecycleBinInfo};
use crate::cleanup::system_files::{find_system_files, SystemFile};
use crate::cleanup::{analyze, CleanupContext, CleanupReport};
use crate::error::AppResult;
use crate::model::now_unix_seconds;
use tauri::{AppHandle, Manager};

/// Revisa el índice y devuelve lo que se puede limpiar, agrupado por tipo.
#[tauri::command]
pub async fn analyze_cleanup(app: AppHandle) -> AppResult<CleanupReport> {
    let downloads = app.path().download_dir().ok();
    let context = CleanupContext::new(now_unix_seconds(), &std::env::temp_dir(), downloads.as_deref());
    with_index(app, move |index| Ok(analyze(index, &context))).await
}

/// Cachés de aplicaciones conocidas (navegadores, Discord, npm...) con su tamaño. Tarda unos segundos.
#[tauri::command]
pub async fn find_caches(app: AppHandle) -> AppResult<Vec<AppCache>> {
    in_background(app, |_| Ok(find_app_caches())).await
}

#[tauri::command]
pub async fn recycle_bin_info(app: AppHandle) -> AppResult<RecycleBinInfo> {
    in_background(app, |_| recycle_bin::query()).await
}

/// Vacía la Papelera de reciclaje. Es la única acción permanente de la app y la interfaz la confirma antes.
#[tauri::command]
pub async fn empty_recycle_bin(app: AppHandle) -> AppResult<()> {
    in_background(app, |_| recycle_bin::empty()).await
}

/// Archivos de hibernación y memoria virtual del disco del sistema.
#[tauri::command]
pub async fn system_files(app: AppHandle) -> AppResult<Vec<SystemFile>> {
    in_background(app, |_| Ok(find_system_files())).await
}
