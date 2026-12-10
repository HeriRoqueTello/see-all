use super::journal::{JournalEntry, MoveRecord};
use super::paths::{create_dir_tracked, unique_destination};
use super::OrganizePlan;
use crate::i18n::{t, Msg};
use crate::model::now_unix_seconds;
use serde::Serialize;
use std::collections::HashSet;
use std::fs;
use std::path::{Path, PathBuf};

#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct FailedMove {
    pub path: String,
    pub error: String,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ExecutionResult {
    pub journal_id: String,
    pub moved: usize,
    pub failed: Vec<FailedMove>,
    /// Pares (origen, destino final) de lo que se movió
    #[serde(skip)]
    pub moves: Vec<(String, String)>,
}

/// Mueve los archivos del plan y devuelve el registro para poder deshacer. `on_moved` recibe cada
/// archivo apenas se mueve, para anotarlo en el registro de la operación en curso.
pub fn execute(plan: &OrganizePlan, mut on_moved: impl FnMut(&MoveRecord)) -> (ExecutionResult, JournalEntry) {
    let mut created_dirs = Vec::new();
    let mut records = Vec::new();
    let mut failed = Vec::new();

    for planned in &plan.moves {
        match move_one(Path::new(&planned.from), Path::new(&planned.to), &mut created_dirs) {
            Ok(final_path) => {
                let record = MoveRecord { from: planned.from.clone(), to: final_path.to_string_lossy().into_owned() };
                on_moved(&record);
                records.push(record);
            }
            Err(error) => failed.push(FailedMove { path: planned.from.clone(), error }),
        }
    }

    let journal_entry = JournalEntry {
        id: now_unix_millis().to_string(),
        folder: plan.folder.clone(),
        created_at: now_unix_seconds(),
        moves: records,
        created_dirs: created_dirs
            .iter()
            .map(|dir| dir.to_string_lossy().into_owned())
            .collect(),
        undone: false,
    };

    let result = ExecutionResult {
        journal_id: journal_entry.id.clone(),
        moved: journal_entry.moves.len(),
        moves: journal_entry.move_pairs(),
        failed,
    };
    (result, journal_entry)
}

/// Mueve un archivo. Si el destino se ocupó desde la vista previa, busca otro nombre libre.
pub fn move_one(from: &Path, to: &Path, created_dirs: &mut Vec<PathBuf>) -> Result<PathBuf, String> {
    let parent = to.parent().ok_or(t(Msg::InvalidPath))?;
    let name = to
        .file_name()
        .ok_or(t(Msg::InvalidPath))?
        .to_string_lossy()
        .into_owned();

    create_dir_tracked(parent, created_dirs).map_err(|e| e.to_string())?;
    let destination = unique_destination(parent, &name, &HashSet::new());

    fs::rename(from, &destination).map_err(|error| describe_io_error(&error))?;
    Ok(destination)
}

fn describe_io_error(error: &std::io::Error) -> String {
    match error.raw_os_error() {
        Some(32) => t(Msg::FileInUse).to_owned(),
        Some(5) => t(Msg::AccessDenied).to_owned(),
        Some(17) => t(Msg::DifferentDrive).to_owned(),
        _ => error.to_string(),
    }
}

fn now_unix_millis() -> u128 {
    std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .map(|d| d.as_millis())
        .unwrap_or(0)
}
