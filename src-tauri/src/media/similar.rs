use crate::error::{AppError, AppResult};
use crate::i18n::{t, Msg};
use crate::model::FileEntry;
use image::imageops::FilterType;
use image::ImageReader;
use rayon::prelude::*;
use serde::Serialize;
use std::path::Path;
use std::sync::atomic::{AtomicBool, AtomicU64, Ordering};
use std::time::{Duration, Instant};

/// Extensiones que se pueden decodificar para comparar.
pub const SUPPORTED_EXTENSIONS: [&str; 6] = ["jpg", "jpeg", "png", "webp", "bmp", "gif"];
/// Bits distintos permitidos entre dos huellas para considerar las fotos parecidas (de 64).
const MAX_DISTANCE: u32 = 6;
const PROGRESS_INTERVAL: Duration = Duration::from_millis(200);
const MAX_GROUPS: usize = 500;

#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct SimilarProgress {
    pub done: u64,
    pub total: u64,
}

/// Una foto dentro de un grupo de parecidas.
#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct SimilarImage {
    pub file: FileEntry,
    pub width: u32,
    pub height: u32,
}

#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct SimilarGroup {
    pub id: String,
    /// La de mayor resolución va primero
    pub images: Vec<SimilarImage>,
    /// Lo que se libera dejando solo la primera
    pub reclaimable: u64,
}

#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct SimilarReport {
    pub groups: Vec<SimilarGroup>,
    pub analyzed: u64,
    pub reclaimable: u64,
    pub duration_ms: u64,
}

struct Fingerprint {
    hash: u64,
    width: u32,
    height: u32,
}

/// Agrupa fotos que se ven casi iguales aunque tengan otro tamaño, formato o una leve edición.
pub fn find_similar_images(
    files: Vec<FileEntry>,
    cancel: &AtomicBool,
    on_progress: impl Fn(SimilarProgress) + Sync,
) -> AppResult<SimilarReport> {
    let started = Instant::now();
    let total = files.len() as u64;
    let done = AtomicU64::new(0);
    let finished = AtomicBool::new(false);

    let fingerprints: Vec<(FileEntry, Fingerprint)> = std::thread::scope(|scope| {
        scope.spawn(|| {
            while !finished.load(Ordering::Relaxed) {
                on_progress(SimilarProgress { done: done.load(Ordering::Relaxed), total });
                std::thread::sleep(PROGRESS_INTERVAL);
            }
        });
        let result = files
            .into_par_iter()
            .filter_map(|file| {
                if cancel.load(Ordering::Relaxed) {
                    return None;
                }
                let fingerprint = fingerprint(Path::new(&file.path));
                done.fetch_add(1, Ordering::Relaxed);
                fingerprint.map(|fp| (file, fp))
            })
            .collect();
        finished.store(true, Ordering::Relaxed);
        result
    });

    if cancel.load(Ordering::Relaxed) {
        return Err(AppError::new(t(Msg::SearchCancelled)));
    }
    Ok(build_report(fingerprints, total, started))
}

/// Huella dHash de 64 bits: compara el brillo de cada píxel con su vecino en una miniatura de 9x8.
fn fingerprint(path: &Path) -> Option<Fingerprint> {
    let image = ImageReader::open(path).ok()?.with_guessed_format().ok()?.decode().ok()?;
    let (width, height) = (image.width(), image.height());
    let small = image.thumbnail(64, 64).resize_exact(9, 8, FilterType::Triangle).to_luma8();

    let mut hash = 0u64;
    for y in 0..8 {
        for x in 0..8 {
            let brighter = small.get_pixel(x, y)[0] > small.get_pixel(x + 1, y)[0];
            hash = (hash << 1) | u64::from(brighter);
        }
    }
    Some(Fingerprint { hash, width, height })
}

