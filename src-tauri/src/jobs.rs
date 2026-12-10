use crate::error::{AppError, AppResult};
use crate::i18n::{t, Msg};
use serde::Serialize;
use std::panic::{catch_unwind, AssertUnwindSafe};
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::Arc;
use tauri::{AppHandle, Emitter};

/// Banderas de una tarea larga: si está corriendo y si se pidió cancelarla.
#[derive(Default)]
pub struct JobFlags {
    pub running: Arc<AtomicBool>,
    pub cancel: Arc<AtomicBool>,
}

impl JobFlags {
    pub fn cancel(&self) {
        self.cancel.store(true, Ordering::SeqCst);
    }
}

/// Corre `work` en un hilo aparte y emite `<prefijo>://progress`, `<prefijo>://done` o `<prefijo>://error`.
/// Falla si ya hay una tarea del mismo tipo corriendo.
pub fn spawn_job<P, T, W>(app: &AppHandle, flags: &JobFlags, prefix: &'static str, work: W) -> AppResult<()>
where
    P: Serialize + Clone,
    T: Serialize + Clone + Send + 'static,
    W: FnOnce(&AtomicBool, &(dyn Fn(P) + Sync)) -> AppResult<T> + Send + 'static,
{
    if flags.running.swap(true, Ordering::SeqCst) {
        return Err(AppError::new(t(Msg::JobInProgress)));
    }
    flags.cancel.store(false, Ordering::SeqCst);

    let app = app.clone();
    let running = flags.running.clone();
    let cancel = flags.cancel.clone();

    std::thread::spawn(move || {
        crate::system::priority::enter_background_mode();
        let emit_progress = |progress: P| {
            let _ = app.emit(&format!("{prefix}://progress"), progress);
        };
        // Un error inesperado no debe dejar la tarea marcada como "corriendo" para siempre
        let outcome = catch_unwind(AssertUnwindSafe(|| work(&cancel, &emit_progress)))
            .unwrap_or_else(|_| Err(AppError::new(t(Msg::UnexpectedError))));
        match outcome {
            Ok(result) => {
                let _ = app.emit(&format!("{prefix}://done"), result);
            }
            Err(error) => {
                let _ = app.emit(&format!("{prefix}://error"), error);
            }
        }
        running.store(false, Ordering::SeqCst);
    });
    Ok(())
}
