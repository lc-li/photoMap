mod commands;
mod db;
mod error;
mod media;
mod state;
mod types;
mod viewer;
mod zip_pack;

use state::AppState;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_shell::init())
        .setup(|app| {
            if cfg!(debug_assertions) {
                app.handle().plugin(
                    tauri_plugin_log::Builder::default()
                        .level(log::LevelFilter::Info)
                        .build(),
                )?;
            }
            Ok(())
        })
        .manage(AppState::default())
        .invoke_handler(tauri::generate_handler![
            commands::new_project,
            commands::open_project,
            commands::close_project,
            commands::current_project,
            commands::list_markers,
            commands::create_marker,
            commands::update_marker,
            commands::delete_marker,
            commands::get_settings,
            commands::update_settings,
            commands::import_media,
            commands::delete_media,
            commands::suggest_location,
            commands::build_viewer,
            commands::export_zip,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
