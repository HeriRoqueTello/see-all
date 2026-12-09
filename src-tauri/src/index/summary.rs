use super::Index;
use crate::model::{Category, DirStat, FileEntry};
use serde::Serialize;

const SECONDS_PER_YEAR: i64 = 365 * 86_400;
const TOP_FILES_LIMIT: usize = 8;
const TOP_DIRS_LIMIT: usize = 8;

#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct CategoryStat {
    pub category: Category,
    pub count: u64,
    pub bytes: u64,
}

/// Cantidad y tamaño de un grupo de archivos.
#[derive(Clone, Default, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Bucket {
    pub count: u64,
    pub bytes: u64,
}

impl Bucket {
    fn add(&mut self, file: &FileEntry) {
        self.count += 1;
        self.bytes += file.size;
    }
}

/// Resumen del escaneo para el Dashboard.
#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Summary {
    pub root: String,
    pub total_files: u64,
    pub total_bytes: u64,
    pub dir_count: u64,
    pub errors: u64,
    pub scanned_at: i64,
    pub duration_ms: u64,
    pub categories: Vec<CategoryStat>,
    pub unused_over_year: Bucket,
    pub installers: Bucket,
    pub empty_files: u64,
    pub largest_files: Vec<FileEntry>,
    pub largest_dirs: Vec<DirStat>,
}

impl Index {
    pub fn summary(&self, now: i64) -> Summary {
        let year_ago = now - SECONDS_PER_YEAR;
        let mut categories: Vec<CategoryStat> = Category::ALL
            .iter()
            .map(|&category| CategoryStat { category, count: 0, bytes: 0 })
            .collect();
        let mut unused_over_year = Bucket::default();
        let mut installers = Bucket::default();
        let mut empty_files = 0;
        let mut total_bytes = 0;

        for file in &self.files {
            total_bytes += file.size;
            let stat = &mut categories[file.category as usize];
            stat.count += 1;
            stat.bytes += file.size;

            if file.last_used() < year_ago {
                unused_over_year.add(file);
            }
            if file.category == Category::Installer {
                installers.add(file);
            }
            if file.size == 0 {
                empty_files += 1;
            }
        }

        categories.sort_unstable_by(|a, b| b.bytes.cmp(&a.bytes));

        Summary {
            root: self.root.clone(),
            total_files: self.files.len() as u64,
            total_bytes,
            dir_count: self.dir_count,
            errors: self.errors,
            scanned_at: self.scanned_at,
            duration_ms: self.duration_ms,
            categories,
            unused_over_year,
            installers,
            empty_files,
            largest_files: self.largest_files(TOP_FILES_LIMIT),
            largest_dirs: self.top_dirs(TOP_DIRS_LIMIT),
        }
    }

    fn largest_files(&self, limit: usize) -> Vec<FileEntry> {
        let mut sorted: Vec<&FileEntry> = self.files.iter().collect();
        let cut = limit.min(sorted.len());
        if cut == 0 {
            return Vec::new();
        }
        // select_nth evita ordenar todo el índice para quedarse con unos pocos
        sorted.select_nth_unstable_by(cut - 1, |a, b| b.size.cmp(&a.size));
        sorted.truncate(cut);
        sorted.sort_unstable_by(|a, b| b.size.cmp(&a.size));
        sorted.into_iter().cloned().collect()
    }
}
