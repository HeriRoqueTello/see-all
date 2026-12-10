mod executor;
mod journal;
mod paths;
mod pending;
mod planner;
mod rules;

pub use executor::{execute, ExecutionResult};
pub use journal::{HistoryItem, Journal, UndoResult};
pub use pending::PendingOperation;
pub use paths::{remove_empty_dirs, unique_destination};
pub use planner::{plan, OrganizeRequest, Selection};
pub use rules::OrganizeRule;

use crate::model::Category;
use serde::{Deserialize, Serialize};

/// Nombre de la carpeta donde van las subcarpetas existentes, en el idioma actual.
pub fn folders_group() -> &'static str {
    crate::i18n::folders_group(crate::i18n::current())
}

#[derive(Clone, Default, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct OrganizeOptions {
    /// Agrega subcarpetas por año y mes, por ejemplo Imágenes/2026/12
    pub by_date: bool,
    /// Mueve también las subcarpetas existentes a "Carpetas"
    pub include_folders: bool,
    /// Ordena también los archivos que están dentro de subcarpetas
    pub recursive: bool,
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
    /// Subcarpeta de origen relativa a la carpeta ordenada ("" si estaba suelto)
    pub source_folder: String,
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

#[cfg(test)]
mod tests {
    use super::*;
    use std::fs;
    use std::path::{Path, PathBuf};

    /// Crea una carpeta temporal con archivos de distintos tipos.
    fn sample_folder(name: &str) -> PathBuf {
        let dir = std::env::temp_dir().join(format!("see-all-{name}-{}", std::process::id()));
        let _ = fs::remove_dir_all(&dir);
        fs::create_dir_all(dir.join("proyecto")).unwrap();
        for file in ["foto.jpg", "informe.pdf", "backup.zip", "pelicula.crdownload"] {
            fs::write(dir.join(file), b"contenido").unwrap();
        }
        // Un archivo que ya existe en el destino para forzar el renombre
        fs::create_dir_all(dir.join("Imágenes")).unwrap();
        fs::write(dir.join("Imágenes").join("foto.jpg"), b"previo").unwrap();
        dir
    }

    fn request(folder: &Path, include_folders: bool) -> OrganizeRequest {
        OrganizeRequest {
            folder: folder.to_string_lossy().into_owned(),
            options: OrganizeOptions { by_date: false, include_folders, recursive: false },
            selection: None,
        }
    }

    #[test]
    fn plans_moves_and_skips_partial_downloads() {
        let dir = sample_folder("plan");
        let plan = plan(&request(&dir, false), &[]).unwrap();

        let groups: Vec<&str> = plan.moves.iter().map(|m| m.group.as_str()).collect();
        assert_eq!(plan.moves.len(), 3);
        assert!(groups.contains(&"Imágenes") && groups.contains(&"Documentos") && groups.contains(&"Comprimidos"));
        assert_eq!(plan.skipped.len(), 1);
        assert_eq!(plan.skipped[0].name, "pelicula.crdownload");

        let photo = plan.moves.iter().find(|m| m.name == "foto.jpg").unwrap();
        assert!(photo.renamed);
        assert!(photo.to.ends_with("foto (1).jpg"));

        fs::remove_dir_all(dir).unwrap();
    }

    #[test]
    fn applies_and_undoes_everything() {
        let dir = sample_folder("apply");
        let journal_file = dir.join("journal.json");
        let plan = plan(&request(&dir, true), &[]).unwrap();
        let (result, entry) = execute(&plan, |_| {});

        assert_eq!(result.moved, 4);
        assert!(result.failed.is_empty());
        assert!(dir.join("Documentos").join("informe.pdf").exists());
        assert!(dir.join("Carpetas").join("proyecto").is_dir());
        assert!(!dir.join("informe.pdf").exists());

        let mut journal = Journal::load(journal_file.clone());
        journal.record(entry).unwrap();
        let undo = journal.undo(&result.journal_id).unwrap();

        assert_eq!(undo.restored, 4);
        assert!(dir.join("informe.pdf").exists());
        assert!(dir.join("proyecto").is_dir());
        assert!(!dir.join("Documentos").exists());
        assert!(!dir.join("Carpetas").exists());
        // La carpeta Imágenes ya existía antes, así que se conserva con su archivo
        assert!(dir.join("Imágenes").join("foto.jpg").exists());

        // El historial sobrevive al recargarlo desde disco
        let reloaded = Journal::load(journal_file);
        assert!(reloaded.history()[0].undone);

        fs::remove_dir_all(dir).unwrap();
    }

    #[test]
    fn applies_rules_and_includes_subfolders() {
        let dir = sample_folder("rules");
        fs::write(dir.join("proyecto").join("factura-marzo.pdf"), b"x").unwrap();
        let invoices = OrganizeRule {
            id: "1".into(),
            enabled: true,
            folder: "Facturas".into(),
            contains: "factura".into(),
            extensions: vec!["pdf".into()],
        };
        let mut request = request(&dir, false);
        request.options.recursive = true;

        let plan = plan(&request, &[invoices]).unwrap();
        let invoice = plan.moves.iter().find(|m| m.name == "factura-marzo.pdf").unwrap();
        assert_eq!(invoice.group, "Facturas");
        assert_eq!(invoice.source_folder, "proyecto");
        // Lo que ya estaba en una carpeta de tipo no se vuelve a mover
        assert!(!plan.moves.iter().any(|m| m.from.contains("Imágenes")));

        fs::remove_dir_all(dir).unwrap();
    }
}
