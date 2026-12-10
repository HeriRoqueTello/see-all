use rayon::prelude::*;
use serde::Serialize;
use std::fs;
use std::collections::HashSet;
use std::path::{Path, PathBuf};
use sysinfo::{ProcessesToUpdate, System};

/// Una carpeta de caché de una aplicación conocida.
#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct AppCache {
    pub app: String,
    pub path: String,
    pub size: u64,
    pub files: u64,
    /// La aplicación está abierta: limpiar su caché ahora puede fallar o dañar sus datos
    pub running: bool,
}

/// Proceso de cada aplicación, para saber si está abierta antes de limpiar su caché.
const APP_PROCESSES: [(&str, &str); 8] = [
    ("Google Chrome", "chrome.exe"),
    ("Microsoft Edge", "msedge.exe"),
    ("Brave", "brave.exe"),
    ("Firefox", "firefox.exe"),
    ("Discord", "discord.exe"),
    ("Slack", "slack.exe"),
    ("Visual Studio Code", "code.exe"),
    ("Spotify", "spotify.exe"),
];

/// Dónde guarda caché cada aplicación. `*` significa "cada perfil" (cada subcarpeta).
const CACHE_LOCATIONS: [(&str, &str, &str); 22] = [
    ("Google Chrome", "LOCALAPPDATA", r"Google\Chrome\User Data\*\Cache"),
    ("Google Chrome", "LOCALAPPDATA", r"Google\Chrome\User Data\*\Code Cache"),
    ("Google Chrome", "LOCALAPPDATA", r"Google\Chrome\User Data\*\GPUCache"),
    ("Microsoft Edge", "LOCALAPPDATA", r"Microsoft\Edge\User Data\*\Cache"),
    ("Microsoft Edge", "LOCALAPPDATA", r"Microsoft\Edge\User Data\*\Code Cache"),
    ("Microsoft Edge", "LOCALAPPDATA", r"Microsoft\Edge\User Data\*\GPUCache"),
    ("Brave", "LOCALAPPDATA", r"BraveSoftware\Brave-Browser\User Data\*\Cache"),
    ("Brave", "LOCALAPPDATA", r"BraveSoftware\Brave-Browser\User Data\*\Code Cache"),
    ("Firefox", "LOCALAPPDATA", r"Mozilla\Firefox\Profiles\*\cache2"),
    ("Discord", "APPDATA", r"discord\Cache"),
    ("Discord", "APPDATA", r"discord\Code Cache"),
    ("Slack", "APPDATA", r"Slack\Cache"),
    ("Visual Studio Code", "APPDATA", r"Code\Cache"),
    ("Visual Studio Code", "APPDATA", r"Code\CachedData"),
    ("Spotify", "LOCALAPPDATA", r"Spotify\Data"),
    ("npm", "LOCALAPPDATA", r"npm-cache"),
    ("Yarn", "LOCALAPPDATA", r"Yarn\Cache"),
    ("pip", "LOCALAPPDATA", r"pip\Cache"),
    ("Cargo", "USERPROFILE", r".cargo\registry\cache"),
    ("DirectX (sombreadores)", "LOCALAPPDATA", r"D3DSCache"),
    ("NVIDIA (sombreadores)", "LOCALAPPDATA", r"NVIDIA\DXCache"),
    ("NVIDIA (sombreadores)", "LOCALAPPDATA", r"NVIDIA\GLCache"),
];

/// Busca las cachés que existen en este equipo y mide cuánto ocupan.
pub fn find_app_caches() -> Vec<AppCache> {
    let running = running_apps();
    let mut caches: Vec<AppCache> = CACHE_LOCATIONS
        .par_iter()
        .flat_map_iter(|(app, base_var, pattern)| {
            let base = std::env::var(base_var).map(PathBuf::from).ok();
            base.map(|base| expand(&base, pattern)).unwrap_or_default().into_iter().map(move |path| (app, path))
        })
        .map(|(app, path)| {
            let (size, files) = folder_size(&path);
            AppCache {
                app: (*app).to_owned(),
                path: path.to_string_lossy().into_owned(),
                size,
                files,
                running: running.contains(*app),
            }
        })
        .filter(|cache| cache.size > 0)
        .collect();

    caches.sort_unstable_by(|a, b| b.size.cmp(&a.size));
    caches
}

/// Aplicaciones conocidas que están abiertas en este momento.
fn running_apps() -> HashSet<&'static str> {
    let mut system = System::new();
    system.refresh_processes(ProcessesToUpdate::All, true);
    let processes: HashSet<String> = system
        .processes()
        .values()
        .map(|process| process.name().to_string_lossy().to_lowercase())
        .collect();
    APP_PROCESSES
        .iter()
        .filter(|(_, exe)| processes.contains(*exe))
        .map(|(app, _)| *app)
        .collect()
}

/// Resuelve un patrón con `*` (un nivel de subcarpetas) a las rutas que existen.
fn expand(base: &Path, pattern: &str) -> Vec<PathBuf> {
    let mut current = vec![base.to_path_buf()];
    for part in pattern.split('\\') {
        current = current
            .into_iter()
            .flat_map(|dir| -> Vec<PathBuf> {
                if part == "*" {
                    fs::read_dir(&dir)
                        .map(|entries| entries.flatten().map(|e| e.path()).filter(|p| p.is_dir()).collect())
                        .unwrap_or_default()
                } else {
                    vec![dir.join(part)]
                }
            })
            .collect();
    }
    current.into_iter().filter(|path| path.is_dir()).collect()
}

/// Tamaño total y cantidad de archivos de una carpeta, recorriendo subcarpetas en paralelo.
pub fn folder_size(path: &Path) -> (u64, u64) {
    let Ok(entries) = fs::read_dir(path) else { return (0, 0) };
    let entries: Vec<_> = entries.flatten().collect();

    entries
        .par_iter()
        .map(|entry| match entry.file_type() {
            Ok(kind) if kind.is_dir() && !kind.is_symlink() => folder_size(&entry.path()),
            Ok(kind) if kind.is_file() => (entry.metadata().map(|m| m.len()).unwrap_or(0), 1),
            _ => (0, 0),
        })
        .reduce(|| (0, 0), |a, b| (a.0 + b.0, a.1 + b.1))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn expands_profile_patterns() {
        let base = std::env::temp_dir().join(format!("see-all-cache-{}", std::process::id()));
        let _ = fs::remove_dir_all(&base);
        fs::create_dir_all(base.join("User Data").join("Default").join("Cache")).unwrap();
        fs::create_dir_all(base.join("User Data").join("Profile 1").join("Cache")).unwrap();
        fs::write(base.join("User Data").join("Default").join("Cache").join("x"), vec![0u8; 10]).unwrap();

        let found = expand(&base, r"User Data\*\Cache");
        assert_eq!(found.len(), 2);
        assert_eq!(folder_size(&base), (10, 1));

        fs::remove_dir_all(base).unwrap();
    }
}
