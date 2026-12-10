pub mod cleanup;
pub mod duplicates;
pub mod files;
pub mod history;
pub mod media;
pub mod organizer;
pub mod scan;
pub mod settings;
pub mod system;
pub mod thumbnails;

use crate::error::{AppError, AppResult};
use crate::i18n::{t, Msg};
use crate::index::Index;
use crate::state::AppState;
use tauri::{AppHandle, Manager};

/// Corre trabajo pesado en un hilo aparte. Los comandos de Tauri que no son async
/// corren en el hilo de la ventana, y con millones de archivos la dejan "sin responder".
pub async fn in_background<T, F>(app: AppHandle, work: F) -> AppResult<T>
where
    T: Send + 'static,
    F: FnOnce(&AppHandle) -> AppResult<T> + Send + 'static,
{
    tauri::async_runtime::spawn_blocking(move || work(&app))
        .await
        .map_err(|error| AppError::new(error.to_string()))?
}

/// Igual que `in_background`, pero con el índice ya abierto para leer. Falla si no hay escaneo.
pub async fn with_index<T, F>(app: AppHandle, work: F) -> AppResult<T>
where
    T: Send + 'static,
    F: FnOnce(&Index) -> AppResult<T> + Send + 'static,
{
    in_background(app, move |app| {
        let state = app.state::<AppState>();
        let guard = state.index.read();
        let index = guard.as_ref().ok_or_else(|| AppError::new(t(Msg::NoIndex)))?;
        work(index)
    })
    .await
}
