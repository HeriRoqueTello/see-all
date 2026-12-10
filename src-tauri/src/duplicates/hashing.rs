use std::fs::File;
use std::io::{self, Read, Seek, SeekFrom};
use std::path::Path;
use std::sync::atomic::{AtomicBool, AtomicU64, Ordering};

/// Bytes que se leen del inicio y del final en el hash parcial.
pub const PARTIAL_CHUNK: u64 = 16 * 1024;
const FULL_BUFFER: usize = 1024 * 1024;

/// Hash del inicio y del final del archivo. Descarta rápido los que solo coinciden en tamaño.
pub fn partial_hash(path: &Path, size: u64) -> io::Result<String> {
    let mut file = File::open(path)?;
    let mut hasher = blake3::Hasher::new();
    let mut buffer = vec![0u8; PARTIAL_CHUNK as usize];

    let read = read_up_to(&mut file, &mut buffer)?;
    hasher.update(&buffer[..read]);

    if size > PARTIAL_CHUNK * 2 {
        file.seek(SeekFrom::End(-(PARTIAL_CHUNK as i64)))?;
        let read = read_up_to(&mut file, &mut buffer)?;
        hasher.update(&buffer[..read]);
    }
    Ok(hasher.finalize().to_hex().to_string())
}

/// Abre el archivo avisando a Windows que se va a leer de corrido una sola vez: lee por adelantado
/// y no llena la caché del sistema con datos que no se van a volver a usar.
fn open_sequential(path: &Path) -> io::Result<File> {
    let mut options = std::fs::OpenOptions::new();
    options.read(true);
    #[cfg(windows)]
    {
        use std::os::windows::fs::OpenOptionsExt;
        use windows_sys::Win32::Storage::FileSystem::FILE_FLAG_SEQUENTIAL_SCAN;
        options.custom_flags(FILE_FLAG_SEQUENTIAL_SCAN);
    }
    options.open(path)
}

/// Hash de todo el contenido. Suma lo leído en `progress` y se detiene si se cancela.
pub fn full_hash(path: &Path, progress: &AtomicU64, cancel: &AtomicBool) -> io::Result<String> {
    let mut file = open_sequential(path)?;
    let mut hasher = blake3::Hasher::new();
    let mut buffer = vec![0u8; FULL_BUFFER];

    loop {
        if cancel.load(Ordering::Relaxed) {
            return Err(io::Error::new(io::ErrorKind::Interrupted, "cancelado"));
        }
        let read = file.read(&mut buffer)?;
        if read == 0 {
            break;
        }
        hasher.update(&buffer[..read]);
        progress.fetch_add(read as u64, Ordering::Relaxed);
    }
    Ok(hasher.finalize().to_hex().to_string())
}

/// Llena el buffer todo lo posible, aunque `read` devuelva de a pedazos.
fn read_up_to(file: &mut File, buffer: &mut [u8]) -> io::Result<usize> {
    let mut total = 0;
    while total < buffer.len() {
        let read = file.read(&mut buffer[total..])?;
        if read == 0 {
            break;
        }
        total += read;
    }
    Ok(total)
}
