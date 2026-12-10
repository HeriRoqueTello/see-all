//! Miniaturas de fotos para las listas y grillas. Se generan a pedido en hilos de fondo
//! y se sirven por el protocolo `thumb://`, sin pasar por JSON.

mod cache;

pub use cache::ThumbnailCache;

use crate::model::{is_online_only, now_unix_seconds, to_unix_seconds};
use crate::state::AppState;
use image::codecs::jpeg::JpegEncoder;
use image::{DynamicImage, ImageDecoder, ImageReader};
use std::path::Path;
use std::sync::OnceLock;
use tauri::http::{Request, Response, StatusCode};
use tauri::{AppHandle, Manager, UriSchemeResponder};

pub const PROTOCOL: &str = "thumb";
/// Lado máximo de una miniatura, en píxeles.
const THUMBNAIL_SIDE: u32 = 256;
const JPEG_QUALITY: u8 = 80;
/// Hilos que generan miniaturas: pocos, para no competir con la ventana ni con un escaneo.
const WORKERS: usize = 2;

/// Atiende un pedido `thumb://localhost/<ruta codificada>` en un hilo de fondo.
pub fn serve(app: AppHandle, request: Request<Vec<u8>>, responder: UriSchemeResponder) {
    let encoded = request.uri().path().trim_start_matches('/').to_owned();
    workers().spawn(move || {
        let path = percent_encoding::percent_decode_str(&encoded).decode_utf8_lossy().into_owned();
        let response = match app.state::<AppState>().thumbnails.as_ref().and_then(|cache| thumbnail_for(cache, Path::new(&path))) {
            Some(bytes) => Response::builder()
                .header("Content-Type", "image/jpeg")
                .header("Cache-Control", "max-age=300")
                .body(bytes),
            None => Response::builder().status(StatusCode::NOT_FOUND).body(Vec::new()),
        };
        if let Ok(response) = response {
            responder.respond(response);
        }
    });
}

fn workers() -> &'static rayon::ThreadPool {
    static POOL: OnceLock<rayon::ThreadPool> = OnceLock::new();
    POOL.get_or_init(|| {
        rayon::ThreadPoolBuilder::new()
            .num_threads(WORKERS)
            .thread_name(|i| format!("see-all-thumbnails-{i}"))
            .start_handler(|_| crate::system::priority::enter_background_mode())
            .build()
            .expect("no se pudo crear el grupo de hilos de miniaturas")
    })
}

/// Miniatura JPEG de una foto, desde la caché o generada en el momento.
/// Nunca toca archivos del celular o la nube, porque leerlos los descarga.
fn thumbnail_for(cache: &ThumbnailCache, path: &Path) -> Option<Vec<u8>> {
    let metadata = std::fs::metadata(path).ok()?;
    let path_text = path.to_string_lossy();
    if !metadata.is_file() || is_online_only(&metadata, &path_text) {
        return None;
    }

    // La clave cambia si el archivo cambia, así nunca se muestra una miniatura vieja
    let key = format!("{path_text}|{}|{}", metadata.len(), to_unix_seconds(metadata.modified()));
    let now = now_unix_seconds();
    if let Some(bytes) = cache.get(&key, now) {
        return Some(bytes);
    }

    let bytes = render(path)?;
    cache.put(&key, &bytes, now);
    Some(bytes)
}

/// Decodifica la foto, la gira según su EXIF, la achica y la comprime en JPEG.
fn render(path: &Path) -> Option<Vec<u8>> {
    let mut decoder = ImageReader::open(path).ok()?.with_guessed_format().ok()?.into_decoder().ok()?;
    let orientation = decoder.orientation().ok();
    let mut image = DynamicImage::from_decoder(decoder).ok()?;
    if let Some(orientation) = orientation {
        image.apply_orientation(orientation);
    }

    let thumbnail = image.thumbnail(THUMBNAIL_SIDE, THUMBNAIL_SIDE).to_rgb8();
    let mut bytes = Vec::new();
    JpegEncoder::new_with_quality(&mut bytes, JPEG_QUALITY).encode_image(&thumbnail).ok()?;
    Some(bytes)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn renders_and_caches_a_small_jpeg() {
        let dir = std::env::temp_dir().join(format!("see-all-thumb-test-{}", std::process::id()));
        std::fs::create_dir_all(&dir).unwrap();
        let photo = dir.join("foto.png");
        image::RgbImage::from_fn(1000, 500, |x, _| image::Rgb([(x % 255) as u8, 80, 160])).save(&photo).unwrap();
        let cache = ThumbnailCache::open(&dir.join("thumbs.db")).unwrap();

        let bytes = thumbnail_for(&cache, &photo).unwrap();
        let thumbnail = image::load_from_memory(&bytes).unwrap();
        assert_eq!((thumbnail.width(), thumbnail.height()), (256, 128));
        assert!(cache.size() > 0);
        assert_eq!(thumbnail_for(&cache, &photo).unwrap(), bytes);

        drop(cache);
        let _ = std::fs::remove_dir_all(dir);
    }
}
