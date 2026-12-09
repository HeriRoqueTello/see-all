use crate::error::{AppError, AppResult};
use crate::index::Summary;
use crate::model::now_unix_seconds;
use crate::scanner;
use crate::state::AppState;
use std::path::PathBuf;
use std::sync::atomic::Ordering;
use tauri::{AppHandle, Emitter, Manager, State};

pub const EVENT_PROGRESS: &str = "scan://progress";
pub const EVENT_DONE: &str = "scan://done";
pub const EVENT_ERROR: &str = "scan://error";

/// Inicia un escaneo en segundo plano. El avance llega por eventos.
#[tauri::command]
pub fn start_scan(app: AppHandle, state: State<'_, AppState>, root: String) -> AppResult<()> {
    if state.scanning.swap(true, Ordering::SeqCst) {
        return Err(AppError::new("Ya hay un escaneo en curso"));
    }
    state.cancel_scan.store(false, Ordering::SeqCst);

    let scanning = state.scanning.clone();
    let cancel = state.cancel_scan.clone();

    std::thread::spawn(move || {
        let result = scanner::scan(&PathBuf::from(&root), &cancel, |progress| {
            let _ = app.emit(EVENT_PROGRESS, progress);
        });

        match result {
            Ok(index) => {
                let summary = index.summary(now_unix_seconds());
                *app.state::<AppState>().index.write() = Some(index);
                let _ = app.emit(EVENT_DONE, summary);
            }
            Err(error) => {
                let _ = app.emit(EVENT_ERROR, error);
            }
        }
        scanning.store(false, Ordering::SeqCst);
    });

    Ok(())
}

#[tauri::command]
pub fn cancel_scan(state: State<'_, AppState>) {
    state.cancel_scan.store(true, Ordering::SeqCst);
}

/// Resumen del último escaneo, si existe.
#[tauri::command]
pub fn get_summary(state: State<'_, AppState>) -> Option<Summary> {
    state.index.read().as_ref().map(|index| index.summary(now_unix_seconds()))
}
