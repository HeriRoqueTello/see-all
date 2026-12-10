use parking_lot::Mutex;
use rusqlite::{params, Connection, OptionalExtension};
use std::path::Path;

/// Tope de la caché de miniaturas. Al pasarlo se borran primero las que hace más tiempo no se ven.
const MAX_CACHE_BYTES: i64 = 200 * 1024 * 1024;
/// Al recortar se deja la caché en este porcentaje del tope, para no recortar en cada miniatura nueva.
const TRIM_TARGET_PERCENT: i64 = 80;

/// Miniaturas guardadas en un solo archivo SQLite. Un archivo por miniatura haría que el antivirus
/// revise cada uno al crearlo.
pub struct ThumbnailCache {
    connection: Mutex<Connection>,
}

impl ThumbnailCache {
    pub fn open(file: &Path) -> rusqlite::Result<Self> {
        if let Some(parent) = file.parent() {
            let _ = std::fs::create_dir_all(parent);
        }
        let connection = Connection::open(file)?;
        connection.execute_batch(
            "PRAGMA journal_mode = WAL;
             PRAGMA synchronous = NORMAL;
             CREATE TABLE IF NOT EXISTS thumbnails (
                 key TEXT PRIMARY KEY,
                 data BLOB NOT NULL,
                 bytes INTEGER NOT NULL,
                 last_used INTEGER NOT NULL
             );
             CREATE INDEX IF NOT EXISTS thumbnails_last_used ON thumbnails (last_used);",
        )?;
        Ok(Self { connection: Mutex::new(connection) })
    }

    /// Devuelve la miniatura guardada y la marca como recién usada.
    pub fn get(&self, key: &str, now: i64) -> Option<Vec<u8>> {
        let connection = self.connection.lock();
        let data: Option<Vec<u8>> = connection
            .query_row("SELECT data FROM thumbnails WHERE key = ?1", [key], |row| row.get(0))
            .optional()
            .ok()
            .flatten();
        if data.is_some() {
            let _ = connection.execute("UPDATE thumbnails SET last_used = ?1 WHERE key = ?2", params![now, key]);
        }
        data
    }

    /// Guarda una miniatura y recorta la caché si pasó el tope.
    pub fn put(&self, key: &str, data: &[u8], now: i64) {
        let connection = self.connection.lock();
        let saved = connection.execute(
            "INSERT OR REPLACE INTO thumbnails (key, data, bytes, last_used) VALUES (?1, ?2, ?3, ?4)",
            params![key, data, data.len() as i64, now],
        );
        if let Err(error) = saved {
            tracing::warn!("no se pudo guardar una miniatura: {error}");
            return;
        }
        trim(&connection, MAX_CACHE_BYTES);
    }

    /// Borra todas las miniaturas y devuelve el espacio al disco.
    pub fn clear(&self) -> rusqlite::Result<()> {
        let connection = self.connection.lock();
        connection.execute("DELETE FROM thumbnails", [])?;
        connection.execute_batch("VACUUM;")
    }

    /// Bytes que ocupan las miniaturas guardadas.
    pub fn size(&self) -> u64 {
        let connection = self.connection.lock();
        total_bytes(&connection).max(0) as u64
    }
}

fn total_bytes(connection: &Connection) -> i64 {
    connection
        .query_row("SELECT COALESCE(SUM(bytes), 0) FROM thumbnails", [], |row| row.get(0))
        .unwrap_or(0)
}

/// Si la caché pasa `limit`, borra las menos usadas hasta dejarla en el porcentaje objetivo.
fn trim(connection: &Connection, limit: i64) {
    let total = total_bytes(connection);
    if total <= limit {
        return;
    }
    let to_free = total - limit * TRIM_TARGET_PERCENT / 100;
    let result = connection.execute(
        "DELETE FROM thumbnails WHERE key IN (
             SELECT key FROM (
                 SELECT key, SUM(bytes) OVER (ORDER BY last_used, key) AS freed FROM thumbnails
             ) WHERE freed <= ?1
         )",
        [to_free],
    );
    if let Err(error) = result {
        tracing::warn!("no se pudo recortar la caché de miniaturas: {error}");
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn keeps_recent_thumbnails_when_trimming() {
        let file = std::env::temp_dir().join(format!("see-all-thumbs-{}.db", std::process::id()));
        let cache = ThumbnailCache::open(&file).unwrap();
        for i in 0..10 {
            cache.put(&format!("foto{i}"), &[0u8; 100], i);
        }
        trim(&cache.connection.lock(), 500);

        assert!(cache.get("foto0", 99).is_none());
        assert!(cache.get("foto9", 99).is_some());
        assert!(cache.size() <= 400);
        drop(cache);
        let _ = std::fs::remove_file(&file);
    }
}
