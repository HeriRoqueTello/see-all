use crate::error::AppResult;
use serde::{Deserialize, Serialize};
use std::fs;
use std::path::Path;

#[derive(Clone, Copy, Default, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Theme {
    #[default]
    Dark,
    Light,
}

/// Preferencias del usuario, guardadas en settings.json.
#[derive(Clone, Default, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct Settings {
    pub theme: Theme,
    /// Carpetas que el escaneo no recorre
    pub excluded_paths: Vec<String>,
    /// Ordena cada archivo nuevo de Descargas apenas termina de bajarse
    pub auto_organize_downloads: bool,
    /// Usar subcarpetas por fecha al ordenar automáticamente
    pub organize_by_date: bool,
}

impl Settings {
    /// Carga las preferencias; si no existen o están dañadas usa los valores por defecto.
    pub fn load(file: &Path) -> Self {
        fs::read_to_string(file)
            .ok()
            .and_then(|content| serde_json::from_str(&content).ok())
            .unwrap_or_default()
    }

    pub fn save(&self, file: &Path) -> AppResult<()> {
        if let Some(parent) = file.parent() {
            fs::create_dir_all(parent)?;
        }
        fs::write(file, serde_json::to_string_pretty(self)?)?;
        Ok(())
    }
}
