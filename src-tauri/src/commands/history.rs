use crate::history::{HistoryPoint, ScanComparison};
use crate::state::AppState;
use tauri::State;

/// Totales de cada escaneo guardado de una carpeta, del más viejo al más nuevo.
#[tauri::command]
pub fn scan_history(state: State<'_, AppState>, root: String) -> Vec<HistoryPoint> {
    state.history.lock().points(&root)
}

/// Qué cambió entre los dos últimos escaneos de una carpeta.
#[tauri::command]
pub fn compare_scans(state: State<'_, AppState>, root: String) -> Option<ScanComparison> {
    state.history.lock().compare_latest(&root)
}
