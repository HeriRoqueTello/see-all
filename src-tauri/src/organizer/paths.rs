use std::collections::HashSet;
use std::io;
use std::path::{Path, PathBuf};

/// Devuelve una ruta libre en `dir` para `name`. Si ya existe (en disco o reservada
/// por otro movimiento) agrega un sufijo: "foto (1).jpg", "foto (2).jpg"...
pub fn unique_destination(dir: &Path, name: &str, reserved: &HashSet<PathBuf>) -> PathBuf {
    let candidate = dir.join(name);
    if is_free(&candidate, reserved) {
        return candidate;
    }

    let (stem, extension) = split_name(name);
    (1..)
        .map(|n| dir.join(format!("{stem} ({n}){extension}")))
        .find(|path| is_free(path, reserved))
        .expect("siempre existe un nombre libre")
}

/// Crea `dir` y sus padres, y agrega a `created` las carpetas que no existían.
pub fn create_dir_tracked(dir: &Path, created: &mut Vec<PathBuf>) -> io::Result<()> {
    let missing: Vec<PathBuf> = dir
        .ancestors()
        .take_while(|ancestor| !ancestor.exists())
        .map(Path::to_path_buf)
        .collect();

    std::fs::create_dir_all(dir)?;
    created.extend(missing);
    Ok(())
}

/// Borra carpetas vacías empezando por las más profundas. Ignora las que tienen contenido.
pub fn remove_empty_dirs(dirs: &[PathBuf]) {
    let mut sorted: Vec<&PathBuf> = dirs.iter().collect();
    sorted.sort_by_key(|dir| std::cmp::Reverse(dir.components().count()));
    for dir in sorted {
        let _ = std::fs::remove_dir(dir);
    }
}

fn is_free(path: &Path, reserved: &HashSet<PathBuf>) -> bool {
    !path.exists() && !reserved.contains(path)
}

/// Separa "foto.final.jpg" en ("foto.final", ".jpg").
fn split_name(name: &str) -> (&str, &str) {
    match name.rfind('.') {
        Some(index) if index > 0 => name.split_at(index),
        _ => (name, ""),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn splits_name_and_extension() {
        assert_eq!(split_name("foto.jpg"), ("foto", ".jpg"));
        assert_eq!(split_name("archivo.tar.gz"), ("archivo.tar", ".gz"));
        assert_eq!(split_name(".gitignore"), (".gitignore", ""));
        assert_eq!(split_name("README"), ("README", ""));
    }

    #[test]
    fn adds_suffix_when_name_is_reserved() {
        let dir = std::env::temp_dir().join("see-all-test-unique");
        let mut reserved = HashSet::new();
        reserved.insert(dir.join("a.txt"));
        assert_eq!(unique_destination(&dir, "a.txt", &reserved), dir.join("a (1).txt"));
    }
}
