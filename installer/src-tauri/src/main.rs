// Evita que se abra una consola extra en Windows en modo release.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod install;

use install::{default_install_dir, find_main_exe, run_install, InstallerInfo};
use std::path::PathBuf;
use tauri::AppHandle;

/// Versión y carpeta sugerida para mostrar en la pantalla de bienvenida.
#[tauri::command]
fn installer_info() -> InstallerInfo {
    let dir = default_install_dir();
    InstallerInfo {
        version: env!("SEE_ALL_VERSION").to_owned(),
        already_installed: find_main_exe(&dir).is_some(),
        default_dir: dir.to_string_lossy().into_owned(),
    }
}

/// Instala en segundo plano. El avance llega por los eventos `install://progress`, `install://done` y `install://error`.
#[tauri::command]
fn start_install(app: AppHandle, dir: String) {
    std::thread::spawn(move || run_install(&app, PathBuf::from(dir)));
}

/// Abre la app recién instalada.
#[tauri::command]
fn launch_app(dir: String) -> Result<(), String> {
    let exe = find_main_exe(&PathBuf::from(dir)).ok_or("No se encontró See All instalado")?;
    std::process::Command::new(exe).spawn().map_err(|error| error.to_string())?;
    Ok(())
}

fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .invoke_handler(tauri::generate_handler![installer_info, start_install, launch_app])
        .run(tauri::generate_context!())
        .expect("no se pudo iniciar el instalador");
}
