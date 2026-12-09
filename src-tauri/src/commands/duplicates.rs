use super::files::NO_INDEX;
use crate::duplicates::find_duplicates;
use crate::error::{AppError, AppResult};
use crate::state::AppState;
use std::sync::atomic::Ordering;
use tauri::{AppHandle, Emitter, State};

pub const EVENT_PROGRESS: &str = "duplicates://progress";
pub const EVENT_DONE: &str = "duplicates://done";
pub const EVENT_ERROR: &str = "duplicates://error";

/// Busca duplicados entre los archivos del índice de al menos `min_size` bytes.
#[tauri::command]
pub fn start_duplicates(app: AppHandle, state: State<'_, AppState>, min_size: u64) -> AppResult<()> {
    let candidates: Vec<_> = {
        let guard = state.index.read();
        let index = guard.as_ref().ok_or_else(|| AppError::new(NO_INDEX))?;
        index
            .files
            .iter()
            .filter(|file| !file.hidden && file.size >= min_size.max(1))
            .cloned()
            .collect()
    };

    if state.finding_duplicates.swap(true, Ordering::SeqCst) {
        return Err(AppError::new("Ya hay una búsqueda de duplicados en curso"));
    }
    state.cancel_duplicates.store(false, Ordering::SeqCst);
    let running = state.finding_duplicates.clone();
    let cancel = state.cancel_duplicates.clone();

    std::thread::spawn(move || {
        let result = find_duplicates(candidates, &cancel, |progress| {
            let _ = app.emit(EVENT_PROGRESS, progress);
        });
        match result {
            Ok(report) => {
                let _ = app.emit(EVENT_DONE, report);
            }
            Err(error) => {
                let _ = app.emit(EVENT_ERROR, error);
            }
        }
        running.store(false, Ordering::SeqCst);
    });
    Ok(())
}

#[tauri::command]
pub fn cancel_duplicates(state: State<'_, AppState>) {
    state.cancel_duplicates.store(true, Ordering::SeqCst);
}
