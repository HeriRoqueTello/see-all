use super::paths::unique_destination;
use super::rules::{first_match, OrganizeRule};
use super::{folders_group, GroupStat, OrganizeOptions, OrganizePlan, PlannedMove, SkippedItem};
use crate::i18n::{self, Lang, Msg};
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

/// Un elemento elegido en la vista previa. `category` solo viene si el usuario la cambió a mano.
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
/// Las reglas del usuario tienen prioridad sobre la carpeta por tipo.
pub fn plan(request: &OrganizeRequest, rules: &[OrganizeRule]) -> AppResult<OrganizePlan> {
    let folder = Path::new(&request.folder);
    if !folder.is_dir() {
        return Err(AppError::new(i18n::folder_missing(&folder.display().to_string())));
    }
    if crate::system::is_protected(folder) {
        return Err(AppError::new(i18n::t(i18n::Msg::ProtectedPath)));
    }

    let overrides = request.selection.as_ref().map(|selection| {
        selection
            .iter()
            .map(|item| (item.from.as_str(), item.category))
            .collect::<HashMap<_, _>>()
    });

    let mut builder = PlanBuilder::new(folder, &request.options, rules);
    for entry in builder.collect_entries()? {
        let path = entry.path().to_string_lossy().into_owned();
        match &overrides {
            Some(overrides) => match overrides.get(path.as_str()) {
                Some(chosen) => builder.add(&entry, *chosen),
                None => continue,
            },
            None => builder.add(&entry, None),
        }
    }

    Ok(builder.finish())
}

struct PlanBuilder<'a> {
    folder: &'a Path,
    options: &'a OrganizeOptions,
    rules: &'a [OrganizeRule],
    /// Carpetas que crea la app (tipos, "Carpetas" y destinos de reglas): nunca se tocan
    reserved_names: HashSet<String>,
    claimed: HashSet<PathBuf>,
    moves: Vec<PlannedMove>,
    skipped: Vec<SkippedItem>,
}

impl<'a> PlanBuilder<'a> {
    fn new(folder: &'a Path, options: &'a OrganizeOptions, rules: &'a [OrganizeRule]) -> Self {
        // Se reservan los nombres en todos los idiomas para no reordenar carpetas si cambia el idioma
        let reserved_names = Lang::ALL
            .iter()
            .flat_map(|&lang| {
                Category::ALL
                    .iter()
                    .map(move |category| category.folder_name_in(lang).to_lowercase())
                    .chain(std::iter::once(i18n::folders_group(lang).to_lowercase()))
            })
            .chain(rules.iter().filter(|rule| rule.is_usable()).map(|rule| rule.folder.trim().to_lowercase()))
            .collect();

        Self {
            folder,
            options,
            rules,
            reserved_names,
            claimed: HashSet::new(),
            moves: Vec::new(),
            skipped: Vec::new(),
        }
    }

    /// Elementos a considerar: el primer nivel y, con `recursive`, los archivos de las subcarpetas.
    fn collect_entries(&self) -> AppResult<Vec<DirEntry>> {
        let mut entries = sorted_entries(self.folder)?;
        if self.options.recursive {
            let subfolders: Vec<PathBuf> = entries
                .iter()
                .filter(|entry| entry.file_type().is_ok_and(|kind| kind.is_dir()))
                .filter(|entry| !self.is_reserved(&entry.file_name().to_string_lossy()))
                .map(DirEntry::path)
                .collect();
            for subfolder in subfolders {
                collect_files_recursive(&subfolder, &mut entries);
            }
        }
        Ok(entries)
    }

    fn is_reserved(&self, name: &str) -> bool {
        self.reserved_names.contains(&name.to_lowercase())
    }

    fn add(&mut self, entry: &DirEntry, category_override: Option<Category>) {
        let name = entry.file_name().to_string_lossy().into_owned();
        let Ok(metadata) = entry.metadata() else {
            self.skip(name, i18n::t(Msg::SkipUnreadable));
            return;
        };

        match self.classify(&name, &metadata) {
            Classification::File(category) => {
                let group = self.destination_group(&name, category, category_override);
                let category = category_override.unwrap_or(category);
                self.push_move(entry, name, group, Some(category), &metadata);
            }
            Classification::Folder => self.push_move(entry, name, folders_group().to_owned(), None, &metadata),
            Classification::Skip(reason) => self.skip(name, reason),
            Classification::Ignore => {}
        }
    }

    /// Carpeta destino: la categoría elegida a mano, si no la primera regla que coincide, si no la del tipo.
    fn destination_group(&self, name: &str, detected: Category, category_override: Option<Category>) -> String {
        if let Some(chosen) = category_override {
            return chosen.folder_name().to_owned();
        }
        let extension = extension_of(name);
        first_match(self.rules, &name.to_lowercase(), &extension)
            .map(|rule| rule.folder.trim().to_owned())
            .unwrap_or_else(|| detected.folder_name().to_owned())
    }

    fn classify(&self, name: &str, metadata: &fs::Metadata) -> Classification {
        let lower = name.to_lowercase();

        if metadata.is_dir() {
            // Con "incluir subcarpetas" se mueve el contenido, no las carpetas
            let movable = self.options.include_folders && !self.options.recursive && !self.is_reserved(name);
            return if movable { Classification::Folder } else { Classification::Ignore };
        }

        if SYSTEM_FILES.contains(&lower.as_str()) || is_hidden(metadata) {
            return Classification::Skip(i18n::t(Msg::SkipHidden));
        }

        let extension = extension_of(name);
        if PARTIAL_EXTENSIONS.contains(&extension.as_str()) {
            return Classification::Skip(i18n::t(Msg::SkipPartial));
        }

        Classification::File(Category::from_extension(&extension))
    }

    fn push_move(
        &mut self,
        entry: &DirEntry,
        name: String,
        group: String,
        category: Option<Category>,
        metadata: &fs::Metadata,
    ) {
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
        let renamed = destination.file_name().is_some_and(|n| n.to_string_lossy() != name);
        self.claimed.insert(destination.clone());

        let source = entry.path();
        let source_folder = source
            .parent()
            .and_then(|parent| parent.strip_prefix(self.folder).ok())
            .map(|relative| relative.to_string_lossy().replace('\\', "/"))
            .unwrap_or_default();

        self.moves.push(PlannedMove {
            from: source.to_string_lossy().into_owned(),
            to: destination.to_string_lossy().into_owned(),
            relative_destination: relative.to_string_lossy().replace('\\', "/"),
            size: if metadata.is_dir() { 0 } else { metadata.len() },
            is_dir: metadata.is_dir(),
            source_folder,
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

fn sorted_entries(dir: &Path) -> AppResult<Vec<DirEntry>> {
    let mut entries: Vec<DirEntry> = fs::read_dir(dir)?.flatten().collect();
    entries.sort_by_key(|entry| entry.file_name().to_ascii_lowercase());
    Ok(entries)
}

/// Agrega los archivos de `dir` y sus subcarpetas. Salta enlaces y carpetas ocultas.
fn collect_files_recursive(dir: &Path, out: &mut Vec<DirEntry>) {
    let Ok(entries) = sorted_entries(dir) else { return };
    for entry in entries {
        let Ok(kind) = entry.file_type() else { continue };
        if kind.is_symlink() {
            continue;
        }
        if kind.is_dir() {
            let hidden = entry.metadata().is_ok_and(|metadata| is_hidden(&metadata));
            if !hidden {
                collect_files_recursive(&entry.path(), out);
            }
        } else if kind.is_file() {
            out.push(entry);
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
