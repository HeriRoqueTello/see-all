use crate::i18n::{self, Lang};
use serde::{Deserialize, Serialize};
use std::time::{SystemTime, UNIX_EPOCH};

/// Categoría de un archivo según su extensión.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Category {
    Image,
    Video,
    Audio,
    Document,
    Sheet,
    Archive,
    Installer,
    Code,
    Font,
    Other,
}

impl Category {
    pub const ALL: [Category; 10] = [
        Category::Image,
        Category::Video,
        Category::Audio,
        Category::Document,
        Category::Sheet,
        Category::Archive,
        Category::Installer,
        Category::Code,
        Category::Font,
        Category::Other,
    ];

    /// Clasifica una extensión ya en minúsculas y sin punto.
    pub fn from_extension(ext: &str) -> Self {
        match ext {
            "jpg" | "jpeg" | "png" | "gif" | "webp" | "bmp" | "tif" | "tiff" | "svg" | "ico"
            | "heic" | "heif" | "avif" | "raw" | "cr2" | "nef" | "arw" | "dng" | "psd" | "ai"
            | "xcf" | "jfif" => Category::Image,
            "mp4" | "mkv" | "mov" | "avi" | "wmv" | "flv" | "webm" | "m4v" | "mpg" | "mpeg"
            | "3gp" | "vob" => Category::Video,
            "mp3" | "wav" | "flac" | "aac" | "ogg" | "m4a" | "wma" | "opus" | "aiff" | "mid"
            | "midi" => Category::Audio,
            "pdf" | "doc" | "docx" | "odt" | "rtf" | "txt" | "md" | "epub" | "mobi" | "pages"
            | "tex" => Category::Document,
            "xls" | "xlsx" | "xlsm" | "ods" | "csv" | "tsv" | "numbers" | "ppt" | "pptx"
            | "odp" | "key" => Category::Sheet,
            "zip" | "rar" | "7z" | "tar" | "gz" | "tgz" | "bz2" | "xz" | "zst" | "iso" | "cab" => {
                Category::Archive
            }
            "exe" | "msi" | "msix" | "msixbundle" | "appx" | "apk" | "dmg" | "pkg" | "deb"
            | "rpm" | "appimage" => Category::Installer,
            "js" | "jsx" | "ts" | "tsx" | "py" | "rs" | "go" | "java" | "kt" | "c" | "h" | "cpp"
            | "hpp" | "cs" | "php" | "rb" | "swift" | "html" | "css" | "scss" | "json" | "xml"
            | "yml" | "yaml" | "toml" | "sql" | "sh" | "ps1" | "bat" | "ipynb" | "vue" | "svelte"
            | "dart" | "lua" => Category::Code,
            "ttf" | "otf" | "woff" | "woff2" | "eot" => Category::Font,
            _ => Category::Other,
        }
    }

    /// Nombre de la carpeta destino al ordenar una carpeta.
    pub fn folder_name(self) -> &'static str {
        self.folder_name_in(i18n::current())
    }

    /// Nombre de la carpeta destino en un idioma concreto.
    pub fn folder_name_in(self, lang: Lang) -> &'static str {
        let [es, en, pt] = match self {
            Category::Image => ["Imágenes", "Images", "Imagens"],
            Category::Video => ["Videos", "Videos", "Vídeos"],
            Category::Audio => ["Audio", "Audio", "Áudio"],
            Category::Document => ["Documentos", "Documents", "Documentos"],
            Category::Sheet => ["Hojas y presentaciones", "Spreadsheets and slides", "Planilhas e apresentações"],
            Category::Archive => ["Comprimidos", "Archives", "Compactados"],
            Category::Installer => ["Instaladores", "Installers", "Instaladores"],
            Category::Code => ["Código", "Code", "Código"],
            Category::Font => ["Fuentes", "Fonts", "Fontes"],
            Category::Other => ["Otros", "Other", "Outros"],
        };
        match lang {
            Lang::Es => es,
            Lang::En => en,
            Lang::Pt => pt,
        }
    }
}

/// Un archivo leído durante el escaneo. Las fechas van en segundos Unix.
#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct FileEntry {
    pub path: String,
    pub name: String,
    pub extension: String,
    pub size: u64,
    pub modified: i64,
    pub accessed: i64,
    pub created: i64,
    pub category: Category,
    pub hidden: bool,
    /// Vive en el celular vinculado o en la nube: leerlo lo descarga primero
    #[serde(default)]
    pub online: bool,
    #[serde(skip)]
    pub name_lower: String,
}

