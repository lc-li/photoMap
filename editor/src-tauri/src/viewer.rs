use crate::db;
use crate::error::{AppError, AppResult};
use crate::types::Manifest;
use chrono::Utc;
use rusqlite::Connection;
use std::fs;
use std::path::Path;

/// viewer 模板。由 editor/scripts/prepare-viewer.mjs 在 tauri dev/build 之前
/// 把 viewer/dist/viewer.template.html 拷贝到这里。
const VIEWER_TEMPLATE: &str = include_str!("../assets/viewer.template.html");
const DATA_PLACEHOLDER: &str = "<!--PHOTOMAP_DATA-->";

pub fn build_manifest(conn: &Connection) -> AppResult<Manifest> {
    Ok(Manifest {
        version: 1,
        settings: db::get_settings(conn)?,
        markers: db::list_markers(conn)?,
        generated_at: Utc::now().to_rfc3339(),
    })
}

/// 生成 viewer.html + manifest.json + README.txt。
pub fn write_viewer_files(conn: &Connection, project_root: &Path) -> AppResult<()> {
    let manifest = build_manifest(conn)?;
    let data_json = serde_json::to_string(&manifest)?;

    if !VIEWER_TEMPLATE.contains(DATA_PLACEHOLDER) {
        return Err(AppError::msg(
            "viewer 模板缺少 <!--PHOTOMAP_DATA--> 占位符，请先执行 pnpm build:viewer",
        ));
    }

    let inject = format!(
        "<script>window.__PHOTOMAP_DATA__ = {};</script>",
        data_json
    );
    let html = VIEWER_TEMPLATE.replacen(DATA_PLACEHOLDER, &inject, 1);

    fs::write(project_root.join("viewer.html"), html)?;
    fs::write(
        project_root.join("manifest.json"),
        serde_json::to_string_pretty(&manifest)?,
    )?;
    fs::write(project_root.join("README.txt"), readme_text())?;
    Ok(())
}

fn readme_text() -> &'static str {
    "PhotoMap 旅行地图\n\n\
    观看：双击 viewer.html，系统默认浏览器会打开地图。\n\
    编辑：使用 PhotoMap 编辑器打开当前文件夹即可继续添加点位与媒体。\n\n\
    目录说明：\n\
      viewer.html   — 自包含的观看页，已内联所有元数据\n\
      manifest.json — 同样内容的只读快照（便于脚本使用）\n\
      project.db    — SQLite 编辑库（编辑器读写此文件）\n\
      media/        — 图片与视频原文件，以及缩略图/封面\n"
}
