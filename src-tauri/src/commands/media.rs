use super::with_index;
use crate::error::AppResult;
use crate::jobs::spawn_job;
use crate::media::similar::{find_similar_images, SUPPORTED_EXTENSIONS};
use crate::model::Category;
use crate::state::AppState;
use tauri::{AppHandle, Manager, State};

/// Fotos más chicas que esto suelen ser íconos o miniaturas.
const MIN_IMAGE_BYTES: u64 = 20 * 1024;
/// Límite para que la comparación de todos contra todos siga siendo rápida.
const MAX_IMAGES: usize = 60_000;

/// Busca fotos parecidas entre las imágenes del índice. Las del celular vinculado o de la nube
/// solo entran si el usuario lo activó en los ajustes, porque leerlas obliga a descargarlas.
/// El avance llega por los eventos `similar://progress`, `similar://done` y `similar://error`.
#[tauri::command]
pub async fn start_similar(app: AppHandle) -> AppResult<()> {
    let include_online = app.state::<AppState>().settings.read().include_online_files;
    let candidates = with_index(app.clone(), move |index| {
        let mut images: Vec<_> = index
            .files
            .iter()
            .filter(|file| {
                file.category == Category::Image
                    && !file.hidden
                    && (include_online || !file.online)
                    && file.size >= MIN_IMAGE_BYTES
                    && SUPPORTED_EXTENSIONS.iter().any(|ext| file.has_extension(ext))
            })
            .cloned()
            .collect();
        images.sort_unstable_by(|a, b| b.size.cmp(&a.size));
        images.truncate(MAX_IMAGES);
        Ok(images)
    })
    .await?;

    let state = app.state::<AppState>();
    spawn_job(&app, &state.similar_job, "similar", move |cancel, progress| {
        find_similar_images(candidates, cancel, progress)
    })
}

#[tauri::command]
pub fn cancel_similar(state: State<'_, AppState>) {
    state.similar_job.cancel();
}
