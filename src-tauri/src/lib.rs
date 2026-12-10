mod cleanup;
mod commands;
mod duplicates;
mod error;
mod index;
mod model;
mod organizer;
mod scanner;
mod settings;
mod state;
mod system;
mod watcher;
mod workflows;

use state::AppState;
use tauri::Manager;

pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_opener::init())
        .setup(|app| {
            let data_dir = app.path().app_data_dir()?;
            app.manage(AppState::new(&data_dir));
            commands::scan::restore_last_index(app.handle());
            watcher::sync_downloads_watcher(app.handle());
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            commands::scan::start_scan,
            commands::scan::cancel_scan,
            commands::scan::get_summary,
            commands::cleanup::analyze_cleanup,
            commands::duplicates::start_duplicates,
            commands::duplicates::cancel_duplicates,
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
        ])
        .run(tauri::generate_context!())
        .expect("no se pudo iniciar la aplicación");
}
