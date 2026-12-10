use chrono::{Local, NaiveDateTime, TimeZone};
use serde::Serialize;
use std::fs::File;
use std::io::BufReader;
use std::path::Path;

/// Datos EXIF útiles de una foto.
#[derive(Clone, Default, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct PhotoInfo {
    /// Fecha en que se tomó la foto (segundos Unix), si la cámara la guardó
    pub taken_at: Option<i64>,
    pub camera: Option<String>,
    pub width: Option<u32>,
    pub height: Option<u32>,
}

/// Lee el EXIF de una foto. Devuelve None si el archivo no tiene EXIF.
pub fn read_photo_info(path: &Path) -> Option<PhotoInfo> {
    let file = File::open(path).ok()?;
    let exif = exif::Reader::new().read_from_container(&mut BufReader::new(file)).ok()?;

    let text = |tag: exif::Tag| {
        exif.get_field(tag, exif::In::PRIMARY)
            .map(|field| field.display_value().to_string().trim_matches('"').trim().to_owned())
            .filter(|value| !value.is_empty())
    };
    let number = |tag: exif::Tag| exif.get_field(tag, exif::In::PRIMARY).and_then(|field| field.value.get_uint(0));

    let camera = match (text(exif::Tag::Make), text(exif::Tag::Model)) {
        (Some(make), Some(model)) if model.starts_with(&make) => Some(model),
        (Some(make), Some(model)) => Some(format!("{make} {model}")),
        (make, model) => make.or(model),
    };

    Some(PhotoInfo {
        taken_at: text(exif::Tag::DateTimeOriginal).and_then(|value| parse_exif_date(&value)),
        camera,
        width: number(exif::Tag::PixelXDimension),
        height: number(exif::Tag::PixelYDimension),
    })
}

/// Fecha de toma de una foto, si la tiene.
pub fn taken_at(path: &Path) -> Option<i64> {
    read_photo_info(path).and_then(|info| info.taken_at)
}

/// Acepta "2024:05:01 12:34:56" (EXIF puro) y "2024-05-01 12:34:56" (como lo muestra la librería).
fn parse_exif_date(value: &str) -> Option<i64> {
    let normalized: String = value.chars().take(19).collect();
    ["%Y:%m:%d %H:%M:%S", "%Y-%m-%d %H:%M:%S"]
        .iter()
        .find_map(|format| NaiveDateTime::parse_from_str(&normalized, format).ok())
        .and_then(|date| Local.from_local_datetime(&date).single())
        .map(|date| date.timestamp())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn parses_exif_dates() {
        assert!(parse_exif_date("2024:05:01 12:34:56").is_some());
        assert!(parse_exif_date("2024-05-01 12:34:56").is_some());
        assert_eq!(parse_exif_date("sin fecha"), None);
    }
}
