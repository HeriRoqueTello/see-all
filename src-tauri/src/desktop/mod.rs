//! Integración con el escritorio de Windows: bandeja, inicio automático,
//! menú contextual del Explorador, avisos y apertura desde la línea de comandos.

pub mod context_menu;
pub mod disk_monitor;
pub mod launch;
pub mod tray;

use crate::state::AppState;
use crate::watcher::sync_downloads_watcher;
use tauri::{AppHandle, Manager, WebviewWindow, WebviewWindowBuilder};
use tauri_plugin_autostart::ManagerExt as AutostartExt;
use tauri_plugin_notification::NotificationExt;

pub const MAIN_WINDOW: &str = "main";

/// Muestra la ventana principal (la crea si se había cerrado a la bandeja), la restaura y le da el foco.
pub fn show_main_window(app: &AppHandle) {
    let window = app.get_webview_window(MAIN_WINDOW).or_else(|| create_main_window(app));
    if let Some(window) = window {
        let _ = window.show();
        let _ = window.unminimize();
        let _ = window.set_focus();
    }
}

/// Crea la ventana principal con la configuración de `tauri.conf.json`.
fn create_main_window(app: &AppHandle) -> Option<WebviewWindow> {
    let config = app.config().app.windows.iter().find(|window| window.label == MAIN_WINDOW)?.clone();
    match WebviewWindowBuilder::from_config(app, &config).and_then(|builder| builder.build()) {
        Ok(window) => Some(window),
        Err(error) => {
            tracing::error!("no se pudo crear la ventana: {error}");
            None
        }
    }
}

/// Indica si la ventana principal está a la vista.
pub fn is_main_window_visible(app: &AppHandle) -> bool {
    app.get_webview_window(MAIN_WINDOW)
        .and_then(|window| window.is_visible().ok())
        .unwrap_or(false)
}

/// Muestra una notificación de Windows. Los errores se ignoran porque el aviso no es crítico.
pub fn notify(app: &AppHandle, title: &str, body: &str) {
    let _ = app.notification().builder().title(title).body(body).show();
}

/// Aplica los ajustes que tocan el sistema: inicio con Windows, menú contextual y vigilante de Descargas.
pub fn apply_system_settings(app: &AppHandle) {
    let settings = app.state::<AppState>().settings.read().clone();

    let autolaunch = app.autolaunch();
    if autolaunch.is_enabled().unwrap_or(false) != settings.start_with_windows {
        let result = if settings.start_with_windows { autolaunch.enable() } else { autolaunch.disable() };
        if let Err(error) = result {
            tracing::warn!("no se pudo cambiar el inicio con Windows: {error}");
        }
    }

    if let Err(error) = context_menu::set_enabled(settings.explorer_context_menu) {
        tracing::warn!("no se pudo cambiar el menú contextual: {error}");
    }

    sync_downloads_watcher(app);
}
