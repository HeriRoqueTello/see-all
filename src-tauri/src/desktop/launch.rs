use serde::Serialize;

pub const EVENT_LAUNCH_REQUEST: &str = "app://launch-request";
/// Se agrega al iniciar con Windows para arrancar oculto en la bandeja.
pub const MINIMIZED_FLAG: &str = "--minimized";

const SCAN_FLAG: &str = "--scan";
const ORGANIZE_FLAG: &str = "--organize";

/// Lo que se pidió al abrir la app desde el Explorador.
#[derive(Clone, Debug, PartialEq, Eq, Serialize)]
#[serde(tag = "action", rename_all = "camelCase")]
pub enum LaunchRequest {
    Scan { path: String },
    Organize { path: String },
}

/// Busca `--scan <ruta>` o `--organize <ruta>` en los argumentos.
pub fn parse(args: &[String]) -> Option<LaunchRequest> {
    let value_after = |flag: &str| {
        args.iter()
            .position(|arg| arg == flag)
            .and_then(|index| args.get(index + 1))
            .cloned()
    };

    if let Some(path) = value_after(SCAN_FLAG) {
        return Some(LaunchRequest::Scan { path });
    }
    value_after(ORGANIZE_FLAG).map(|path| LaunchRequest::Organize { path })
}

pub fn started_minimized(args: &[String]) -> bool {
    args.iter().any(|arg| arg == MINIMIZED_FLAG)
}

#[cfg(test)]
mod tests {
    use super::*;

    fn args(values: &[&str]) -> Vec<String> {
        values.iter().map(|value| value.to_string()).collect()
    }

    #[test]
    fn parses_launch_requests() {
        assert_eq!(
            parse(&args(&["see-all.exe", "--scan", "C:\\Fotos"])),
            Some(LaunchRequest::Scan { path: "C:\\Fotos".into() })
        );
        assert_eq!(
            parse(&args(&["see-all.exe", "--organize", "D:\\Descargas"])),
            Some(LaunchRequest::Organize { path: "D:\\Descargas".into() })
        );
        assert_eq!(parse(&args(&["see-all.exe", "--minimized"])), None);
        assert!(started_minimized(&args(&["see-all.exe", "--minimized"])));
    }
}
