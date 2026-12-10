use std::path::PathBuf;

/// Busca el instalador NSIS de la app principal (ya compilado) para meterlo dentro de este ejecutable.
fn main() {
    let app_dir = PathBuf::from("../../src-tauri");
    let config = std::fs::read_to_string(app_dir.join("tauri.conf.json")).expect("no se encontró tauri.conf.json de la app");
    let version = config
        .lines()
        .find_map(|line| line.trim().strip_prefix("\"version\": \""))
        .and_then(|rest| rest.split('"').next())
        .expect("tauri.conf.json no tiene versión");

    let setup = app_dir
        .join("target/release/bundle/nsis")
        .join(format!("See All_{version}_x64-setup.exe"));
    let setup = setup
        .canonicalize()
        .unwrap_or_else(|_| panic!("Primero compila la app principal con `pnpm tauri build`. Falta {}", setup.display()));

    println!("cargo:rustc-env=SEE_ALL_SETUP={}", setup.display());
    println!("cargo:rustc-env=SEE_ALL_VERSION={version}");
    println!("cargo:rerun-if-changed={}", setup.display());
    tauri_build::build()
}
