use super::paths::unique_destination;
use super::{GroupStat, OrganizeOptions, OrganizePlan, PlannedMove, SkippedItem, FOLDERS_GROUP};
use crate::error::{AppError, AppResult};
use crate::media::photo_info::taken_at;
use crate::model::{extension_of, is_hidden, to_unix_seconds, Category};
use chrono::{DateTime, Local};
use serde::Deserialize;
use std::collections::{HashMap, HashSet};
use std::fs::{self, DirEntry};
use std::path::{Path, PathBuf};
use std::time::{Duration, UNIX_EPOCH};

/// Extensiones de descargas que todavía no terminan.
const PARTIAL_EXTENSIONS: [&str; 7] =
    ["crdownload", "part", "partial", "download", "tmp", "opdownload", "!ut"];

/// Archivos de sistema que Windows crea en las carpetas.
const SYSTEM_FILES: [&str; 2] = ["desktop.ini", "thumbs.db"];

/// Un elemento elegido en la vista previa, con su categoría si el usuario la cambió.
#[derive(Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Selection {
    pub from: String,
    pub category: Option<Category>,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct OrganizeRequest {
    pub folder: String,
    #[serde(default)]
    pub options: OrganizeOptions,
    /// Si viene, solo se planifican estos elementos.
    pub selection: Option<Vec<Selection>>,
}

/// Qué hacer con cada elemento de la carpeta.
enum Classification {
    File(Category),
    Folder,
    Skip(&'static str),
    Ignore,
}

/// Calcula a dónde iría cada archivo de la carpeta, sin mover nada.
pub fn plan(request: &OrganizeRequest) -> AppResult<OrganizePlan> {
    let folder = Path::new(&request.folder);
    if !folder.is_dir() {
        return Err(AppError::new(format!("No existe la carpeta {}", folder.display())));
    }

    let overrides = request.selection.as_ref().map(|selection| {
        selection
            .iter()
            .map(|item| (item.from.as_str(), item.category))
            .collect::<HashMap<_, _>>()
    });

    let mut entries: Vec<DirEntry> = fs::read_dir(folder)?.flatten().collect();
    entries.sort_by_key(|entry| entry.file_name().to_ascii_lowercase());

    let mut builder = PlanBuilder::new(folder, &request.options);
    for entry in entries {
        let path = entry.path().to_string_lossy().into_owned();

        if let Some(overrides) = &overrides {
            match overrides.get(path.as_str()) {
                Some(chosen) => builder.add(&entry, *chosen),
                None => continue,
            }
        } else {
            builder.add(&entry, None);
        }
    }

    Ok(builder.finish())
}

struct PlanBuilder<'a> {
    folder: &'a Path,
    options: &'a OrganizeOptions,
    reserved_names: HashSet<String>,
    claimed: HashSet<PathBuf>,
    moves: Vec<PlannedMove>,
    skipped: Vec<SkippedItem>,
}

impl<'a> PlanBuilder<'a> {
    fn new(folder: &'a Path, options: &'a OrganizeOptions) -> Self {
        let reserved_names = Category::ALL
            .iter()
            .map(|category| category.folder_name().to_lowercase())
            .chain(std::iter::once(FOLDERS_GROUP.to_lowercase()))
            .collect();

        Self {
            folder,
            options,
            reserved_names,
            claimed: HashSet::new(),
            moves: Vec::new(),
            skipped: Vec::new(),
        }
    }

    fn add(&mut self, entry: &DirEntry, category_override: Option<Category>) {
        let name = entry.file_name().to_string_lossy().into_owned();
        let Ok(metadata) = entry.metadata() else {
            self.skip(name, "No se pudo leer");
            return;
        };

        match self.classify(&name, &metadata) {
            Classification::File(category) => {
                let category = category_override.unwrap_or(category);
                self.push_move(entry, name, Some(category), &metadata);
            }
            Classification::Folder => self.push_move(entry, name, None, &metadata),
            Classification::Skip(reason) => self.skip(name, reason),
            Classification::Ignore => {}
        }
    }

    fn classify(&self, name: &str, metadata: &fs::Metadata) -> Classification {
        let lower = name.to_lowercase();

        if metadata.is_dir() {
            if self.reserved_names.contains(&lower) {
                return Classification::Ignore;
            }
            return if self.options.include_folders {
                Classification::Folder
            } else {
                Classification::Ignore
            };
        }

        if SYSTEM_FILES.contains(&lower.as_str()) || is_hidden(metadata) {
            return Classification::Skip("Archivo oculto o del sistema");
        }

        let extension = extension_of(name);
        if PARTIAL_EXTENSIONS.contains(&extension.as_str()) {
            return Classification::Skip("Descarga incompleta");
        }

        Classification::File(Category::from_extension(&extension))
    }

    fn push_move(
        &mut self,
        entry: &DirEntry,
        name: String,
        category: Option<Category>,
        metadata: &fs::Metadata,
    ) {
        let group = category.map_or(FOLDERS_GROUP, Category::folder_name).to_owned();
        let modified = to_unix_seconds(metadata.modified());

        let mut relative = PathBuf::from(&group);
        if self.options.by_date && category.is_some() {
            // Las fotos usan la fecha en que se tomaron, si la cámara la guardó
            let date = match category {
                Some(Category::Image) => taken_at(&entry.path()).unwrap_or(modified),
                _ => modified,
            };
            relative.push(year_month(date));
        }

        let destination_dir = self.folder.join(&relative);
        let destination = unique_destination(&destination_dir, &name, &self.claimed);
        let renamed = destination.file_name().map_or(false, |n| n.to_string_lossy() != name);
        self.claimed.insert(destination.clone());

        self.moves.push(PlannedMove {
            from: entry.path().to_string_lossy().into_owned(),
            to: destination.to_string_lossy().into_owned(),
            relative_destination: relative.to_string_lossy().replace('\\', "/"),
            size: if metadata.is_dir() { 0 } else { metadata.len() },
            is_dir: metadata.is_dir(),
            name,
            group,
            category,
            modified,
            renamed,
        });
    }

    fn skip(&mut self, name: String, reason: &str) {
        self.skipped.push(SkippedItem { name, reason: reason.to_owned() });
    }

    fn finish(self) -> OrganizePlan {
        OrganizePlan {
            folder: self.folder.to_string_lossy().into_owned(),
            groups: group_stats(&self.moves),
            moves: self.moves,
            skipped: self.skipped,
        }
    }
}

/// Agrupa los movimientos por carpeta destino, de más pesada a más liviana.
fn group_stats(moves: &[PlannedMove]) -> Vec<GroupStat> {
    let mut groups: HashMap<&str, GroupStat> = HashMap::new();
    for item in moves {
        let stat = groups.entry(item.group.as_str()).or_insert_with(|| GroupStat {
            name: item.group.clone(),
            category: item.category,
            count: 0,
            bytes: 0,
        });
        stat.count += 1;
        stat.bytes += item.size;
    }

    let mut result: Vec<GroupStat> = groups.into_values().collect();
    result.sort_unstable_by(|a, b| b.count.cmp(&a.count).then(b.bytes.cmp(&a.bytes)));
    result
}

/// Ruta relativa "2026/12" a partir de una fecha Unix.
fn year_month(unix_seconds: i64) -> PathBuf {
    let time = UNIX_EPOCH + Duration::from_secs(unix_seconds.max(0) as u64);
    let date: DateTime<Local> = time.into();
    PathBuf::from(date.format("%Y").to_string()).join(date.format("%m").to_string())
}
