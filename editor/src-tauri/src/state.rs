use crate::db;
use crate::error::{AppError, AppResult};
use crate::types::{MapSettings, ProjectInfo};
use rusqlite::Connection;
use std::path::{Path, PathBuf};
use std::sync::Mutex;

pub struct ProjectState {
    pub root: PathBuf,
    pub conn: Connection,
}

#[derive(Default)]
pub struct AppState {
    pub inner: Mutex<Option<ProjectState>>,
}

impl AppState {
    pub fn with_project<F, R>(&self, f: F) -> AppResult<R>
    where
        F: FnOnce(&ProjectState) -> AppResult<R>,
    {
        let guard = self
            .inner
            .lock()
            .map_err(|e| AppError::msg(format!("state lock poisoned: {e}")))?;
        let project = guard.as_ref().ok_or(AppError::NoProjectOpen)?;
        f(project)
    }
}

pub fn open_or_create(path: &Path, is_new: bool, title: &str) -> AppResult<ProjectState> {
    std::fs::create_dir_all(path)?;

    if is_new {
        let media_root = path.join("media");
        std::fs::create_dir_all(media_root.join("photos"))?;
        std::fs::create_dir_all(media_root.join("videos"))?;
    }

    let db_path = path.join("project.db");
    let conn = Connection::open(&db_path)?;
    db::init_schema(&conn)?;
    if is_new {
        db::init_default_settings(&conn, title)?;
    }
    Ok(ProjectState {
        root: path.to_path_buf(),
        conn,
    })
}

pub fn project_info(project: &ProjectState) -> AppResult<ProjectInfo> {
    let settings: MapSettings = db::get_settings(&project.conn)?;
    Ok(ProjectInfo {
        root: project.root.to_string_lossy().into_owned(),
        settings,
    })
}
