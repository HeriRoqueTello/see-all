//! Textos del motor que ve el usuario (errores, carpetas destino, bandeja y notificaciones)
//! en español, inglés y portugués. El idioma lo fija la interfaz a través de los ajustes.

use parking_lot::RwLock;

#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub enum Lang {
    #[default]
    Es,
    En,
    Pt,
}

impl Lang {
    pub const ALL: [Lang; 3] = [Lang::Es, Lang::En, Lang::Pt];

    /// "en", "pt-BR", "es-PE"... Lo desconocido cae en español.
    pub fn from_code(code: &str) -> Self {
        match code.get(..2).unwrap_or("").to_ascii_lowercase().as_str() {
            "en" => Lang::En,
            "pt" => Lang::Pt,
            _ => Lang::Es,
        }
    }
}

static CURRENT: RwLock<Lang> = RwLock::new(Lang::Es);

pub fn set_language(code: &str) {
    *CURRENT.write() = Lang::from_code(code);
}

pub fn current() -> Lang {
    *CURRENT.read()
}

/// Mensajes fijos del motor.
#[derive(Clone, Copy, Debug)]
pub enum Msg {
    NoIndex,
    ScanInProgress,
    ScanCancelled,
    SearchCancelled,
    JobInProgress,
    FolderNotInScan,
    DestinationMissing,
    InvalidName,
    InvalidPath,
    NameTaken,
    ProgramNotFound,
    /// Solo se usa al compilar fuera de Windows
    #[allow(dead_code)]
    WindowsOnly,
    OperationNotFound,
    AlreadyUndone,
    FileNotInDestination,
    RecycleBinRead,
    RecycleBinEmpty,
    SkipHidden,
    SkipPartial,
    SkipUnreadable,
    FileInUse,
    AccessDenied,
    DifferentDrive,
    TrayOpen,
    TrayQuit,
    ContextScan,
    ContextOrganize,
    ContextScanHere,
    ProtectedPath,
    UnexpectedError,
}

/// Texto de `msg` en el idioma actual.
pub fn t(msg: Msg) -> &'static str {
    let [es, en, pt] = texts(msg);
    match current() {
        Lang::Es => es,
        Lang::En => en,
        Lang::Pt => pt,
    }
}

fn texts(msg: Msg) -> [&'static str; 3] {
    match msg {
        Msg::NoIndex => ["Todavía no hay un escaneo", "There is no scan yet", "Ainda não há uma varredura"],
        Msg::ScanInProgress => ["Ya hay un escaneo en curso", "A scan is already running", "Já há uma varredura em andamento"],
        Msg::ScanCancelled => ["Escaneo cancelado", "Scan cancelled", "Varredura cancelada"],
        Msg::SearchCancelled => ["Búsqueda cancelada", "Search cancelled", "Busca cancelada"],
        Msg::JobInProgress => [
            "Ya hay una búsqueda de este tipo en curso",
            "A search of this kind is already running",
            "Já há uma busca deste tipo em andamento",
        ],
        Msg::FolderNotInScan => [
            "La carpeta no está dentro del último escaneo",
            "The folder is not inside the last scan",
            "A pasta não está dentro da última varredura",
        ],
        Msg::DestinationMissing => ["La carpeta destino no existe", "The destination folder does not exist", "A pasta de destino não existe"],
        Msg::InvalidName => [
            "El nombre no puede estar vacío ni tener < > : \" / \\ | ? *",
            "The name can't be empty or contain < > : \" / \\ | ? *",
            "O nome não pode estar vazio nem conter < > : \" / \\ | ? *",
        ],
        Msg::InvalidPath => ["Ruta inválida", "Invalid path", "Caminho inválido"],
        Msg::NameTaken => [
            "Ya existe algo con ese nombre en la carpeta",
            "Something with that name already exists in the folder",
            "Já existe algo com esse nome na pasta",
        ],
        Msg::ProgramNotFound => ["No se encontró el programa", "Program not found", "Programa não encontrado"],
        Msg::WindowsOnly => ["Solo disponible en Windows", "Only available on Windows", "Disponível apenas no Windows"],
        Msg::OperationNotFound => ["No se encontró la operación", "Operation not found", "Operação não encontrada"],
        Msg::AlreadyUndone => ["Esta operación ya se deshizo", "This operation was already undone", "Esta operação já foi desfeita"],
        Msg::FileNotInDestination => [
            "El archivo ya no está en la carpeta destino",
            "The file is no longer in the destination folder",
            "O arquivo não está mais na pasta de destino",
        ],
        Msg::RecycleBinRead => [
            "No se pudo leer la Papelera de reciclaje",
            "Couldn't read the Recycle Bin",
            "Não foi possível ler a Lixeira",
        ],
        Msg::RecycleBinEmpty => [
            "No se pudo vaciar la Papelera de reciclaje",
            "Couldn't empty the Recycle Bin",
            "Não foi possível esvaziar a Lixeira",
        ],
        Msg::SkipHidden => ["Archivo oculto o del sistema", "Hidden or system file", "Arquivo oculto ou do sistema"],
        Msg::SkipPartial => ["Descarga incompleta", "Incomplete download", "Download incompleto"],
        Msg::SkipUnreadable => ["No se pudo leer", "Couldn't be read", "Não foi possível ler"],
        Msg::FileInUse => [
            "El archivo está abierto en otro programa",
            "The file is open in another program",
            "O arquivo está aberto em outro programa",
        ],
        Msg::AccessDenied => ["Acceso denegado", "Access denied", "Acesso negado"],
        Msg::DifferentDrive => [
            "No se puede mover entre discos distintos",
            "Can't move between different drives",
            "Não é possível mover entre discos diferentes",
        ],
        Msg::TrayOpen => ["Abrir See All", "Open See All", "Abrir o See All"],
        Msg::TrayQuit => ["Salir", "Quit", "Sair"],
        Msg::ProtectedPath => [
            "Es una carpeta del sistema o de programas: See All no la toca para no romper Windows.",
            "It's a system or program folder: See All won't touch it so Windows doesn't break.",
            "É uma pasta do sistema ou de programas: o See All não mexe nela para não quebrar o Windows.",
        ],
        Msg::UnexpectedError => [
            "Ocurrió un error inesperado. Quedó registrado en el log de la app.",
            "Something unexpected went wrong. It was saved in the app log.",
            "Ocorreu um erro inesperado. Ficou registrado no log do app.",
        ],
        Msg::ContextScan => ["Analizar con See All", "Analyze with See All", "Analisar com o See All"],
        Msg::ContextOrganize => ["Ordenar con See All", "Organize with See All", "Organizar com o See All"],
        Msg::ContextScanHere => [
            "Analizar esta carpeta con See All",
            "Analyze this folder with See All",
            "Analisar esta pasta com o See All",
        ],
    }
}

