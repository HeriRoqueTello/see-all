mod commands;
mod error;
mod index;
mod model;
mod organizer;
mod scanner;
mod state;
mod system;

use state::AppState;
use tauri::Manager;

const JOURNAL_FILE: &str = "organize-journal.json";

pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_opener::init())
        .setup(|app| {
            let journal_file = app.path().app_data_dir()?.join(JOURNAL_FILE);
            app.manage(AppState::new(journal_file));
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            commands::scan::start_scan,
            commands::scan::cancel_scan,
            commands::scan::get_summary,
            commands::files::query_files,
            commands::files::top_dirs,
            commands::files::trash_files,
            commands::files::open_path,
            commands::files::reveal_path,
            commands::organizer::organize_preview,
            commands::organizer::organize_apply,
            commands::organizer::organize_undo,
            commands::organizer::organize_history,
            commands::system::list_drives,
            commands::system::known_folders,
        ])
        .run(tauri::generate_context!())
        .expect("no se pudo iniciar la aplicación");
}
