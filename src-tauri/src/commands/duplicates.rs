use crate::duplicates::find_duplicates;
use crate::error::{AppError, AppResult};
use crate::i18n::{t, Msg};
use crate::jobs::spawn_job;
use crate::state::AppState;
use tauri::{AppHandle, State};

/// Busca duplicados entre los archivos del índice de al menos `min_size` bytes.
/// El avance llega por los eventos `duplicates://progress`, `duplicates://done` y `duplicates://error`.
#[tauri::command]
pub fn start_duplicates(app: AppHandle, state: State<'_, AppState>, min_size: u64) -> AppResult<()> {
    let candidates: Vec<_> = {
        let guard = state.index.read();
        let index = guard.as_ref().ok_or_else(|| AppError::new(t(Msg::NoIndex)))?;
        index
            .files
            .iter()
            .filter(|file| !file.hidden && file.size >= min_size.max(1))
            .cloned()
            .collect()
    };

    spawn_job(&app, &state.duplicates_job, "duplicates", move |cancel, progress| {
        find_duplicates(candidates, cancel, progress)
    })
}

#[tauri::command]
pub fn cancel_duplicates(state: State<'_, AppState>) {
    state.duplicates_job.cancel();
}
