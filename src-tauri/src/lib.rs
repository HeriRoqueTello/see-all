mod cleanup;
mod commands;
mod desktop;
mod duplicates;
mod error;
mod history;
mod i18n;
mod index;
mod jobs;
mod logging;
mod media;
mod model;
mod organizer;
mod scanner;
mod settings;
mod state;
mod system;
mod thumbnails;
mod watcher;
mod workflows;

use desktop::launch::{self, LaunchRequest, EVENT_LAUNCH_REQUEST, MINIMIZED_FLAG};
use desktop::show_main_window;
use state::AppState;
use tauri::{AppHandle, Emitter, Manager, RunEvent};

/// Administrador de memoria más rápido que el de Windows cuando muchos hilos crean y liberan
/// millones de textos a la vez, como durante el escaneo.
#[global_allocator]
static GLOBAL: mimalloc::MiMalloc = mimalloc::MiMalloc;

pub fn run() {
    system::priority::configure_worker_pool();

    let app = tauri::Builder::default()
        // Debe ir primero: si la app ya está abierta, le pasa los argumentos y cierra la nueva
        .plugin(tauri_plugin_single_instance::init(|app, args, _cwd| {
            show_main_window(app);
            if let Some(request) = launch::parse(&args) {
                let _ = app.emit(EVENT_LAUNCH_REQUEST, request);
            }
        }))
        .plugin(tauri_plugin_autostart::init(
            tauri_plugin_autostart::MacosLauncher::LaunchAgent,
            Some(vec![MINIMIZED_FLAG]),
        ))
        .plugin(tauri_plugin_notification::init())
        .plugin(tauri_plugin_updater::Builder::new().build())
        .plugin(tauri_plugin_process::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_opener::init())
        .register_asynchronous_uri_scheme_protocol(thumbnails::PROTOCOL, |context, request, responder| {
            thumbnails::serve(context.app_handle().clone(), request, responder);
        })
        .setup(|app| {
            let data_dir = app.path().app_data_dir()?;
            logging::init(&data_dir);
            app.manage(AppState::new(&data_dir));
            start_desktop_integration(app.handle())?;
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            commands::scan::start_scan,
            commands::scan::cancel_scan,
            commands::scan::get_summary,
            commands::scan::rescan_folder,
            commands::cleanup::analyze_cleanup,
            commands::cleanup::find_caches,
            commands::cleanup::recycle_bin_info,
            commands::cleanup::empty_recycle_bin,
            commands::cleanup::system_files,
            commands::duplicates::start_duplicates,
            commands::duplicates::cancel_duplicates,
            commands::history::scan_history,
            commands::history::compare_scans,
            commands::media::start_similar,
            commands::media::cancel_similar,
            commands::files::query_files,
            commands::files::top_dirs,
            commands::files::dir_children,
            commands::files::trash_files,
            commands::files::move_paths,
            commands::files::rename_path,
            commands::files::export_csv,
            commands::files::get_preview,
            commands::files::open_path,
            commands::files::reveal_path,
            commands::organizer::organize_preview,
            commands::organizer::organize_apply,
            commands::organizer::organize_undo,
            commands::organizer::organize_history,
            commands::settings::get_settings,
            commands::settings::update_settings,
            commands::system::list_drives,
            commands::system::known_folders,
            commands::system::take_launch_request,
            commands::system::list_programs,
            commands::system::uninstall_program,
            commands::thumbnails::thumbnail_cache_size,
            commands::thumbnails::clear_thumbnail_cache,
        ])
        .build(tauri::generate_context!())
        .expect("no se pudo iniciar la aplicación");

    app.run(|app, event| {
        // Con "cerrar a la bandeja" la ventana se destruye (libera cientos de MB del navegador interno)
        // pero el motor sigue vivo en la bandeja. "Salir" del menú de la bandeja pide un código y sí cierra.
        if let RunEvent::ExitRequested { code: None, api, .. } = event {
            if app.state::<AppState>().settings.read().close_to_tray {
                api.prevent_exit();
            }
        }
    });
}

/// Bandeja, índice guardado, ajustes del sistema, avisos de disco y pedido de apertura inicial.
fn start_desktop_integration(app: &AppHandle) -> tauri::Result<()> {
    let args: Vec<String> = std::env::args().collect();
    let request: Option<LaunchRequest> = launch::parse(&args);
    *app.state::<AppState>().pending_launch.lock() = request;

    desktop::tray::create(app)?;
    commands::scan::restore_last_index(app);
    desktop::apply_system_settings(app);
    desktop::disk_monitor::start(app);

    // Al iniciar con Windows arranca solo en la bandeja, sin crear la ventana; en cualquier otro caso se muestra
    if !launch::started_minimized(&args) {
        show_main_window(app);
    }
    Ok(())
}
