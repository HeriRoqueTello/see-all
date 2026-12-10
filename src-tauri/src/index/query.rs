use super::Index;
use crate::model::{cmp_ignore_case, contains_ignore_case, Category, FileEntry};
use rayon::prelude::*;
use serde::{Deserialize, Serialize};
use std::cmp::Ordering;

const SECONDS_PER_DAY: i64 = 86_400;
const MAX_PAGE_SIZE: usize = 2_000;

#[derive(Clone, Copy, Default, PartialEq, Deserialize)]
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
#[derive(Clone, Default, PartialEq, Deserialize)]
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

/// Posiciones ya filtradas y ordenadas de la última consulta. Ocupa 4 bytes por archivo.
#[derive(Default)]
pub struct QueryCache {
    /// Consulta sin página y el día en que se calculó (los filtros de antigüedad dependen de la fecha)
    key: Option<(FileQuery, i64)>,
    positions: Vec<u32>,
    total_bytes: u64,
}

impl Index {
    /// Una página de resultados con los totales de toda la consulta.
    /// Filtra y ordena solo cuando cambia la consulta; las páginas siguientes salen del caché.
    pub fn query(&self, query: &FileQuery, now: i64) -> FilePage {
        let key = (FileQuery { offset: 0, limit: 0, ..query.clone() }, now / SECONDS_PER_DAY);
        let mut cache = self.query_cache.lock();
        if cache.key.as_ref() != Some(&key) {
            let positions = self.matching_positions(query, now);
            let total_bytes = positions.par_iter().map(|&i| self.files[i as usize].size).sum();
            *cache = QueryCache { key: Some(key), positions, total_bytes };
        }

        let limit = query.limit.clamp(1, MAX_PAGE_SIZE);
        let items = cache
            .positions
            .iter()
            .skip(query.offset)
            .take(limit)
            .map(|&i| self.files[i as usize].clone())
            .collect();

        FilePage { total: cache.positions.len(), total_bytes: cache.total_bytes, items }
    }

    /// Todos los archivos que cumplen la consulta, ya ordenados, sin paginar.
    pub fn matching(&self, query: &FileQuery, now: i64) -> Vec<&FileEntry> {
        self.matching_positions(query, now)
            .into_iter()
            .map(|i| &self.files[i as usize])
            .collect()
    }

    /// Posiciones (en `files`) de lo que cumple la consulta, en el orden pedido.
    fn matching_positions(&self, query: &FileQuery, now: i64) -> Vec<u32> {
        let filter = Filter::new(query, now);
        let mut positions: Vec<u32> = self
            .files
            .par_iter()
            .enumerate()
            .filter(|(_, file)| filter.accepts(file))
            .map(|(i, _)| i as u32)
            .collect();
        sort_positions(&mut positions, &self.files, query.sort, query.descending);
        positions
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
            && self.extension.as_ref().map_or(true, |ext| file.has_extension(ext))
            && contains_ignore_case(file.name(), &self.search)
    }
}

fn sort_positions(positions: &mut [u32], files: &[FileEntry], key: SortKey, descending: bool) {
    let compare = |a: &&FileEntry, b: &&FileEntry| -> Ordering {
        match key {
            SortKey::Size => a.size.cmp(&b.size),
            SortKey::Name => cmp_ignore_case(a.name(), b.name()),
            SortKey::Extension => cmp_ignore_case(a.extension(), b.extension()),
            SortKey::Category => (a.category as u8).cmp(&(b.category as u8)),
            SortKey::Modified => a.modified.cmp(&b.modified),
            SortKey::Accessed => a.accessed.cmp(&b.accessed),
            SortKey::LastUsed => a.last_used().cmp(&b.last_used()),
        }
    };

    let file = |i: &u32| &files[*i as usize];
    if descending {
        positions.par_sort_unstable_by(|a, b| compare(&file(b), &file(a)));
    } else {
        positions.par_sort_unstable_by(|a, b| compare(&file(a), &file(b)));
    }
}