/// "No existe la carpeta X" y similares, con la ruta al final.
pub fn folder_missing(path: &str) -> String {
    match current() {
        Lang::Es => format!("No existe la carpeta {path}"),
        Lang::En => format!("The folder {path} does not exist"),
        Lang::Pt => format!("A pasta {path} não existe"),
    }
}

pub fn not_a_folder(path: &str) -> String {
    match current() {
        Lang::Es => format!("La ruta no es una carpeta: {path}"),
        Lang::En => format!("The path is not a folder: {path}"),
        Lang::Pt => format!("O caminho não é uma pasta: {path}"),
    }
}

pub fn uninstaller_failed(error: &str) -> String {
    match current() {
        Lang::Es => format!("No se pudo abrir el desinstalador: {error}"),
        Lang::En => format!("Couldn't open the uninstaller: {error}"),
        Lang::Pt => format!("Não foi possível abrir o desinstalador: {error}"),
    }
}

/// Título y texto de la notificación de disco lleno.
pub fn disk_full(mount: &str, free_gb: f64, used_percent: f64) -> (String, String) {
    match current() {
        Lang::Es => (
            format!("El disco {mount} se está llenando"),
            format!("Quedan {free_gb:.1} GB libres ({used_percent:.0}% usado). Abre See All para ver qué puedes liberar."),
        ),
        Lang::En => (
            format!("Drive {mount} is filling up"),
            format!("{free_gb:.1} GB free ({used_percent:.0}% used). Open See All to see what you can free up."),
        ),
        Lang::Pt => (
            format!("O disco {mount} está ficando cheio"),
            format!("Restam {free_gb:.1} GB livres ({used_percent:.0}% usado). Abra o See All para ver o que pode liberar."),
        ),
    }
}

/// Título y texto de la notificación del orden automático.
pub fn auto_organized(name: &str, destination: &str) -> (String, String) {
    match current() {
        Lang::Es => (format!("Ordené {name}"), format!("Ahora está en Descargas/{destination}")),
        Lang::En => (format!("Organized {name}"), format!("It's now in Downloads/{destination}")),
        Lang::Pt => (format!("Organizei {name}"), format!("Agora está em Downloads/{destination}")),
    }
}

/// Bloque que agrupa lo que no entra en el mapa del disco.
pub fn more_items(count: usize) -> String {
    match current() {
        Lang::Es => format!("{count} elementos más"),
        Lang::En => format!("{count} more items"),
        Lang::Pt => format!("mais {count} itens"),
    }
}

/// Nombre de la carpeta "Carpetas" (donde van las subcarpetas al ordenar).
pub fn folders_group(lang: Lang) -> &'static str {
    match lang {
        Lang::Es => "Carpetas",
        Lang::En => "Folders",
        Lang::Pt => "Pastas",
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn detects_language_codes() {
        assert_eq!(Lang::from_code("en-US"), Lang::En);
        assert_eq!(Lang::from_code("pt-BR"), Lang::Pt);
        assert_eq!(Lang::from_code("es"), Lang::Es);
        assert_eq!(Lang::from_code(""), Lang::Es);
    }
}
