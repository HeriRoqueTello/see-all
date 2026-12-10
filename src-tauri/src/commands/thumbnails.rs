use super::in_background;
use crate::error::{AppError, AppResult};
use crate::state::AppState;
use tauri::{AppHandle, Manager};

/// Bytes que ocupa la caché de miniaturas.
#[tauri::command]
pub async fn thumbnail_cache_size(app: AppHandle) -> AppResult<u64> {
    in_background(app, |app| Ok(app.state::<AppState>().thumbnails.as_ref().map_or(0, |cache| cache.size()))).await
}

/// Borra todas las miniaturas guardadas. Se vuelven a generar cuando hagan falta.
#[tauri::command]
pub async fn clear_thumbnail_cache(app: AppHandle) -> AppResult<()> {
    in_background(app, |app| {
        let state = app.state::<AppState>();
        let Some(cache) = state.thumbnails.as_ref() else { return Ok(()) };
        cache.clear().map_err(|error| AppError::new(error.to_string()))
    })
    .await
}
