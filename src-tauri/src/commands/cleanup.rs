use crate::cleanup::caches::{find_app_caches, AppCache};
use crate::cleanup::recycle_bin::{self, RecycleBinInfo};
use crate::cleanup::system_files::{find_system_files, SystemFile};
use crate::cleanup::{analyze, CleanupContext, CleanupReport};
use crate::error::{AppError, AppResult};
use crate::i18n::{t, Msg};
use crate::model::now_unix_seconds;
use crate::state::AppState;
use tauri::{AppHandle, Manager, State};

/// Revisa el índice y devuelve lo que se puede limpiar, agrupado por tipo.
#[tauri::command]
pub fn analyze_cleanup(app: AppHandle, state: State<'_, AppState>) -> AppResult<CleanupReport> {
    let downloads = app.path().download_dir().ok();
    let context = CleanupContext::new(now_unix_seconds(), &std::env::temp_dir(), downloads.as_deref());

    let guard = state.index.read();
    let index = guard.as_ref().ok_or_else(|| AppError::new(t(Msg::NoIndex)))?;
    Ok(analyze(index, &context))
}

/// Cachés de aplicaciones conocidas (navegadores, Discord, npm...) con su tamaño. Tarda unos segundos.
#[tauri::command]
pub async fn find_caches() -> Vec<AppCache> {
    tauri::async_runtime::spawn_blocking(find_app_caches).await.unwrap_or_default()
}

#[tauri::command]
pub fn recycle_bin_info() -> AppResult<RecycleBinInfo> {
    recycle_bin::query()
}

/// Vacía la Papelera de reciclaje. Es la única acción permanente de la app y la interfaz la confirma antes.
#[tauri::command]
pub fn empty_recycle_bin() -> AppResult<()> {
    recycle_bin::empty()
}

/// Archivos de hibernación y memoria virtual del disco del sistema.
#[tauri::command]
pub fn system_files() -> Vec<SystemFile> {
    find_system_files()
}
