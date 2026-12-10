use crate::error::{AppError, AppResult};
use crate::i18n;
use serde::Serialize;
use std::collections::HashSet;

/// Un programa instalado según el registro de Windows.
#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct InstalledProgram {
    /// Clave del registro, sirve como identificador
    pub id: String,
    pub name: String,
    pub publisher: String,
    pub version: String,
    /// Fecha "AAAA-MM-DD" si el instalador la registró
    pub install_date: String,
    pub size: u64,
    pub install_location: String,
    pub uninstall_command: String,
}

const UNINSTALL_KEYS: [(bool, &str); 3] = [
    (true, r"SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall"),
    (true, r"SOFTWARE\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall"),
    (false, r"Software\Microsoft\Windows\CurrentVersion\Uninstall"),
];

/// Lista los programas instalados, de más pesado a más liviano.
#[cfg(windows)]
pub fn list_programs() -> Vec<InstalledProgram> {
    use winreg::enums::{HKEY_CURRENT_USER, HKEY_LOCAL_MACHINE};
    use winreg::RegKey;

    let mut seen = HashSet::new();
    let mut programs = Vec::new();

    for (machine, path) in UNINSTALL_KEYS {
        let hive = RegKey::predef(if machine { HKEY_LOCAL_MACHINE } else { HKEY_CURRENT_USER });
        let Ok(uninstall) = hive.open_subkey(path) else { continue };

        for key_name in uninstall.enum_keys().flatten() {
            let Ok(key) = uninstall.open_subkey(&key_name) else { continue };
            let Some(program) = read_program(&key, &format!("{path}\\{key_name}")) else { continue };
            // El mismo programa puede estar registrado en más de una clave
            if seen.insert(format!("{}|{}", program.name, program.version)) {
                programs.push(program);
            }
        }
    }

    programs.sort_unstable_by(|a, b| b.size.cmp(&a.size).then_with(|| a.name.cmp(&b.name)));
    programs
}

/// Lee un programa. Descarta componentes del sistema, actualizaciones y entradas sin nombre o sin desinstalador.
#[cfg(windows)]
fn read_program(key: &winreg::RegKey, id: &str) -> Option<InstalledProgram> {
    let text = |name: &str| key.get_value::<String, _>(name).unwrap_or_default();
    let number = |name: &str| key.get_value::<u32, _>(name).unwrap_or(0);

    let name = text("DisplayName");
    let uninstall_command = text("UninstallString");
    let is_hidden = number("SystemComponent") == 1 || !text("ParentKeyName").is_empty();
    if name.trim().is_empty() || uninstall_command.is_empty() || is_hidden {
        return None;
    }

    Some(InstalledProgram {
        id: id.to_owned(),
        name,
        publisher: text("Publisher"),
        version: text("DisplayVersion"),
        install_date: format_install_date(&text("InstallDate")),
        // EstimatedSize viene en KB
        size: u64::from(number("EstimatedSize")) * 1024,
        install_location: text("InstallLocation"),
        uninstall_command,
    })
}

/// Abre el desinstalador del programa. Windows y el propio desinstalador piden confirmación.
#[cfg(windows)]
pub fn uninstall(command: &str) -> AppResult<()> {
    use std::os::windows::process::CommandExt;
    std::process::Command::new("cmd")
        .raw_arg("/C")
        .raw_arg(command)
        .spawn()
        .map_err(|error| AppError::new(i18n::uninstaller_failed(&error.to_string())))?;
    Ok(())
}

#[cfg(not(windows))]
pub fn list_programs() -> Vec<InstalledProgram> {
    Vec::new()
}

#[cfg(not(windows))]
pub fn uninstall(_command: &str) -> AppResult<()> {
    Err(AppError::new(i18n::t(i18n::Msg::WindowsOnly)))
}

/// "20261209" -> "2026-12-09"
fn format_install_date(raw: &str) -> String {
    if raw.len() == 8 && raw.chars().all(|c| c.is_ascii_digit()) {
        format!("{}-{}-{}", &raw[0..4], &raw[4..6], &raw[6..8])
    } else {
        String::new()
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn formats_install_dates() {
        assert_eq!(format_install_date("20261209"), "2026-12-09");
        assert_eq!(format_install_date("9/12/2026"), "");
    }
}
