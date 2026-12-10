//! Detecta si un disco es mecánico (con cabezal que se mueve) para leerlo con menos hilos.
//! En un disco mecánico, muchos hilos leyendo archivos distintos lo hacen saltar sin parar y todo va más lento.

use parking_lot::Mutex;
use rayon::prelude::*;
use std::collections::HashMap;
use std::sync::OnceLock;

/// Letra de unidad de una ruta, en mayúscula ("C"), o None si no empieza con una.
pub fn drive_letter(path: &str) -> Option<char> {
    let mut chars = path.chars();
    let letter = chars.next()?;
    (letter.is_ascii_alphabetic() && chars.next() == Some(':')).then(|| letter.to_ascii_uppercase())
}

/// Indica si la ruta está en un disco mecánico. Lo consulta una vez por unidad y lo recuerda.
/// Si no se puede saber (disco de red, sin permisos), lo trata como SSD.
pub fn is_rotational(path: &str) -> bool {
    static CACHE: OnceLock<Mutex<HashMap<char, bool>>> = OnceLock::new();
    let Some(letter) = drive_letter(path) else { return false };
    let cache = CACHE.get_or_init(|| Mutex::new(HashMap::new()));
    if let Some(known) = cache.lock().get(&letter) {
        return *known;
    }
    let rotational = query_seek_penalty(letter).unwrap_or(false);
    cache.lock().insert(letter, rotational);
    rotational
}

/// Hilos para leer contenido de discos mecánicos: más que esto hace saltar el cabezal.
const ROTATIONAL_READERS: usize = 2;

/// Aplica `work` a cada elemento en paralelo, pero lo que está en discos mecánicos se lee
/// en orden de carpeta y con solo dos hilos. Lo de SSD usa todos los hilos de trabajo.
pub fn par_filter_map_by_drive<T, R, F>(items: Vec<T>, path_of: fn(&T) -> &str, work: F) -> Vec<R>
where
    T: Send,
    R: Send,
    F: Fn(T) -> Option<R> + Sync,
{
    static ROTATIONAL_POOL: OnceLock<rayon::ThreadPool> = OnceLock::new();
    let (mut rotational, fast): (Vec<T>, Vec<T>) = items.into_iter().partition(|item| is_rotational(path_of(item)));
    rotational.sort_unstable_by(|a, b| path_of(a).cmp(path_of(b)));

    let (mut results, slow_results) = rayon::join(
        || fast.into_par_iter().filter_map(&work).collect::<Vec<R>>(),
        || {
            if rotational.is_empty() {
                return Vec::new();
            }
            let pool = ROTATIONAL_POOL.get_or_init(|| super::priority::background_pool("hdd", ROTATIONAL_READERS));
            pool.install(|| rotational.into_par_iter().with_min_len(8).filter_map(&work).collect::<Vec<R>>())
        },
    );
    results.extend(slow_results);
    results
}

/// Pregunta a Windows si la unidad tiene "penalización por búsqueda" (la tienen los discos mecánicos).
/// No necesita permisos de administrador.
#[cfg(windows)]
fn query_seek_penalty(letter: char) -> Option<bool> {
    use windows_sys::Win32::Foundation::{CloseHandle, INVALID_HANDLE_VALUE};
    use windows_sys::Win32::Storage::FileSystem::{CreateFileW, FILE_SHARE_READ, FILE_SHARE_WRITE, OPEN_EXISTING};
    use windows_sys::Win32::System::Ioctl::{
        PropertyStandardQuery, StorageDeviceSeekPenaltyProperty, DEVICE_SEEK_PENALTY_DESCRIPTOR,
        IOCTL_STORAGE_QUERY_PROPERTY, STORAGE_PROPERTY_QUERY,
    };
    use windows_sys::Win32::System::IO::DeviceIoControl;

    let volume: Vec<u16> = format!("\\\\.\\{letter}:").encode_utf16().chain(std::iter::once(0)).collect();
    // SAFETY: `volume` termina en cero; se pide acceso 0, que alcanza para consultar propiedades
    let handle = unsafe {
        CreateFileW(volume.as_ptr(), 0, FILE_SHARE_READ | FILE_SHARE_WRITE, std::ptr::null(), OPEN_EXISTING, 0, std::ptr::null_mut())
    };
    if handle == INVALID_HANDLE_VALUE {
        return None;
    }

    // SAFETY: las estructuras se pasan con su tamaño real y el handle es válido hasta CloseHandle
    let (ok, descriptor) = unsafe {
        let mut query: STORAGE_PROPERTY_QUERY = std::mem::zeroed();
        query.PropertyId = StorageDeviceSeekPenaltyProperty;
        query.QueryType = PropertyStandardQuery;
        let mut descriptor: DEVICE_SEEK_PENALTY_DESCRIPTOR = std::mem::zeroed();
        let mut returned = 0u32;
        let ok = DeviceIoControl(
            handle,
            IOCTL_STORAGE_QUERY_PROPERTY,
            (&query as *const STORAGE_PROPERTY_QUERY).cast(),
            std::mem::size_of::<STORAGE_PROPERTY_QUERY>() as u32,
            (&mut descriptor as *mut DEVICE_SEEK_PENALTY_DESCRIPTOR).cast(),
            std::mem::size_of::<DEVICE_SEEK_PENALTY_DESCRIPTOR>() as u32,
            &mut returned,
            std::ptr::null_mut(),
        );
        CloseHandle(handle);
        (ok, descriptor)
    };
    (ok != 0).then_some(descriptor.IncursSeekPenalty != 0)
}

#[cfg(not(windows))]
fn query_seek_penalty(_letter: char) -> Option<bool> {
    None
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn reads_drive_letters() {
        assert_eq!(drive_letter("c:\\a"), Some('C'));
        assert_eq!(drive_letter("\\\\servidor\\a"), None);
    }

    /// Muestra qué detecta en los discos de este equipo.
    #[test]
    #[ignore]
    fn prints_local_drives() {
        for letter in ['C', 'D', 'E', 'F'] {
            println!("{letter}: {:?}", query_seek_penalty(letter));
        }
    }
}
