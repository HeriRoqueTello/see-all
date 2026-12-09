use serde::Serialize;

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct TrashResult {
    pub trashed: Vec<String>,
    pub failed: Vec<String>,
}

/// Envía cada ruta a la Papelera de reciclaje. Nunca borra de forma permanente.
pub fn move_to_trash(paths: &[String]) -> TrashResult {
    let mut result = TrashResult { trashed: Vec::new(), failed: Vec::new() };
    for path in paths {
        match trash::delete(path) {
            Ok(()) => result.trashed.push(path.clone()),
            Err(_) => result.failed.push(path.clone()),
        }
    }
    result
}
