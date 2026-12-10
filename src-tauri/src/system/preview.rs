use crate::media::photo_info::{read_photo_info, PhotoInfo};
use crate::model::{extension_of, to_unix_seconds, Category};
use serde::Serialize;
use std::fs::File;
use std::io::Read;
use std::path::Path;

/// Bytes máximos que se leen para mostrar un archivo de texto.
const TEXT_PREVIEW_BYTES: usize = 64 * 1024;

const IMAGE_EXTENSIONS: [&str; 9] = ["jpg", "jpeg", "png", "gif", "webp", "bmp", "svg", "ico", "avif"];
const VIDEO_EXTENSIONS: [&str; 4] = ["mp4", "webm", "mov", "m4v"];
const AUDIO_EXTENSIONS: [&str; 6] = ["mp3", "wav", "ogg", "m4a", "flac", "aac"];
const TEXT_EXTENSIONS: [&str; 6] = ["txt", "md", "log", "csv", "ini", "cfg"];

/// Cómo se puede mostrar un archivo dentro de la app.
#[derive(Serialize, PartialEq, Eq, Debug)]
#[serde(rename_all = "lowercase")]
pub enum PreviewKind {
    Image,
    Video,
    Audio,
    Pdf,
    Text,
    Folder,
    None,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct PreviewInfo {
    pub kind: PreviewKind,
    pub name: String,
    pub size: u64,
    pub modified: i64,
    pub created: i64,
    pub category: Category,
    /// Primeros 64 KB si es texto
    pub text: Option<String>,
    pub truncated: bool,
    /// Datos EXIF si es una foto
    pub photo: Option<PhotoInfo>,
}

/// Datos para el panel de vista previa de un archivo o carpeta.
pub fn preview_info(path: &Path) -> std::io::Result<PreviewInfo> {
    let metadata = std::fs::metadata(path)?;
    let name = path.file_name().map(|n| n.to_string_lossy().into_owned()).unwrap_or_default();
    let extension = extension_of(&name);
    let category = Category::from_extension(&extension);

    let kind = if metadata.is_dir() { PreviewKind::Folder } else { kind_for(&extension, category) };
    let (text, truncated) = if kind == PreviewKind::Text { read_text(path)? } else { (None, false) };

    let photo = if kind == PreviewKind::Image { read_photo_info(path) } else { None };

    Ok(PreviewInfo {
        photo,
        kind,
        size: metadata.len(),
        modified: to_unix_seconds(metadata.modified()),
        created: to_unix_seconds(metadata.created()),
        category,
        text,
        truncated,
        name,
    })
}

fn kind_for(extension: &str, category: Category) -> PreviewKind {
    match extension {
        ext if IMAGE_EXTENSIONS.contains(&ext) => PreviewKind::Image,
        ext if VIDEO_EXTENSIONS.contains(&ext) => PreviewKind::Video,
        ext if AUDIO_EXTENSIONS.contains(&ext) => PreviewKind::Audio,
        "pdf" => PreviewKind::Pdf,
        ext if TEXT_EXTENSIONS.contains(&ext) || category == Category::Code => PreviewKind::Text,
        _ => PreviewKind::None,
    }
}

/// Lee el inicio del archivo como texto. Si no es UTF-8 válido reemplaza los caracteres raros.
fn read_text(path: &Path) -> std::io::Result<(Option<String>, bool)> {
    let mut buffer = Vec::with_capacity(TEXT_PREVIEW_BYTES);
    let read = File::open(path)?.take(TEXT_PREVIEW_BYTES as u64 + 1).read_to_end(&mut buffer)?;
    let truncated = read > TEXT_PREVIEW_BYTES;
    buffer.truncate(TEXT_PREVIEW_BYTES);
    Ok((Some(String::from_utf8_lossy(&buffer).into_owned()), truncated))
}
