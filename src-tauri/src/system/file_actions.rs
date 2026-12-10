use super::is_protected;
use std::path::Path;
use serde::Serialize;

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct TrashResult {
    pub trashed: Vec<String>,
    pub failed: Vec<String>,
}

/// Envía las rutas a la Papelera en una sola operación de Windows. Nunca borra de forma permanente
/// y nunca toca carpetas protegidas del sistema.
pub fn move_to_trash(paths: &[String]) -> TrashResult {
    let (blocked, allowed): (Vec<String>, Vec<String>) =
        paths.iter().cloned().partition(|path| is_protected(Path::new(path)));
    let mut result = TrashResult { trashed: Vec::new(), failed: blocked };
    if allowed.is_empty() {
        return result;
    }

    if trash::delete_all(&allowed).is_ok() {
        result.trashed = allowed;
        return result;
    }
    // Si el lote falló, se reintenta uno por uno para saber cuáles no se pudieron
    for path in allowed {
        let moved = trash::delete(&path).is_ok() || !Path::new(&path).exists();
        if moved {
            result.trashed.push(path);
        } else {
            result.failed.push(path);
        }
    }
    result
}
