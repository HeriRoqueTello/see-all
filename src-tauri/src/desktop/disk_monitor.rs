use super::notify;
use crate::i18n;
use crate::state::AppState;
use crate::system::list_drives;
use std::collections::HashSet;
use std::time::Duration;
use tauri::{AppHandle, Manager};

const CHECK_INTERVAL: Duration = Duration::from_secs(30 * 60);
/// Espera antes de la primera revisión para no sumar trabajo mientras Windows arranca.
const STARTUP_DELAY: Duration = Duration::from_secs(60);
const GB: f64 = 1024.0 * 1024.0 * 1024.0;

/// Revisa los discos un minuto después de iniciar y cada 30 minutos. Avisa una vez por disco cuando pasa el límite.
pub fn start(app: &AppHandle) {
    let app = app.clone();
    std::thread::spawn(move || {
        crate::system::priority::enter_background_mode();
        std::thread::sleep(STARTUP_DELAY);
        let mut alerted: HashSet<String> = HashSet::new();
        loop {
            check(&app, &mut alerted);
            std::thread::sleep(CHECK_INTERVAL);
        }
    });
}

fn check(app: &AppHandle, alerted: &mut HashSet<String>) {
    let state = app.state::<AppState>();
    let (enabled, limit) = {
        let settings = state.settings.read();
        (settings.disk_alerts, f64::from(settings.disk_alert_percent) / 100.0)
    };
    if !enabled {
        return;
    }

    for drive in list_drives().into_iter().filter(|drive| !drive.removable && drive.total_bytes > 0) {
        let used = 1.0 - drive.free_bytes as f64 / drive.total_bytes as f64;
        if used < limit {
            // Si se liberó espacio, puede volver a avisar más adelante
            alerted.remove(&drive.mount_point);
            continue;
        }
        if alerted.insert(drive.mount_point.clone()) {
            let (title, body) = i18n::disk_full(&drive.mount_point, drive.free_bytes as f64 / GB, used * 100.0);
            notify(app, &title, &body);
        }
    }
}
