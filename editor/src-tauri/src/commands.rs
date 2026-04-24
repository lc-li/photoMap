use crate::db;
use crate::error::{AppError, AppResult};
use crate::media;
use crate::state::{self, AppState};
use crate::types::{
    ImportResult, MapSettings, Marker, MarkerPatch, ProjectInfo, SettingsPatch,
};
use crate::viewer;
use crate::zip_pack;
use std::path::PathBuf;
use tauri::State;

#[tauri::command]
pub fn new_project(
    state: State<AppState>,
    path: String,
    title: String,
) -> AppResult<ProjectInfo> {
    let p = PathBuf::from(&path);
    let project = state::open_or_create(&p, true, &title)?;
    let info = state::project_info(&project)?;
    let mut guard = state.inner.lock().map_err(|e| AppError::msg(format!("{e}")))?;
    *guard = Some(project);
    Ok(info)
}

#[tauri::command]
pub fn open_project(state: State<AppState>, path: String) -> AppResult<ProjectInfo> {
    let p = PathBuf::from(&path);
    // 打开已有工程：不会重置 settings；若 DB 不存在则创建空 schema
    let project = state::open_or_create(&p, false, "旅行地图")?;
    let info = state::project_info(&project)?;
    let mut guard = state.inner.lock().map_err(|e| AppError::msg(format!("{e}")))?;
    *guard = Some(project);
    Ok(info)
}

#[tauri::command]
pub fn close_project(state: State<AppState>) -> AppResult<()> {
    let mut guard = state.inner.lock().map_err(|e| AppError::msg(format!("{e}")))?;
    *guard = None;
    Ok(())
}

#[tauri::command]
pub fn current_project(state: State<AppState>) -> AppResult<Option<ProjectInfo>> {
    let guard = state.inner.lock().map_err(|e| AppError::msg(format!("{e}")))?;
    match guard.as_ref() {
        Some(p) => Ok(Some(state::project_info(p)?)),
        None => Ok(None),
    }
}

#[tauri::command]
pub fn list_markers(state: State<AppState>) -> AppResult<Vec<Marker>> {
    state.with_project(|p| db::list_markers(&p.conn))
}

#[tauri::command]
pub fn create_marker(
    state: State<AppState>,
    lat: f64,
    lng: f64,
    patch: Option<MarkerPatch>,
) -> AppResult<Marker> {
    let patch = patch.unwrap_or_default();
    state.with_project(|p| db::create_marker(&p.conn, lat, lng, &patch))
}

#[tauri::command]
pub fn update_marker(
    state: State<AppState>,
    id: String,
    patch: MarkerPatch,
) -> AppResult<Marker> {
    state.with_project(|p| db::update_marker(&p.conn, &id, &patch))
}

#[tauri::command]
pub fn delete_marker(state: State<AppState>, id: String) -> AppResult<()> {
    state.with_project(|p| {
        let to_remove = db::delete_marker(&p.conn, &id)?;
        for rel in to_remove {
            let abs = p.root.join(&rel);
            if abs.exists() {
                let _ = std::fs::remove_file(&abs);
            }
        }
        Ok(())
    })
}

#[tauri::command]
pub fn get_settings(state: State<AppState>) -> AppResult<MapSettings> {
    state.with_project(|p| db::get_settings(&p.conn))
}

#[tauri::command]
pub fn update_settings(
    state: State<AppState>,
    patch: SettingsPatch,
) -> AppResult<MapSettings> {
    state.with_project(|p| db::update_settings(&p.conn, &patch))
}

#[tauri::command]
pub fn import_media(
    state: State<AppState>,
    marker_id: String,
    paths: Vec<String>,
) -> AppResult<ImportResult> {
    let sources: Vec<PathBuf> = paths.into_iter().map(PathBuf::from).collect();
    state.with_project(|p| media::import_many(&p.conn, &p.root, &marker_id, &sources))
}

#[tauri::command]
pub fn delete_media(state: State<AppState>, id: String) -> AppResult<()> {
    state.with_project(|p| {
        let (fp, tp) = db::delete_media(&p.conn, &id)?;
        for rel in [fp, tp] {
            if rel.is_empty() {
                continue;
            }
            let abs = p.root.join(&rel);
            if abs.exists() {
                let _ = std::fs::remove_file(&abs);
            }
        }
        Ok(())
    })
}

/// 看一批图片里第一个有 GPS 的坐标，用来在"拖图到地图"时建议 marker 位置。
#[tauri::command]
pub fn suggest_location(paths: Vec<String>) -> AppResult<Option<(f64, f64, Option<String>)>> {
    let sources: Vec<PathBuf> = paths.into_iter().map(PathBuf::from).collect();
    Ok(media::first_gps(&sources))
}

/// 生成 viewer.html + manifest.json + README.txt。
#[tauri::command]
pub fn build_viewer(state: State<AppState>) -> AppResult<()> {
    state.with_project(|p| viewer::write_viewer_files(&p.conn, &p.root))
}

/// 打包为 zip。output_path 指定 zip 输出位置。
#[tauri::command]
pub fn export_zip(state: State<AppState>, output_path: String) -> AppResult<u64> {
    let out = PathBuf::from(&output_path);
    state.with_project(|p| {
        // 导出前先刷新一次 viewer.html
        viewer::write_viewer_files(&p.conn, &p.root)?;
        zip_pack::pack_project(&p.root, &out)
    })
}
