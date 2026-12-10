use super::with_index;
use crate::duplicates::find_duplicates;
use crate::error::AppResult;
use crate::jobs::spawn_job;
use crate::state::AppState;
use tauri::{AppHandle, Manager, State};

/// Busca duplicados entre los archivos del índice de al menos `min_size` bytes.
/// Los archivos del celular vinculado o de la nube solo entran si el usuario lo activó en los ajustes,
/// porque compararlos obliga a descargarlos.
/// El avance llega por los eventos `duplicates://progress`, `duplicates://done` y `duplicates://error`.
#[tauri::command]
pub async fn start_duplicates(app: AppHandle, min_size: u64) -> AppResult<()> {
    let include_online = app.state::<AppState>().settings.read().include_online_files;
    let candidates = with_index(app.clone(), move |index| {
        Ok(index
            .files
            .iter()
            .filter(|file| !file.hidden && (include_online || !file.online) && file.size >= min_size.max(1))
            .cloned()
            .collect::<Vec<_>>())
    })
    .await?;

    let state = app.state::<AppState>();
    spawn_job(&app, &state.duplicates_job, "duplicates", move |cancel, progress| {
        find_duplicates(candidates, cancel, progress)
    })
}

#[tauri::command]
pub fn cancel_duplicates(state: State<'_, AppState>) {
    state.duplicates_job.cancel();
}
