use super::Index;
use crate::model::{Category, FileEntry};
use rayon::prelude::*;
use serde::{Deserialize, Serialize};
use std::cmp::Ordering;

const SECONDS_PER_DAY: i64 = 86_400;
const MAX_PAGE_SIZE: usize = 2_000;

#[derive(Clone, Copy, Default, Deserialize)]
#[serde(rename_all = "camelCase")]
pub enum SortKey {
    #[default]
    Size,
    Name,
    Extension,
    Category,
    Modified,
    Accessed,
    LastUsed,
}

/// Filtros, orden y página que pide la interfaz.
#[derive(Default, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct FileQuery {
    pub search: String,
    pub categories: Vec<Category>,
    pub min_size: Option<u64>,
    pub max_size: Option<u64>,
    pub unused_days: Option<u32>,
    pub include_hidden: bool,
    pub sort: SortKey,
    pub descending: bool,
    pub offset: usize,
    pub limit: usize,
}

/// Una página de resultados con los totales de toda la consulta.
#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct FilePage {
    pub total: usize,
    pub total_bytes: u64,
    pub items: Vec<FileEntry>,
}

impl Index {
    /// Una página de resultados con los totales de toda la consulta.
    pub fn query(&self, query: &FileQuery, now: i64) -> FilePage {
        let matches = self.matching(query, now);
        let total_bytes = matches.par_iter().map(|file| file.size).sum();

        let limit = query.limit.clamp(1, MAX_PAGE_SIZE);
        let items = matches
            .iter()
            .skip(query.offset)
            .take(limit)
            .map(|file| (*file).clone())
            .collect();

        FilePage { total: matches.len(), total_bytes, items }
    }

    /// Todos los archivos que cumplen la consulta, ya ordenados, sin paginar.
    pub fn matching(&self, query: &FileQuery, now: i64) -> Vec<&FileEntry> {
        let filter = Filter::new(query, now);
        let mut matches: Vec<&FileEntry> = self.files.par_iter().filter(|file| filter.accepts(file)).collect();
        sort_entries(&mut matches, query.sort, query.descending);
        matches
    }
}

/// Condiciones ya preparadas para evaluar cada archivo sin recalcular nada.
struct Filter<'a> {
    search: String,
    extension: Option<String>,
    categories: &'a [Category],
    min_size: u64,
    max_size: u64,
    used_before: Option<i64>,
    include_hidden: bool,
}

impl<'a> Filter<'a> {
    fn new(query: &'a FileQuery, now: i64) -> Self {
        let search = query.search.trim().to_lowercase();
        // Si la búsqueda empieza con un punto se interpreta como extensión, por ejemplo ".pdf"
        let extension = search.strip_prefix('.').map(str::to_owned);

        Self {
            search: if extension.is_some() { String::new() } else { search },
            extension,
            categories: &query.categories,
            min_size: query.min_size.unwrap_or(0),
            max_size: query.max_size.unwrap_or(u64::MAX),
            used_before: query
                .unused_days
                .map(|days| now - i64::from(days) * SECONDS_PER_DAY),
            include_hidden: query.include_hidden,
        }
    }

    fn accepts(&self, file: &FileEntry) -> bool {
        (self.include_hidden || !file.hidden)
            && file.size >= self.min_size
            && file.size <= self.max_size
            && (self.categories.is_empty() || self.categories.contains(&file.category))
            && self.used_before.map_or(true, |limit| file.last_used() < limit)
            && self.extension.as_ref().map_or(true, |ext| &file.extension == ext)
            && (self.search.is_empty() || file.name_lower.contains(&self.search))
    }
}

fn sort_entries(entries: &mut [&FileEntry], key: SortKey, descending: bool) {
    let compare = |a: &&FileEntry, b: &&FileEntry| -> Ordering {
        match key {
            SortKey::Size => a.size.cmp(&b.size),
            SortKey::Name => a.name_lower.cmp(&b.name_lower),
            SortKey::Extension => a.extension.cmp(&b.extension),
            SortKey::Category => (a.category as u8).cmp(&(b.category as u8)),
            SortKey::Modified => a.modified.cmp(&b.modified),
            SortKey::Accessed => a.accessed.cmp(&b.accessed),
            SortKey::LastUsed => a.last_used().cmp(&b.last_used()),
        }
    };

    if descending {
        entries.par_sort_unstable_by(|a, b| compare(b, a));
    } else {
        entries.par_sort_unstable_by(compare);
    }
}
