mod executor;
mod journal;
mod paths;
mod planner;

pub use executor::{execute, ExecutionResult};
pub use journal::{HistoryItem, Journal, UndoResult};
pub use planner::{plan, OrganizeRequest};

use crate::model::Category;
use serde::{Deserialize, Serialize};

/// Nombre de la carpeta donde van las subcarpetas existentes.
pub const FOLDERS_GROUP: &str = "Carpetas";

#[derive(Clone, Default, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct OrganizeOptions {
    /// Agrega subcarpetas por año y mes, por ejemplo Imágenes/2026/12
    pub by_date: bool,
    /// Mueve también las subcarpetas existentes a "Carpetas"
    pub include_folders: bool,
}

/// Un movimiento planificado de un archivo o carpeta.
#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct PlannedMove {
    pub from: String,
    pub to: String,
    pub name: String,
    pub group: String,
    pub relative_destination: String,
    pub category: Option<Category>,
    pub size: u64,
    pub modified: i64,
    pub is_dir: bool,
    pub renamed: bool,
}

/// Algo que no se va a mover y por qué.
#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct SkippedItem {
    pub name: String,
    pub reason: String,
}

/// Totales por carpeta destino.
#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct GroupStat {
    pub name: String,
    pub category: Option<Category>,
    pub count: u64,
    pub bytes: u64,
}

#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct OrganizePlan {
    pub folder: String,
    pub moves: Vec<PlannedMove>,
    pub skipped: Vec<SkippedItem>,
    pub groups: Vec<GroupStat>,
}
