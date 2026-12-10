use serde::{Deserialize, Serialize};

/// Regla del usuario: los archivos que cumplen van a `folder` en vez de a la carpeta de su tipo.
#[derive(Clone, Debug, Default, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct OrganizeRule {
    pub id: String,
    pub enabled: bool,
    /// Carpeta destino, por ejemplo "Facturas"
    pub folder: String,
    /// Texto que debe tener el nombre (sin importar mayúsculas). Vacío = cualquiera
    pub contains: String,
    /// Extensiones sin punto. Vacío = cualquiera
    pub extensions: Vec<String>,
}

impl OrganizeRule {
    /// Una regla sirve si está activa, tiene destino y al menos una condición.
    pub fn is_usable(&self) -> bool {
        self.enabled
            && !self.folder.trim().is_empty()
            && (!self.contains.trim().is_empty() || !self.extensions.is_empty())
    }

    /// `name_lower` y `extension` ya en minúsculas.
    pub fn matches(&self, name_lower: &str, extension: &str) -> bool {
        let contains = self.contains.trim().to_lowercase();
        let name_ok = contains.is_empty() || name_lower.contains(&contains);
        let extension_ok = self.extensions.is_empty()
            || self.extensions.iter().any(|ext| ext.trim().trim_start_matches('.').eq_ignore_ascii_case(extension));
        name_ok && extension_ok
    }
}

/// Primera regla usable que coincide con el archivo.
pub fn first_match<'a>(rules: &'a [OrganizeRule], name_lower: &str, extension: &str) -> Option<&'a OrganizeRule> {
    rules.iter().filter(|rule| rule.is_usable()).find(|rule| rule.matches(name_lower, extension))
}

#[cfg(test)]
mod tests {
    use super::*;

    fn rule(contains: &str, extensions: &[&str]) -> OrganizeRule {
        OrganizeRule {
            id: "1".into(),
            enabled: true,
            folder: "Facturas".into(),
            contains: contains.into(),
            extensions: extensions.iter().map(|e| e.to_string()).collect(),
        }
    }

    #[test]
    fn matches_name_and_extension() {
        let invoices = rule("Factura", &["pdf"]);
        assert!(invoices.matches("factura-enero.pdf", "pdf"));
        assert!(!invoices.matches("factura-enero.docx", "docx"));
        assert!(!invoices.matches("recibo.pdf", "pdf"));
        assert!(rule("", &[".PNG"]).matches("captura.png", "png"));
        assert!(!rule("", &[]).is_usable());
    }
}
