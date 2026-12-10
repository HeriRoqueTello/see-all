use crate::error::AppResult;
use crate::organizer::OrganizeRule;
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
#[derive(Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct Settings {
    pub theme: Theme,
    /// "es", "en" o "pt". Vacío hasta que la interfaz detecta el idioma del sistema
    pub language: String,
    /// Carpetas que el escaneo no recorre
    pub excluded_paths: Vec<String>,
    /// Ordena cada archivo nuevo de Descargas apenas termina de bajarse
    pub auto_organize_downloads: bool,
    /// Usar subcarpetas por fecha al ordenar automáticamente
    pub organize_by_date: bool,
    /// Reglas propias para Ordenar, en orden de prioridad
    pub organize_rules: Vec<OrganizeRule>,
    /// Al cerrar la ventana la app sigue en la bandeja del sistema
    pub close_to_tray: bool,
    /// Abrir la app (oculta en la bandeja) al iniciar Windows
    pub start_with_windows: bool,
    /// Opciones "Analizar" y "Ordenar" en el clic derecho de carpetas
    pub explorer_context_menu: bool,
    /// Avisar cuando un disco pasa `disk_alert_percent`
    pub disk_alerts: bool,
    pub disk_alert_percent: u8,
    /// Incluir en Duplicados y Fotos parecidas lo que vive en el celular vinculado o en la nube
    pub include_online_files: bool,
}

impl Default for Settings {
    fn default() -> Self {
        Self {
            theme: Theme::Dark,
            language: String::new(),
            excluded_paths: Vec::new(),
            auto_organize_downloads: false,
            organize_by_date: false,
            organize_rules: Vec::new(),
            close_to_tray: true,
            start_with_windows: false,
            explorer_context_menu: false,
            disk_alerts: true,
            disk_alert_percent: 90,
            include_online_files: false,
        }
    }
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
