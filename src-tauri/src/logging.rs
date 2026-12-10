//! Registro de lo que pasa en el motor, para entender errores que el usuario reporta.

use std::path::Path;
use std::sync::OnceLock;
use tracing_appender::non_blocking::WorkerGuard;
use tracing_appender::rolling::{Builder, Rotation};

/// Días de logs que se conservan: la app de limpieza no debe dejar basura propia.
const MAX_LOG_FILES: usize = 5;

/// Mantiene vivo el escritor en segundo plano mientras la app esté abierta.
static GUARD: OnceLock<WorkerGuard> = OnceLock::new();

/// Escribe un log diario en `<datos de la app>/logs` y registra los errores inesperados.
pub fn init(data_dir: &Path) {
    let appender = Builder::new()
        .rotation(Rotation::DAILY)
        .filename_prefix("see-all")
        .filename_suffix("log")
        .max_log_files(MAX_LOG_FILES)
        .build(data_dir.join("logs"));
    let Ok(appender) = appender else { return };

    let (writer, guard) = tracing_appender::non_blocking(appender);
    let installed = tracing_subscriber::fmt()
        .with_writer(writer)
        .with_ansi(false)
        .with_max_level(tracing::Level::INFO)
        .try_init()
        .is_ok();
    if installed {
        let _ = GUARD.set(guard);
        log_panics();
    }
}

/// Deja en el log cada error inesperado con el lugar donde ocurrió.
fn log_panics() {
    let default_hook = std::panic::take_hook();
    std::panic::set_hook(Box::new(move |info| {
        tracing::error!("error inesperado: {info}");
        default_hook(info);
    }));
}
