//! Carpetas que See All nunca borra, mueve, renombra ni ordena, aunque una regla o la interfaz lo pidan.

use std::path::Path;

/// Carpetas del sistema que se protegen junto con todo su contenido.
const PROTECTED_TREES_ENV: [&str; 5] = ["SystemRoot", "ProgramFiles", "ProgramFiles(x86)", "ProgramW6432", "ProgramData"];
/// Carpetas especiales que existen en la raíz de cada disco.
const PROTECTED_ROOT_FOLDERS: [&str; 4] = ["system volume information", "$recycle.bin", "recovery", "windows"];

/// Indica si tocar esta ruta podría romper Windows o los programas instalados.
pub fn is_protected(path: &Path) -> bool {
    let normalized = normalize(path);
    if normalized.is_empty() || is_drive_root(&normalized) {
        return true;
    }

    let inside_system_tree = PROTECTED_TREES_ENV
        .iter()
        .filter_map(|var| std::env::var(var).ok())
        .map(|dir| normalize(Path::new(&dir)))
        .any(|dir| !dir.is_empty() && is_same_or_inside(&normalized, &dir));
    if inside_system_tree {
        return true;
    }

    let mut parts = normalized.split('\\');
    let _drive = parts.next();
    let first_folder = parts.next().unwrap_or_default();
    if PROTECTED_ROOT_FOLDERS.contains(&first_folder) {
        return true;
    }

    // La carpeta del usuario y la que contiene a todos los usuarios, pero no lo que tienen adentro
    let profile = std::env::var("USERPROFILE").map(|dir| normalize(Path::new(&dir))).unwrap_or_default();
    let users_root = profile.rsplit_once('\\').map(|(parent, _)| parent.to_owned()).unwrap_or_default();
    normalized == profile || normalized == users_root
}

/// Ruta en minúsculas, con barras invertidas y sin barra final.
fn normalize(path: &Path) -> String {
    path.to_string_lossy().replace('/', "\\").trim_end_matches('\\').to_lowercase()
}

/// `c:` o `c:\` (ya sin barra final).
fn is_drive_root(normalized: &str) -> bool {
    normalized.len() == 2 && normalized.ends_with(':')
}

fn is_same_or_inside(path: &str, folder: &str) -> bool {
    path == folder || path.strip_prefix(folder).is_some_and(|rest| rest.starts_with('\\'))
}

#[cfg(all(test, windows))]
mod tests {
    use super::*;

    #[test]
    fn protects_system_folders_but_not_user_files() {
        let profile = std::env::var("USERPROFILE").unwrap();
        assert!(is_protected(Path::new("C:\\")));
        assert!(is_protected(Path::new("C:\\Windows\\System32\\drivers")));
        assert!(is_protected(Path::new("C:\\Program Files\\App")));
        assert!(is_protected(Path::new("D:\\System Volume Information")));
        assert!(is_protected(Path::new(&profile)));

        assert!(!is_protected(Path::new(&format!("{profile}\\Downloads\\foto.jpg"))));
        assert!(!is_protected(Path::new("D:\\Juegos\\viejo.zip")));
        assert!(!is_protected(Path::new("C:\\Windowsito\\a.txt")));
    }
}
