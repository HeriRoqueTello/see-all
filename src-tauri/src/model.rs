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
/// Solo guarda la ruta: el nombre y la extensión se leen de ella cuando hacen falta. Con millones
/// de archivos, guardarlos aparte (más una copia en minúsculas) costaba cientos de MB de RAM.
#[derive(Clone, Debug, Deserialize)]
#[serde(from = "StoredFileEntry")]
pub struct FileEntry {
    pub path: String,
    pub size: u64,
    pub modified: i64,
    pub accessed: i64,
    pub created: i64,
    pub category: Category,
    pub hidden: bool,
    /// Vive en el celular vinculado o en la nube: leerlo lo descarga primero
    pub online: bool,
}

impl FileEntry {
    /// Fecha más reciente entre modificación y último acceso.
    pub fn last_used(&self) -> i64 {
        self.modified.max(self.accessed)
    }

    /// Nombre del archivo con su extensión (lo que va después de la última barra).
    pub fn name(&self) -> &str {
        self.path.rsplit(['\\', '/']).next().unwrap_or(&self.path)
    }

    /// Extensión tal como está escrita, sin punto. Vacía si no tiene.
    pub fn extension(&self) -> &str {
        let name = self.name();
        match name.rsplit_once('.') {
            Some((stem, extension)) if !stem.is_empty() => extension,
            _ => "",
        }
    }

    /// Compara la extensión sin importar mayúsculas (`ext` en minúsculas y sin punto).
    pub fn has_extension(&self, ext: &str) -> bool {
        self.extension().eq_ignore_ascii_case(ext)
    }

    /// Cambia la ruta del archivo (después de moverlo o renombrarlo).
    pub fn relocate(&mut self, new_path: String) {
        self.path = new_path;
    }
}

/// La interfaz y el snapshot reciben también el nombre y la extensión, en el mismo formato de siempre.
impl Serialize for FileEntry {
    fn serialize<S: serde::Serializer>(&self, serializer: S) -> Result<S::Ok, S::Error> {
        use serde::ser::SerializeStruct;
        let mut state = serializer.serialize_struct("FileEntry", 10)?;
        state.serialize_field("path", &self.path)?;
        state.serialize_field("name", self.name())?;
        state.serialize_field("extension", &self.extension().to_ascii_lowercase())?;
        state.serialize_field("size", &self.size)?;
        state.serialize_field("modified", &self.modified)?;
        state.serialize_field("accessed", &self.accessed)?;
        state.serialize_field("created", &self.created)?;
        state.serialize_field("category", &self.category)?;
        state.serialize_field("hidden", &self.hidden)?;
        state.serialize_field("online", &self.online)?;
        state.end()
    }
}

/// Forma en la que se guarda un archivo en el snapshot (igual desde la versión 0.3.0).
/// El nombre y la extensión se leen y se descartan porque salen de la ruta.
#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct StoredFileEntry {
    path: String,
    #[serde(default)]
    name: serde::de::IgnoredAny,
    #[serde(default)]
    extension: serde::de::IgnoredAny,
    size: u64,
    modified: i64,
    accessed: i64,
    created: i64,
    category: Category,
    hidden: bool,
    #[serde(default)]
    online: bool,
}

impl From<StoredFileEntry> for FileEntry {
    fn from(stored: StoredFileEntry) -> Self {
        let _ = (stored.name, stored.extension);
        Self {
            path: stored.path,
            size: stored.size,
            modified: stored.modified,
            accessed: stored.accessed,
            created: stored.created,
            category: stored.category,
            hidden: stored.hidden,
            online: stored.online,
        }
    }
}

/// Indica si `text` contiene `needle` sin importar mayúsculas. `needle` ya viene en minúsculas.
/// Para nombres sin acentos compara byte a byte, sin crear textos nuevos.
pub fn contains_ignore_case(text: &str, needle: &str) -> bool {
    if needle.is_empty() {
        return true;
    }
    if text.is_ascii() {
        return needle.is_ascii()
            && text.as_bytes().windows(needle.len()).any(|window| window.eq_ignore_ascii_case(needle.as_bytes()));
    }
    text.to_lowercase().contains(needle)
}

