use crate::error::AppResult;
use crate::model::FileEntry;
use chrono::{DateTime, Local};
use std::fs::File;
use std::io::{BufWriter, Write};
use std::path::Path;
use std::time::{Duration, UNIX_EPOCH};

const HEADER: &str = "nombre,ruta,extension,categoria,tamano_bytes,modificado,ultimo_acceso";

/// Escribe archivos en CSV (UTF-8 con BOM para que Excel respete los acentos). Devuelve cuántas filas escribió.
pub fn write_csv(files: &[&FileEntry], destination: &Path) -> AppResult<usize> {
    let mut writer = BufWriter::new(File::create(destination)?);
    writer.write_all("\u{feff}".as_bytes())?;
    writeln!(writer, "{HEADER}")?;

    for file in files {
        writeln!(
            writer,
            "{},{},{},{},{},{},{}",
            escape(file.name()),
            escape(&file.path),
            escape(&file.extension().to_ascii_lowercase()),
            serde_json::to_string(&file.category)?.trim_matches('"'),
            file.size,
            format_date(file.modified),
            format_date(file.accessed),
        )?;
    }
    writer.flush()?;
    Ok(files.len())
}

/// Encierra el valor entre comillas si tiene comas, comillas o saltos de línea.
fn escape(value: &str) -> String {
    if value.contains([',', '"', '\n']) {
        format!("\"{}\"", value.replace('"', "\"\""))
    } else {
        value.to_owned()
    }
}

fn format_date(unix_seconds: i64) -> String {
    if unix_seconds <= 0 {
        return String::new();
    }
    let date: DateTime<Local> = (UNIX_EPOCH + Duration::from_secs(unix_seconds as u64)).into();
    date.format("%Y-%m-%d %H:%M").to_string()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn escapes_special_characters() {
        assert_eq!(escape("simple"), "simple");
        assert_eq!(escape("a,b"), "\"a,b\"");
        assert_eq!(escape("dice \"hola\""), "\"dice \"\"hola\"\"\"");
    }
}
