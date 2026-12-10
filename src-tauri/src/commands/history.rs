use super::in_background;
use crate::error::AppResult;
use crate::history::{HistoryPoint, ScanComparison};
use crate::state::AppState;
use tauri::{AppHandle, Manager};

/// Totales de cada escaneo guardado de una carpeta, del más viejo al más nuevo.
#[tauri::command]
pub async fn scan_history(app: AppHandle, root: String) -> AppResult<Vec<HistoryPoint>> {
    in_background(app, move |app| Ok(app.state::<AppState>().history.lock().points(&root))).await
}

/// Qué cambió entre los dos últimos escaneos de una carpeta.
#[tauri::command]
pub async fn compare_scans(app: AppHandle, root: String) -> AppResult<Option<ScanComparison>> {
    in_background(app, move |app| Ok(app.state::<AppState>().history.lock().compare_latest(&root))).await
}
