use crate::i18n::{t, Msg};
use std::io;

/// Entradas del clic derecho: clave, texto visible (en el idioma actual), argumento y comodín de ruta.
/// `%1` es la carpeta sobre la que se hizo clic; `%V` la carpeta abierta (clic en el fondo).
const ENTRIES: [(&str, Msg, &str, &str); 3] = [
    (r"Software\Classes\Directory\shell\SeeAll.Scan", Msg::ContextScan, "--scan", "%1"),
    (r"Software\Classes\Directory\shell\SeeAll.Organize", Msg::ContextOrganize, "--organize", "%1"),
    (r"Software\Classes\Directory\Background\shell\SeeAll.Scan", Msg::ContextScanHere, "--scan", "%V"),
];

/// Agrega o quita las opciones de See All del clic derecho en carpetas (solo para el usuario actual).
#[cfg(windows)]
pub fn set_enabled(enabled: bool) -> io::Result<()> {
    use winreg::enums::HKEY_CURRENT_USER;
    use winreg::RegKey;

    let user = RegKey::predef(HKEY_CURRENT_USER);
    if !enabled {
        for (key, ..) in ENTRIES {
            match user.delete_subkey_all(key) {
                Err(error) if error.kind() != io::ErrorKind::NotFound => return Err(error),
                _ => {}
            }
        }
        return Ok(());
    }

    let exe = std::env::current_exe()?.to_string_lossy().into_owned();
    for (key, label, flag, placeholder) in ENTRIES {
        let (entry, _) = user.create_subkey(key)?;
        entry.set_value("MUIVerb", &t(label))?;
        entry.set_value("Icon", &exe)?;
        let (command, _) = entry.create_subkey("command")?;
        command.set_value("", &format!("\"{exe}\" {flag} \"{placeholder}\""))?;
    }
    Ok(())
}

#[cfg(not(windows))]
pub fn set_enabled(_enabled: bool) -> io::Result<()> {
    Ok(())
}
