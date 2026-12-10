use super::executor::{move_one, FailedMove};
use super::paths::remove_empty_dirs;
use crate::error::{AppError, AppResult};
use crate::i18n::{t, Msg};
use serde::{Deserialize, Serialize};
use std::fs;
use std::path::{Path, PathBuf};

const MAX_ENTRIES: usize = 50;
/// Registro de la operación en curso, junto al historial.
const PENDING_FILE: &str = "organize-in-progress.jsonl";

#[derive(Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct MoveRecord {
    pub from: String,
    pub to: String,
}

/// Una operación de "Ordenar" ya aplicada.
#[derive(Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct JournalEntry {
    pub id: String,
    pub folder: String,
    pub created_at: i64,
    pub moves: Vec<MoveRecord>,
    pub created_dirs: Vec<String>,
    pub undone: bool,
}

impl JournalEntry {
    /// Pares (origen, destino) de cada archivo movido.
    pub fn move_pairs(&self) -> Vec<(String, String)> {
        self.moves.iter().map(|record| (record.from.clone(), record.to.clone())).collect()
    }
}

/// Versión resumida para mostrar en el historial.
#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct HistoryItem {
    pub id: String,
    pub folder: String,
    pub created_at: i64,
    pub moved: usize,
    pub undone: bool,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct UndoResult {
    pub restored: usize,
    pub failed: Vec<FailedMove>,
    /// Movimientos hechos al deshacer (ruta actual, ruta original), para actualizar el índice
    #[serde(skip)]
    pub moves: Vec<(String, String)>,
}

/// Historial de operaciones guardado en un archivo JSON.
pub struct Journal {
    file: PathBuf,
    entries: Vec<JournalEntry>,
}

impl Journal {
    /// Carga el historial; si el archivo no existe o está dañado empieza vacío.
    pub fn load(file: PathBuf) -> Self {
        let entries = fs::read_to_string(&file)
            .ok()
            .and_then(|content| serde_json::from_str(&content).ok())
            .unwrap_or_default();
        let mut journal = Self { file, entries };
        journal.recover_interrupted();
        journal
    }

    /// Archivo donde se anota la operación que se está ejecutando.
    pub fn pending_file(&self) -> PathBuf {
        self.file.with_file_name(PENDING_FILE)
    }

    /// Si la última operación se cortó a mitad, la suma al historial para poder deshacerla.
    fn recover_interrupted(&mut self) {
        let id = format!("{}-recuperada", crate::model::now_unix_seconds());
        if let Some(entry) = super::pending::recover(&self.pending_file(), id) {
            tracing::warn!("se recuperó una operación de Ordenar interrumpida con {} archivos", entry.moves.len());
            if let Err(error) = self.record(entry) {
                tracing::error!("no se pudo guardar la operación recuperada: {error:?}");
            }
        }
    }

    pub fn history(&self) -> Vec<HistoryItem> {
        self.entries
            .iter()
            .rev()
            .map(|entry| HistoryItem {
                id: entry.id.clone(),
                folder: entry.folder.clone(),
                created_at: entry.created_at,
                moved: entry.moves.len(),
                undone: entry.undone,
            })
            .collect()
    }

    pub fn record(&mut self, entry: JournalEntry) -> AppResult<()> {
        if entry.moves.is_empty() {
            return Ok(());
        }
        self.entries.push(entry);
        if self.entries.len() > MAX_ENTRIES {
            let excess = self.entries.len() - MAX_ENTRIES;
            self.entries.drain(..excess);
        }
        self.save()
    }

    /// Devuelve cada archivo a su lugar original y borra las carpetas que quedaron vacías.
    pub fn undo(&mut self, id: &str) -> AppResult<UndoResult> {
        let entry = self
            .entries
            .iter_mut()
            .find(|entry| entry.id == id)
            .ok_or_else(|| AppError::new(t(Msg::OperationNotFound)))?;

        if entry.undone {
            return Err(AppError::new(t(Msg::AlreadyUndone)));
        }

        let mut moves = Vec::new();
        let mut failed = Vec::new();
        let mut recreated_dirs = Vec::new();

        for record in entry.moves.iter().rev() {
            let current = Path::new(&record.to);
            if !current.exists() {
                failed.push(FailedMove {
                    path: record.to.clone(),
                    error: t(Msg::FileNotInDestination).to_owned(),
                });
                continue;
            }
            match move_one(current, Path::new(&record.from), &mut recreated_dirs) {
                Ok(original) => moves.push((record.to.clone(), original.to_string_lossy().into_owned())),
                Err(error) => failed.push(FailedMove { path: record.to.clone(), error }),
            }
        }

        let created: Vec<PathBuf> = entry.created_dirs.iter().map(PathBuf::from).collect();
        remove_empty_dirs(&created);
        entry.undone = true;
        self.save()?;

        Ok(UndoResult { restored: moves.len(), failed, moves })
    }

    fn save(&self) -> AppResult<()> {
        if let Some(parent) = self.file.parent() {
            fs::create_dir_all(parent)?;
        }
        fs::write(&self.file, serde_json::to_string_pretty(&self.entries)?)?;
        Ok(())
    }
}
