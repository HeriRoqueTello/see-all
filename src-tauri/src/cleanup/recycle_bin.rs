use crate::error::{AppError, AppResult};
use serde::Serialize;

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct RecycleBinInfo {
    pub size: u64,
    pub items: u64,
}

/// Cuánto ocupa la Papelera de reciclaje sumando todos los discos.
#[cfg(windows)]
pub fn query() -> AppResult<RecycleBinInfo> {
    use windows_sys::Win32::UI::Shell::{SHQueryRecycleBinW, SHQUERYRBINFO};

    let mut info = SHQUERYRBINFO { cbSize: std::mem::size_of::<SHQUERYRBINFO>() as u32, i64Size: 0, i64NumItems: 0 };
    // Ruta nula significa "todos los discos"
    let result = unsafe { SHQueryRecycleBinW(std::ptr::null(), &mut info) };
    if result != 0 {
        return Err(AppError::new("No se pudo leer la Papelera de reciclaje"));
    }
    Ok(RecycleBinInfo { size: info.i64Size.max(0) as u64, items: info.i64NumItems.max(0) as u64 })
}

/// Vacía la Papelera de todos los discos, sin ventanas ni sonido. Esto sí es permanente.
#[cfg(windows)]
pub fn empty() -> AppResult<()> {
    use windows_sys::Win32::UI::Shell::{SHEmptyRecycleBinW, SHERB_NOCONFIRMATION, SHERB_NOPROGRESSUI, SHERB_NOSOUND};

    let flags = SHERB_NOCONFIRMATION | SHERB_NOPROGRESSUI | SHERB_NOSOUND;
    let result = unsafe { SHEmptyRecycleBinW(std::ptr::null_mut(), std::ptr::null(), flags) };
    // Windows devuelve error si la Papelera ya estaba vacía; no es un problema
    if result != 0 && query().map(|info| info.items > 0).unwrap_or(true) {
        return Err(AppError::new("No se pudo vaciar la Papelera de reciclaje"));
    }
    Ok(())
}

#[cfg(not(windows))]
pub fn query() -> AppResult<RecycleBinInfo> {
    Ok(RecycleBinInfo { size: 0, items: 0 })
}

#[cfg(not(windows))]
pub fn empty() -> AppResult<()> {
    Ok(())
}
