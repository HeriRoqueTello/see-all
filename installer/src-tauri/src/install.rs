use serde::Serialize;
use std::path::{Path, PathBuf};
use std::process::Command;
use std::time::Duration;
use tauri::{AppHandle, Emitter};

/// Instalador oficial (NSIS) de la app, embebido al compilar.
const SETUP_BYTES: &[u8] = include_bytes!(env!("SEE_ALL_SETUP"));
const MAIN_EXE: &str = "see-all.exe";
const TICK: Duration = Duration::from_millis(120);

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct InstallerInfo {
    pub version: String,
    pub default_dir: String,
    pub already_installed: bool,
}

#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase")]
struct InstallProgress {
    /// Entre 0 y 1
    percent: f64,
    /// Identificador de la etapa; la interfaz lo traduce
    step: &'static str,
}

/// Carpeta por defecto del instalador NSIS para el usuario actual.
pub fn default_install_dir() -> PathBuf {
    let base = std::env::var("LOCALAPPDATA").map(PathBuf::from).unwrap_or_else(|_| std::env::temp_dir());
    base.join("See All")
}

pub fn find_main_exe(dir: &Path) -> Option<PathBuf> {
    let exe = dir.join(MAIN_EXE);
    exe.is_file().then_some(exe)
}

/// Escribe el instalador embebido, lo ejecuta en modo silencioso y emite el avance.
/// Los errores van como código ("prepare:detalle", "start:detalle", "incomplete") para que la interfaz los traduzca.
/// NSIS no informa progreso en modo silencioso, así que el porcentaje avanza por etapas y por tiempo.
pub fn run_install(app: &AppHandle, dir: PathBuf) {
    match install(app, &dir) {
        Ok(()) => {
            let _ = app.emit("install://done", dir.to_string_lossy().into_owned());
        }
        Err(error) => {
            let _ = app.emit("install://error", error);
        }
    }
}

fn install(app: &AppHandle, dir: &Path) -> Result<(), String> {
    let progress = |percent: f64, step: &'static str| {
        let _ = app.emit("install://progress", InstallProgress { percent, step });
    };

    progress(0.05, "preparing");
    let setup = std::env::temp_dir().join(format!("see-all-setup-{}.exe", std::process::id()));
    std::fs::write(&setup, SETUP_BYTES).map_err(|error| format!("prepare:{error}"))?;

    progress(0.15, "installing");
    // NSIS pide /D al final y sin comillas, aunque la ruta tenga espacios
    let mut child = Command::new(&setup)
        .arg("/S")
        .arg(format!("/D={}", dir.display()))
        .spawn()
        .map_err(|error| format!("start:{error}"))?;

    let mut percent: f64 = 0.15;
    let status = loop {
        if let Some(status) = child.try_wait().map_err(|error| error.to_string())? {
            break status;
        }
        // Se acerca al 90% cada vez más lento mientras NSIS trabaja
        percent += (0.9 - percent) * 0.04;
        progress(percent, "installing");
        std::thread::sleep(TICK);
    };
    let _ = std::fs::remove_file(&setup);

    if !status.success() || find_main_exe(dir).is_none() {
        return Err("incomplete".into());
    }

    progress(0.96, "shortcuts");
    std::thread::sleep(Duration::from_millis(400));
    progress(1.0, "done");
    Ok(())
}
