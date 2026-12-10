use crate::error::{AppError, AppResult};
use crate::i18n::{t, Msg};
use crate::jobs::spawn_job;
use crate::media::similar::{find_similar_images, SUPPORTED_EXTENSIONS};
use crate::model::Category;
use crate::state::AppState;
use tauri::{AppHandle, State};

/// Fotos más chicas que esto suelen ser íconos o miniaturas.
const MIN_IMAGE_BYTES: u64 = 20 * 1024;
/// Límite para que la comparación de todos contra todos siga siendo rápida.
const MAX_IMAGES: usize = 60_000;

/// Busca fotos parecidas entre las imágenes del índice.
/// El avance llega por los eventos `similar://progress`, `similar://done` y `similar://error`.
#[tauri::command]
pub fn start_similar(app: AppHandle, state: State<'_, AppState>) -> AppResult<()> {
    let candidates: Vec<_> = {
        let guard = state.index.read();
        let index = guard.as_ref().ok_or_else(|| AppError::new(t(Msg::NoIndex)))?;
        let mut images: Vec<_> = index
            .files
            .iter()
            .filter(|file| {
                file.category == Category::Image
                    && !file.hidden
                    && file.size >= MIN_IMAGE_BYTES
                    && SUPPORTED_EXTENSIONS.contains(&file.extension.as_str())
            })
            .cloned()
            .collect();
        images.sort_unstable_by(|a, b| b.size.cmp(&a.size));
        images.truncate(MAX_IMAGES);
        images
    };

    spawn_job(&app, &state.similar_job, "similar", move |cancel, progress| {
        find_similar_images(candidates, cancel, progress)
    })
}

#[tauri::command]
pub fn cancel_similar(state: State<'_, AppState>) {
    state.similar_job.cancel();
}
