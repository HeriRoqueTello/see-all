//! Registro de una operación de Ordenar mientras se ejecuta. Si la app se cierra o se corta la luz
//! a mitad, al volver a abrir se recupera lo que ya se movió y se puede deshacer igual.

use super::journal::{JournalEntry, MoveRecord};
use serde::{Deserialize, Serialize};
use std::fs::{self, File, OpenOptions};
use std::io::{BufRead, BufReader, Write};
use std::path::{Path, PathBuf};

/// Cada cuántos archivos movidos se fuerza la escritura al disco (protege también ante cortes de luz).
const SYNC_EVERY: usize = 25;

#[derive(Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
struct Header {
    folder: String,
    created_at: i64,
}

/// Operación en curso: anota cada archivo apenas se mueve.
pub struct PendingOperation {
    file: File,
    path: PathBuf,
    written: usize,
}

impl PendingOperation {
    /// Empieza el registro, una línea JSON por renglón: primero la carpeta, después cada movimiento.
    pub fn begin(path: &Path, folder: &str, created_at: i64) -> std::io::Result<Self> {
        let mut file = OpenOptions::new().create(true).write(true).truncate(true).open(path)?;
        let header = Header { folder: folder.to_owned(), created_at };
        writeln!(file, "{}", serde_json::to_string(&header)?)?;
        file.sync_data()?;
        Ok(Self { file, path: path.to_path_buf(), written: 0 })
    }

    pub fn record(&mut self, record: &MoveRecord) {
        let Ok(line) = serde_json::to_string(record) else { return };
        if writeln!(self.file, "{line}").is_err() {
            return;
        }
        self.written += 1;
        if self.written % SYNC_EVERY == 0 {
            let _ = self.file.sync_data();
        }
    }

    /// La operación quedó guardada en el historial: el registro ya no hace falta.
    pub fn finish(self) {
        drop(self.file);
        let _ = fs::remove_file(&self.path);
    }
}

/// Convierte un registro que quedó a medias en una entrada del historial y lo borra.
/// Las carpetas creadas no se conocen: deshacer devuelve los archivos y deja esas carpetas vacías.
pub fn recover(path: &Path, id: String) -> Option<JournalEntry> {
    let file = File::open(path).ok()?;
    let mut lines = BufReader::new(file).lines().map_while(Result::ok);
    let header: Option<Header> = lines.next().and_then(|line| serde_json::from_str(&line).ok());
    // La última línea puede haber quedado cortada: se ignora lo que no se puede leer
    let moves: Vec<MoveRecord> = lines.filter_map(|line| serde_json::from_str(&line).ok()).collect();
    let _ = fs::remove_file(path);

    let header = header?;
    Some(JournalEntry {
        id,
        folder: header.folder,
        created_at: header.created_at,
        moves,
        created_dirs: Vec::new(),
        undone: false,
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn recovers_moves_written_before_a_crash() {
        let path = std::env::temp_dir().join(format!("see-all-pending-{}.jsonl", std::process::id()));
        let mut pending = PendingOperation::begin(&path, "C:\\Descargas", 10).unwrap();
        pending.record(&MoveRecord { from: "C:\\Descargas\\a.jpg".into(), to: "C:\\Descargas\\Imágenes\\a.jpg".into() });
        // Simula un cierre inesperado: el registro no se termina y queda una línea cortada
        drop(pending);
        std::fs::OpenOptions::new().append(true).open(&path).unwrap().write_all(b"{\"from\":\"C:").unwrap();

        let entry = recover(&path, "1".into()).unwrap();
        assert_eq!(entry.folder, "C:\\Descargas");
        assert_eq!(entry.moves.len(), 1);
        assert!(!path.exists());
    }
}
