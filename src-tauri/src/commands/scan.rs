use crate::error::{AppError, AppResult};
use crate::i18n::{t, Msg};
use crate::index::{snapshot, Summary};
use crate::model::now_unix_seconds;
use crate::scanner;
use crate::state::{save_index_in_background, AppState};
use std::panic::{catch_unwind, AssertUnwindSafe};
use std::path::PathBuf;
use std::sync::atomic::{AtomicBool, Ordering};
use tauri::{AppHandle, Emitter, Manager, State};

pub const EVENT_PROGRESS: &str = "scan://progress";
pub const EVENT_DONE: &str = "scan://done";
pub const EVENT_ERROR: &str = "scan://error";

/// Inicia un escaneo en segundo plano. El avance llega por eventos.
#[tauri::command]
pub fn start_scan(app: AppHandle, state: State<'_, AppState>, root: String) -> AppResult<()> {
    if state.scanning.swap(true, Ordering::SeqCst) {
        return Err(AppError::new(t(Msg::ScanInProgress)));
    }
    state.cancel_scan.store(false, Ordering::SeqCst);

    let excluded = state.settings.read().excluded_paths.clone();
    let scanning = state.scanning.clone();
    let cancel = state.cancel_scan.clone();

    std::thread::spawn(move || {
        crate::system::priority::enter_background_mode();
        // Un error inesperado no debe dejar el escaneo marcado como "en curso" para siempre
        let result = catch_unwind(AssertUnwindSafe(|| {
            scanner::scan(&PathBuf::from(&root), &excluded, &cancel, |progress| {
                let _ = app.emit(EVENT_PROGRESS, progress);
            })
        }))
        .unwrap_or_else(|_| Err(AppError::new(t(Msg::UnexpectedError))));

        match result {
            Ok(index) => {
                let summary = index.summary(now_unix_seconds());
                let state = app.state::<AppState>();
                if let Err(error) = state.history.lock().record(&index) {
                    tracing::warn!("no se pudo guardar el historial: {error:?}");
                }
                *state.index.write() = Some(index);
                let _ = app.emit(EVENT_DONE, summary);
                save_index_in_background(&app);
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
pub async fn get_summary(app: AppHandle) -> AppResult<Option<Summary>> {
    super::in_background(app, |app| {
        let state = app.state::<AppState>();
        let guard = state.index.read();
        Ok(guard.as_ref().map(|index| index.summary(now_unix_seconds())))
    })
    .await
}

/// Carga el último escaneo guardado al abrir la app y avisa a la interfaz.
pub fn restore_last_index(app: &AppHandle) {
    let app = app.clone();
    std::thread::spawn(move || {
        let state = app.state::<AppState>();
        let Some(index) = snapshot::load(&state.paths.snapshot) else { return };

        let summary = index.summary(now_unix_seconds());
        let mut slot = state.index.write();
        // Si el usuario ya empezó un escaneo nuevo, ese tiene prioridad
        if slot.is_none() && !state.scanning.load(Ordering::SeqCst) {
            *slot = Some(index);
            drop(slot);
            let _ = app.emit(EVENT_DONE, summary);
        }
    });
}

/// Vuelve a escanear solo una carpeta dentro del último escaneo y actualiza el índice.
/// Mucho más rápido que repetir el escaneo completo.
#[tauri::command]
pub async fn rescan_folder(app: AppHandle, path: String) -> AppResult<Summary> {
    super::in_background(app, move |app| {
        let state = app.state::<AppState>();
        let root = state.index.read().as_ref().map(|index| index.root.clone());
        let root = root.ok_or_else(|| AppError::new(t(Msg::NoIndex)))?;
        if !PathBuf::from(&path).starts_with(&root) {
            return Err(AppError::new(t(Msg::FolderNotInScan)));
        }

        let excluded = state.settings.read().excluded_paths.clone();
        let fresh = scanner::scan(&PathBuf::from(&path), &excluded, &AtomicBool::new(false), |_| {})?;

        let summary = {
            let mut guard = state.index.write();
            let index = guard.as_mut().ok_or_else(|| AppError::new(t(Msg::NoIndex)))?;
            index.replace_folder(&path, fresh);
            index.summary(now_unix_seconds())
        };
        save_index_in_background(app);
        Ok(summary)
    })
    .await
}