fn build_report(items: Vec<(FileEntry, Fingerprint)>, analyzed: u64, started: Instant) -> SimilarReport {
    let mut groups: Vec<SimilarGroup> = cluster(&items)
        .into_iter()
        .map(|members| {
            let mut images: Vec<SimilarImage> = members
                .into_iter()
                .map(|i| {
                    let (file, fp) = &items[i];
                    SimilarImage { file: file.clone(), width: fp.width, height: fp.height }
                })
                .collect();
            images.sort_by_key(|image| std::cmp::Reverse((u64::from(image.width) * u64::from(image.height), image.file.size)));
            SimilarGroup {
                id: images[0].file.path.clone(),
                reclaimable: images[1..].iter().map(|image| image.file.size).sum(),
                images,
            }
        })
        .collect();

    groups.sort_unstable_by(|a, b| b.reclaimable.cmp(&a.reclaimable));
    let reclaimable = groups.iter().map(|group| group.reclaimable).sum();
    groups.truncate(MAX_GROUPS);

    SimilarReport { groups, analyzed, reclaimable, duration_ms: started.elapsed().as_millis() as u64 }
}

/// Une en grupos las huellas a distancia `MAX_DISTANCE` o menos (unión de conjuntos).
fn cluster(items: &[(FileEntry, Fingerprint)]) -> Vec<Vec<usize>> {
    let mut parent: Vec<usize> = (0..items.len()).collect();
    fn root(parent: &mut [usize], mut i: usize) -> usize {
        while parent[i] != i {
            parent[i] = parent[parent[i]];
            i = parent[i];
        }
        i
    }

    for a in 0..items.len() {
        for b in (a + 1)..items.len() {
            if (items[a].1.hash ^ items[b].1.hash).count_ones() <= MAX_DISTANCE {
                let (ra, rb) = (root(&mut parent, a), root(&mut parent, b));
                if ra != rb {
                    parent[rb] = ra;
                }
            }
        }
    }

    let mut groups: std::collections::HashMap<usize, Vec<usize>> = std::collections::HashMap::new();
    for i in 0..items.len() {
        let r = root(&mut parent, i);
        groups.entry(r).or_default().push(i);
    }
    groups.into_values().filter(|group| group.len() > 1).collect()
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::model::Category;
    use image::{ImageBuffer, Rgb};

    fn entry(path: &Path) -> FileEntry {
        let name = path.file_name().unwrap().to_string_lossy().into_owned();
        FileEntry {
            path: path.to_string_lossy().into_owned(),
            name_lower: name.to_lowercase(),
            name,
            extension: "png".into(),
            size: 100,
            modified: 0,
            accessed: 0,
            created: 0,
            category: Category::Image,
            hidden: false,
            online: false,
        }
    }

    #[test]
    fn groups_resized_copies_but_not_different_images() {
        let dir = std::env::temp_dir().join(format!("see-all-similar-{}", std::process::id()));
        let _ = std::fs::remove_dir_all(&dir);
        std::fs::create_dir_all(&dir).unwrap();

        // El mismo degradado en dos tamaños, y el degradado invertido como imagen distinta
        let gradient = |w: u32, h: u32| ImageBuffer::from_fn(w, h, |x, _| Rgb([(x * 255 / w) as u8, 40, 90]));
        let inverted = ImageBuffer::from_fn(200, 150, |x, _| Rgb([255 - (x * 255 / 200) as u8, 40, 90]));
        gradient(400, 300).save(dir.join("grande.png")).unwrap();
        gradient(200, 150).save(dir.join("chica.png")).unwrap();
        inverted.save(dir.join("otra.png")).unwrap();

        let files = ["grande.png", "chica.png", "otra.png"].map(|name| entry(&dir.join(name))).to_vec();
        let report = find_similar_images(files, &AtomicBool::new(false), |_| {}).unwrap();

        assert_eq!(report.groups.len(), 1);
        assert_eq!(report.groups[0].images.len(), 2);
        assert_eq!(report.groups[0].images[0].width, 400);

        std::fs::remove_dir_all(dir).unwrap();
    }
}