/// Orden alfabético sin importar mayúsculas, sin crear textos nuevos.
pub fn cmp_ignore_case(a: &str, b: &str) -> std::cmp::Ordering {
    a.chars().flat_map(char::to_lowercase).cmp(b.chars().flat_map(char::to_lowercase))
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

/// Espacio que el archivo ocupa de verdad en el disco. Solo difiere del tamaño en archivos comprimidos
/// por NTFS o dispersos (por ejemplo los discos virtuales de Docker y WSL, que dicen 50 GB y ocupan 2 GB).
/// Para el resto no hace ninguna llamada extra al sistema.
#[cfg(windows)]
pub fn size_on_disk(metadata: &std::fs::Metadata, path: &std::path::Path) -> u64 {
    use std::os::windows::ffi::OsStrExt;
    use std::os::windows::fs::MetadataExt;
    use windows_sys::Win32::Storage::FileSystem::{GetCompressedFileSizeW, INVALID_FILE_SIZE};
    const FILE_ATTRIBUTE_SPARSE_FILE: u32 = 0x200;
    const FILE_ATTRIBUTE_COMPRESSED: u32 = 0x800;

    if metadata.file_attributes() & (FILE_ATTRIBUTE_SPARSE_FILE | FILE_ATTRIBUTE_COMPRESSED) == 0 {
        return metadata.len();
    }
    let wide: Vec<u16> = path.as_os_str().encode_wide().chain(std::iter::once(0)).collect();
    let mut high = 0u32;
    // SAFETY: `wide` termina en cero y vive durante la llamada; `high` es un u32 válido para escribir
    let low = unsafe { GetCompressedFileSizeW(wide.as_ptr(), &mut high) };
    if low == INVALID_FILE_SIZE && std::io::Error::last_os_error().raw_os_error() != Some(0) {
        return metadata.len();
    }
    (u64::from(high) << 32) | u64::from(low)
}

#[cfg(not(windows))]
pub fn size_on_disk(metadata: &std::fs::Metadata, _path: &std::path::Path) -> u64 {
    metadata.len()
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

#[cfg(test)]
mod file_entry_tests {
    use super::*;

    fn file(path: &str) -> FileEntry {
        FileEntry {
            path: path.into(),
            size: 1,
            modified: 0,
            accessed: 0,
            created: 0,
            category: Category::Other,
            hidden: false,
            online: false,
        }
    }

    #[test]
    fn reads_name_and_extension_from_the_path() {
        assert_eq!(file("C:\\a\\Foto.JPG").name(), "Foto.JPG");
        assert_eq!(file("C:\\a\\Foto.JPG").extension(), "JPG");
        assert!(file("C:\\a\\Foto.JPG").has_extension("jpg"));
        assert_eq!(file("C:\\a\\.gitignore").extension(), "");
        assert_eq!(file("C:\\a\\LEEME").extension(), "");
    }

    #[test]
    fn searches_and_sorts_ignoring_case() {
        assert!(contains_ignore_case("Factura-MARZO.pdf", "marzo"));
        assert!(contains_ignore_case("Canción Ñandú.mp3", "ñandú"));
        assert!(!contains_ignore_case("foto.jpg", "ñ"));
        assert_eq!(cmp_ignore_case("abc", "ABD"), std::cmp::Ordering::Less);
    }

    #[test]
    fn interface_still_receives_name_and_extension() {
        let json = serde_json::to_value(file("C:\\a\\Foto.JPG")).unwrap();
        assert_eq!(json["name"], "Foto.JPG");
        assert_eq!(json["extension"], "jpg");
        assert_eq!(json["path"], "C:\\a\\Foto.JPG");
    }
}

#[cfg(all(test, windows))]
mod size_on_disk_tests {
    use super::*;

    /// Uso: crear un archivo disperso con `fsutil` y pasar su ruta en `SEE_ALL_SPARSE_FILE`.
    #[test]
    #[ignore]
    fn sparse_file_reports_real_usage() {
        let path = std::env::var("SEE_ALL_SPARSE_FILE").expect("falta SEE_ALL_SPARSE_FILE");
        let path = std::path::Path::new(&path);
        let metadata = std::fs::metadata(path).unwrap();
        println!("lógico {} · en disco {}", metadata.len(), size_on_disk(&metadata, path));
        assert!(size_on_disk(&metadata, path) < metadata.len());
    }
}