impl FileEntry {
    /// Fecha más reciente entre modificación y último acceso.
    pub fn last_used(&self) -> i64 {
        self.modified.max(self.accessed)
    }

    /// Cambia la ruta del archivo y recalcula los campos que dependen del nombre.
    pub fn relocate(&mut self, new_path: String) {
        self.name = std::path::Path::new(&new_path)
            .file_name()
            .map(|n| n.to_string_lossy().into_owned())
            .unwrap_or_default();
        self.path = new_path;
        self.refresh_derived();
    }

    /// Recalcula los campos que no se guardan en disco.
    pub fn refresh_derived(&mut self) {
        self.name_lower = self.name.to_lowercase();
    }
}

/// Tamaño acumulado de una carpeta (incluye subcarpetas).
#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct DirStat {
    pub path: String,
    pub name: String,
    pub size: u64,
    pub files: u64,
    /// Último uso más reciente de cualquier archivo dentro de la carpeta
    pub newest: i64,
}

/// Convierte una fecha del sistema a segundos Unix, o 0 si no se puede.
pub fn to_unix_seconds(time: std::io::Result<SystemTime>) -> i64 {
    time.ok()
        .and_then(|t| t.duration_since(UNIX_EPOCH).ok())
        .map(|d| d.as_secs() as i64)
        .unwrap_or(0)
}

/// Segundos Unix del momento actual.
pub fn now_unix_seconds() -> i64 {
    to_unix_seconds(Ok(SystemTime::now()))
}

/// Indica si un archivo está marcado como oculto o de sistema en Windows.
#[cfg(windows)]
pub fn is_hidden(metadata: &std::fs::Metadata) -> bool {
    use std::os::windows::fs::MetadataExt;
    const FILE_ATTRIBUTE_HIDDEN: u32 = 0x2;
    const FILE_ATTRIBUTE_SYSTEM: u32 = 0x4;
    metadata.file_attributes() & (FILE_ATTRIBUTE_HIDDEN | FILE_ATTRIBUTE_SYSTEM) != 0
}

#[cfg(not(windows))]
pub fn is_hidden(_metadata: &std::fs::Metadata) -> bool {
    false
}

/// Indica si el archivo es solo un marcador de algo que vive afuera (celular vinculado,
/// OneDrive, Google Drive para escritorio...). Abrirlo o leerlo obliga a descargarlo.
#[cfg(windows)]
pub fn is_online_only(metadata: &std::fs::Metadata, path: &str) -> bool {
    use std::os::windows::fs::MetadataExt;
    const FILE_ATTRIBUTE_OFFLINE: u32 = 0x1000;
    const FILE_ATTRIBUTE_RECALL_ON_OPEN: u32 = 0x40000;
    const FILE_ATTRIBUTE_RECALL_ON_DATA_ACCESS: u32 = 0x400000;
    let placeholder = FILE_ATTRIBUTE_OFFLINE | FILE_ATTRIBUTE_RECALL_ON_OPEN | FILE_ATTRIBUTE_RECALL_ON_DATA_ACCESS;
    metadata.file_attributes() & placeholder != 0 || is_phone_link_path(path)
}

#[cfg(not(windows))]
pub fn is_online_only(_metadata: &std::fs::Metadata, path: &str) -> bool {
    is_phone_link_path(path)
}

/// Carpeta donde Windows muestra el almacenamiento del celular vinculado (`%USERPROFILE%\CrossDevice`).
pub fn is_phone_link_path(path: &str) -> bool {
    path.to_lowercase().contains("\\crossdevice\\")
}

/// Extensión en minúsculas y sin punto.
pub fn extension_of(name: &str) -> String {
    std::path::Path::new(name)
        .extension()
        .map(|e| e.to_string_lossy().to_lowercase())
        .unwrap_or_default()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn classifies_common_extensions() {
        assert_eq!(Category::from_extension("png"), Category::Image);
        assert_eq!(Category::from_extension("mkv"), Category::Video);
        assert_eq!(Category::from_extension("pdf"), Category::Document);
        assert_eq!(Category::from_extension("xlsx"), Category::Sheet);
        assert_eq!(Category::from_extension("zip"), Category::Archive);
        assert_eq!(Category::from_extension("msi"), Category::Installer);
        assert_eq!(Category::from_extension("unknown"), Category::Other);
    }

    #[test]
    fn extracts_lowercase_extension() {
        assert_eq!(extension_of("Foto.JPG"), "jpg");
        assert_eq!(extension_of("sin_extension"), "");
    }
}
