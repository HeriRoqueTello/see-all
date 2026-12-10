use crate::model::{Category, DirStat, FileEntry};
use std::path::Path;

const SECONDS_PER_DAY: i64 = 86_400;
/// Días sin uso para considerar algo abandonado.
const STALE_DAYS: i64 = 30;

const TEMP_EXTENSIONS: [&str; 4] = ["tmp", "temp", "dmp", "chk"];

/// Extensiones que ejecutan código al abrirse.
const EXECUTABLE_EXTENSIONS: [&str; 11] = ["exe", "scr", "bat", "cmd", "com", "pif", "vbs", "vbe", "js", "jse", "wsf"];
/// Extensiones que suelen usarse para disfrazar un ejecutable ("factura.pdf.exe").
const DISGUISE_EXTENSIONS: [&str; 14] =
    ["pdf", "doc", "docx", "xls", "xlsx", "ppt", "jpg", "jpeg", "png", "gif", "mp4", "mp3", "txt", "zip"];

/// Carpetas que las herramientas de desarrollo regeneran solas.
const DEV_ARTIFACT_DIRS: [&str; 10] = [
    "node_modules",
    "__pycache__",
    ".next",
    ".nuxt",
    ".gradle",
    ".pytest_cache",
    ".parcel-cache",
    ".turbo",
    ".angular",
    "target",
];

/// Datos del equipo que necesitan las reglas.
pub struct CleanupContext {
    pub now: i64,
    /// Carpeta temporal del sistema, en minúsculas
    pub temp_dir: String,
    /// Carpeta de Descargas, en minúsculas
    pub downloads_dir: Option<String>,
}

impl CleanupContext {
    pub fn new(now: i64, temp_dir: &Path, downloads_dir: Option<&Path>) -> Self {
        Self {
            now,
            temp_dir: lower(temp_dir),
            downloads_dir: downloads_dir.map(lower),
        }
    }

    fn is_stale(&self, last_used: i64) -> bool {
        last_used < self.now - STALE_DAYS * SECONDS_PER_DAY
    }
}

/// Archivos temporales: dentro de la carpeta temporal, con extensión temporal o bloqueos de Office ("~$").
pub fn is_temp(file: &FileEntry, context: &CleanupContext) -> bool {
    file.path.to_lowercase().starts_with(&context.temp_dir)
        || TEMP_EXTENSIONS.contains(&file.extension.as_str())
        || file.name.starts_with("~$")
}

/// Ejecutables disfrazados con doble extensión, o salvapantallas (.scr), que casi nunca son legítimos.
pub fn is_suspicious(file: &FileEntry) -> bool {
    if file.extension == "scr" {
        return true;
    }
    if !EXECUTABLE_EXTENSIONS.contains(&file.extension.as_str()) {
        return false;
    }
    let stem = Path::new(&file.name).file_stem().map(|s| s.to_string_lossy().to_lowercase()).unwrap_or_default();
    let inner = Path::new(&stem).extension().map(|e| e.to_string_lossy().into_owned()).unwrap_or_default();
    DISGUISE_EXTENSIONS.contains(&inner.as_str())
}

/// Logs que nadie toca hace más de un mes.
pub fn is_log(file: &FileEntry, context: &CleanupContext) -> bool {
    file.extension == "log" && context.is_stale(file.last_used())
}

/// Instaladores en Descargas sin usar hace más de un mes: normalmente ya se instalaron.
pub fn is_old_installer(file: &FileEntry, context: &CleanupContext) -> bool {
    file.category == Category::Installer
        && context.is_stale(file.last_used())
        && context
            .downloads_dir
            .as_ref()
            .is_some_and(|downloads| file.path.to_lowercase().starts_with(downloads))
}

/// Carpetas de dependencias o compilación abandonadas. "target" solo cuenta si es de Rust (tiene Cargo.toml al lado).
pub fn is_dev_artifact(dir: &DirStat, context: &CleanupContext) -> bool {
    if !DEV_ARTIFACT_DIRS.contains(&dir.name.as_str()) || !context.is_stale(dir.newest) {
        return false;
    }
    if dir.name == "target" {
        return Path::new(&dir.path)
            .parent()
            .is_some_and(|project| project.join("Cargo.toml").exists());
    }
    true
}

fn lower(path: &Path) -> String {
    path.to_string_lossy().to_lowercase()
}

#[cfg(test)]
mod tests {
    use super::*;

    fn context() -> CleanupContext {
        CleanupContext::new(100 * SECONDS_PER_DAY, Path::new("C:\\Temp"), Some(Path::new("C:\\Users\\a\\Downloads")))
    }

    fn file(path: &str, extension: &str, category: Category, last_used_day: i64) -> FileEntry {
        FileEntry {
            path: path.into(),
            name: Path::new(path).file_name().unwrap().to_string_lossy().into_owned(),
            name_lower: String::new(),
            extension: extension.into(),
            size: 1,
            modified: last_used_day * SECONDS_PER_DAY,
            accessed: 0,
            created: 0,
            category,
            hidden: false,
            online: false,
        }
    }

    #[test]
    fn detects_temp_files() {
        let ctx = context();
        assert!(is_temp(&file("C:\\temp\\x.dat", "dat", Category::Other, 99), &ctx));
        assert!(is_temp(&file("D:\\a\\~$informe.docx", "docx", Category::Document, 99), &ctx));
        assert!(!is_temp(&file("D:\\a\\informe.docx", "docx", Category::Document, 99), &ctx));
    }

    #[test]
    fn detects_disguised_executables() {
        let suspicious = |name: &str, ext: &str| is_suspicious(&file(&format!("C:\\d\\{name}"), ext, Category::Installer, 1));
        assert!(suspicious("factura.pdf.exe", "exe"));
        assert!(suspicious("foto.jpg.scr", "scr"));
        assert!(!suspicious("setup.exe", "exe"));
        assert!(!suspicious("app.v2.exe", "exe"));
    }

    #[test]
    fn detects_old_installers_only_in_downloads() {
        let ctx = context();
        assert!(is_old_installer(&file("C:\\Users\\a\\Downloads\\setup.exe", "exe", Category::Installer, 10), &ctx));
        assert!(!is_old_installer(&file("C:\\Users\\a\\Downloads\\setup.exe", "exe", Category::Installer, 95), &ctx));
        assert!(!is_old_installer(&file("C:\\Programas\\setup.exe", "exe", Category::Installer, 10), &ctx));
    }

    #[test]
    fn detects_stale_node_modules() {
        let ctx = context();
        let dir = |newest_day: i64| DirStat {
            path: "D:\\code\\app\\node_modules".into(),
            name: "node_modules".into(),
            size: 10,
            files: 1,
            newest: newest_day * SECONDS_PER_DAY,
        };
        assert!(is_dev_artifact(&dir(10), &ctx));
        assert!(!is_dev_artifact(&dir(95), &ctx));
    }
}
