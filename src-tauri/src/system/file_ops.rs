use crate::error::{AppError, AppResult};
use crate::organizer::unique_destination;
use serde::Serialize;
use std::collections::HashSet;
use std::fs;
use std::io;
use std::path::{Path, PathBuf};

/// Código de Windows cuando se intenta renombrar entre discos distintos.
const ERROR_NOT_SAME_DEVICE: i32 = 17;
/// Caracteres que Windows no acepta en nombres de archivo.
const INVALID_NAME_CHARS: [char; 9] = ['<', '>', ':', '"', '/', '\\', '|', '?', '*'];

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct MoveFailure {
    pub path: String,
    pub error: String,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct MoveResult {
    pub moved: usize,
    pub failed: Vec<MoveFailure>,
    /// Pares (origen, destino) para actualizar el índice
    #[serde(skip)]
    pub pairs: Vec<(String, String)>,
}

/// Mueve archivos o carpetas a `destination`. Entre discos distintos copia y luego borra el original.
pub fn move_paths(paths: &[String], destination: &Path) -> AppResult<MoveResult> {
    if !destination.is_dir() {
        return Err(AppError::new("La carpeta destino no existe"));
    }

    let mut result = MoveResult { moved: 0, failed: Vec::new(), pairs: Vec::new() };
    for path in paths {
        let source = Path::new(path);
        let outcome = source
            .file_name()
            .ok_or_else(|| io::Error::other("Ruta inválida"))
            .and_then(|name| {
                let target = unique_destination(destination, &name.to_string_lossy(), &HashSet::new());
                move_one(source, &target).map(|_| target)
            });

        match outcome {
            Ok(target) => {
                result.moved += 1;
                result.pairs.push((path.clone(), target.to_string_lossy().into_owned()));
            }
            Err(error) => result.failed.push(MoveFailure { path: path.clone(), error: error.to_string() }),
        }
    }
    Ok(result)
}

/// Cambia el nombre de un archivo o carpeta sin moverlo de lugar. Devuelve la ruta nueva.
pub fn rename_path(path: &Path, new_name: &str) -> AppResult<PathBuf> {
    let new_name = new_name.trim();
    if new_name.is_empty() || new_name.contains(INVALID_NAME_CHARS) {
        return Err(AppError::new("El nombre no puede estar vacío ni tener < > : \" / \\ | ? *"));
    }
    let parent = path.parent().ok_or_else(|| AppError::new("Ruta inválida"))?;
    let target = parent.join(new_name);
    // Permite cambiar solo mayúsculas y minúsculas del mismo nombre
    let same_file = target.to_string_lossy().eq_ignore_ascii_case(&path.to_string_lossy());
    if target.exists() && !same_file {
        return Err(AppError::new("Ya existe algo con ese nombre en la carpeta"));
    }
    fs::rename(path, &target)?;
    Ok(target)
}

fn move_one(source: &Path, target: &Path) -> io::Result<()> {
    match fs::rename(source, target) {
        Err(error) if error.raw_os_error() == Some(ERROR_NOT_SAME_DEVICE) => copy_then_delete(source, target),
        other => other,
    }
}

/// Copia todo al otro disco y recién después borra el original.
fn copy_then_delete(source: &Path, target: &Path) -> io::Result<()> {
    if source.is_dir() {
        copy_dir(source, target)?;
        fs::remove_dir_all(source)
    } else {
        fs::copy(source, target)?;
        fs::remove_file(source)
    }
}

fn copy_dir(source: &Path, target: &Path) -> io::Result<()> {
    fs::create_dir_all(target)?;
    for entry in fs::read_dir(source)? {
        let entry = entry?;
        let destination = target.join(entry.file_name());
        if entry.file_type()?.is_dir() {
            copy_dir(&entry.path(), &destination)?;
        } else {
            fs::copy(entry.path(), destination)?;
        }
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn moves_and_renames_files() {
        let root = std::env::temp_dir().join(format!("see-all-ops-{}", std::process::id()));
        let _ = fs::remove_dir_all(&root);
        fs::create_dir_all(root.join("destino")).unwrap();
        fs::write(root.join("a.txt"), b"a").unwrap();
        fs::write(root.join("destino").join("a.txt"), b"ya estaba").unwrap();

        let result = move_paths(&[root.join("a.txt").to_string_lossy().into_owned()], &root.join("destino")).unwrap();
        assert_eq!(result.moved, 1);
        assert!(root.join("destino").join("a (1).txt").exists());

        let renamed = rename_path(&root.join("destino").join("a (1).txt"), "b.txt").unwrap();
        assert!(renamed.ends_with("b.txt") && renamed.exists());
        assert!(rename_path(&renamed, "mal:nombre").is_err());

        fs::remove_dir_all(root).unwrap();
    }
}
