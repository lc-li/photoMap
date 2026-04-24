use crate::error::AppResult;
use crate::types::{MapSettings, Marker, MarkerPatch, MediaItem, MediaType, SettingsPatch};
use chrono::Utc;
use rusqlite::{params, Connection, OptionalExtension, Row};
use std::collections::HashMap;

pub const SCHEMA_VERSION: i32 = 1;

pub fn init_schema(conn: &Connection) -> AppResult<()> {
    conn.execute_batch(
        r#"
        PRAGMA journal_mode = WAL;
        PRAGMA foreign_keys = ON;

        CREATE TABLE IF NOT EXISTS meta (
            key TEXT PRIMARY KEY,
            value TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS settings (
            key TEXT PRIMARY KEY,
            value TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS markers (
            id TEXT PRIMARY KEY,
            lat REAL NOT NULL,
            lng REAL NOT NULL,
            country TEXT,
            city TEXT,
            title TEXT,
            description TEXT,
            date_taken TEXT,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS media (
            id TEXT PRIMARY KEY,
            marker_id TEXT NOT NULL,
            type TEXT NOT NULL,
            file_path TEXT NOT NULL,
            thumb_path TEXT NOT NULL,
            width INTEGER,
            height INTEGER,
            duration REAL,
            taken_at TEXT,
            original_name TEXT,
            sort_order INTEGER NOT NULL DEFAULT 0,
            created_at TEXT NOT NULL,
            FOREIGN KEY(marker_id) REFERENCES markers(id) ON DELETE CASCADE
        );

        CREATE INDEX IF NOT EXISTS idx_media_marker ON media(marker_id);
        "#,
    )?;

    let existing: Option<String> = conn
        .query_row(
            "SELECT value FROM meta WHERE key = 'schema_version'",
            [],
            |r| r.get(0),
        )
        .optional()?;

    if existing.is_none() {
        conn.execute(
            "INSERT INTO meta(key, value) VALUES ('schema_version', ?)",
            params![SCHEMA_VERSION.to_string()],
        )?;
    }

    Ok(())
}

pub fn get_settings(conn: &Connection) -> AppResult<MapSettings> {
    let mut stmt = conn.prepare("SELECT key, value FROM settings")?;
    let rows = stmt
        .query_map([], |r| Ok((r.get::<_, String>(0)?, r.get::<_, String>(1)?)))?
        .collect::<Result<HashMap<String, String>, _>>()?;

    let mut s = MapSettings {
        title: rows.get("title").cloned().unwrap_or_else(|| "旅行地图".into()),
        description: rows.get("description").cloned(),
        author: rows.get("author").cloned(),
        zoom: rows.get("zoom").and_then(|v| v.parse().ok()),
        center: None,
    };
    if let (Some(lat), Some(lng)) = (
        rows.get("center_lat").and_then(|v| v.parse().ok()),
        rows.get("center_lng").and_then(|v| v.parse().ok()),
    ) {
        s.center = Some(crate::types::LatLng { lat, lng });
    }
    Ok(s)
}

pub fn init_default_settings(conn: &Connection, title: &str) -> AppResult<()> {
    let already: i32 = conn.query_row("SELECT COUNT(*) FROM settings", [], |r| r.get(0))?;
    if already == 0 {
        conn.execute(
            "INSERT INTO settings(key, value) VALUES ('title', ?)",
            params![title],
        )?;
    }
    Ok(())
}

pub fn update_settings(conn: &Connection, patch: &SettingsPatch) -> AppResult<MapSettings> {
    let mut kv: Vec<(String, Option<String>)> = vec![];
    if let Some(v) = &patch.title {
        kv.push(("title".into(), Some(v.clone())));
    }
    if let Some(v) = &patch.description {
        kv.push(("description".into(), Some(v.clone())));
    }
    if let Some(v) = &patch.author {
        kv.push(("author".into(), Some(v.clone())));
    }
    if let Some(v) = patch.zoom {
        kv.push(("zoom".into(), Some(v.to_string())));
    }
    if let Some(c) = &patch.center {
        kv.push(("center_lat".into(), Some(c.lat.to_string())));
        kv.push(("center_lng".into(), Some(c.lng.to_string())));
    }
    for (k, v) in kv {
        match v {
            Some(v) => {
                conn.execute(
                    "INSERT INTO settings(key, value) VALUES (?, ?) \
                     ON CONFLICT(key) DO UPDATE SET value = excluded.value",
                    params![k, v],
                )?;
            }
            None => {
                conn.execute("DELETE FROM settings WHERE key = ?", params![k])?;
            }
        }
    }
    get_settings(conn)
}

pub fn list_markers(conn: &Connection) -> AppResult<Vec<Marker>> {
    let mut stmt = conn.prepare(
        "SELECT id, lat, lng, country, city, title, description, date_taken, created_at, updated_at \
         FROM markers ORDER BY COALESCE(date_taken, created_at) ASC",
    )?;
    let markers: Vec<Marker> = stmt
        .query_map([], row_to_marker)?
        .collect::<Result<Vec<_>, _>>()?;

    // 一次性捞完所有媒体，再 in-memory 分组，避免 N+1
    let mut media_by_marker: HashMap<String, Vec<MediaItem>> = HashMap::new();
    let mut m_stmt = conn.prepare(
        "SELECT id, marker_id, type, file_path, thumb_path, width, height, duration, taken_at, original_name, sort_order \
         FROM media ORDER BY marker_id, sort_order ASC, id ASC",
    )?;
    let all_media: Vec<MediaItem> = m_stmt
        .query_map([], row_to_media)?
        .collect::<Result<Vec<_>, _>>()?;

    for m in all_media {
        media_by_marker
            .entry(m.marker_id.clone())
            .or_default()
            .push(m);
    }

    let mut out = markers;
    for marker in out.iter_mut() {
        if let Some(list) = media_by_marker.remove(&marker.id) {
            marker.media = list;
        }
    }
    Ok(out)
}

pub fn get_marker(conn: &Connection, id: &str) -> AppResult<Marker> {
    let mut marker: Marker = conn.query_row(
        "SELECT id, lat, lng, country, city, title, description, date_taken, created_at, updated_at \
         FROM markers WHERE id = ?",
        params![id],
        row_to_marker,
    )?;
    let mut stmt = conn.prepare(
        "SELECT id, marker_id, type, file_path, thumb_path, width, height, duration, taken_at, original_name, sort_order \
         FROM media WHERE marker_id = ? ORDER BY sort_order ASC, id ASC",
    )?;
    marker.media = stmt
        .query_map(params![id], row_to_media)?
        .collect::<Result<Vec<_>, _>>()?;
    Ok(marker)
}

pub fn create_marker(
    conn: &Connection,
    lat: f64,
    lng: f64,
    patch: &MarkerPatch,
) -> AppResult<Marker> {
    let id = uuid::Uuid::new_v4().to_string();
    let now = Utc::now().to_rfc3339();
    conn.execute(
        "INSERT INTO markers(id, lat, lng, country, city, title, description, date_taken, created_at, updated_at) \
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
        params![
            id,
            lat,
            lng,
            patch.country,
            patch.city,
            patch.title,
            patch.description,
            patch.date_taken,
            now,
            now
        ],
    )?;
    get_marker(conn, &id)
}

pub fn update_marker(conn: &Connection, id: &str, patch: &MarkerPatch) -> AppResult<Marker> {
    let now = Utc::now().to_rfc3339();
    // 每个字段都 COALESCE：传 null 代表清空，未传字段不影响。
    // 由于 serde 反序列化时 None 无法区分 "缺省" 与 "传了 null"，我们把
    // 所有字段作为普通可选传入；调用方想清空请传空字符串，再由前端转。
    // 为简化，这里把字段直接覆盖（None -> NULL），前端若不想改就传现值。
    conn.execute(
        "UPDATE markers SET \
           lat = COALESCE(?, lat), \
           lng = COALESCE(?, lng), \
           country = ?, \
           city = ?, \
           title = ?, \
           description = ?, \
           date_taken = ?, \
           updated_at = ? \
         WHERE id = ?",
        params![
            patch.lat,
            patch.lng,
            patch.country,
            patch.city,
            patch.title,
            patch.description,
            patch.date_taken,
            now,
            id
        ],
    )?;
    get_marker(conn, id)
}

pub fn delete_marker(conn: &Connection, id: &str) -> AppResult<Vec<String>> {
    // 返回被删除的媒体文件的相对路径，供调用方清理磁盘
    let mut paths: Vec<String> = vec![];
    let mut stmt =
        conn.prepare("SELECT file_path, thumb_path FROM media WHERE marker_id = ?")?;
    let rows = stmt.query_map(params![id], |r| {
        Ok((r.get::<_, String>(0)?, r.get::<_, String>(1)?))
    })?;
    for row in rows {
        let (a, b) = row?;
        paths.push(a);
        if !b.is_empty() {
            paths.push(b);
        }
    }
    conn.execute("DELETE FROM markers WHERE id = ?", params![id])?;
    Ok(paths)
}

pub fn insert_media(conn: &Connection, m: &MediaItem) -> AppResult<()> {
    let now = Utc::now().to_rfc3339();
    conn.execute(
        "INSERT INTO media(id, marker_id, type, file_path, thumb_path, width, height, duration, \
                           taken_at, original_name, sort_order, created_at) \
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
        params![
            m.id,
            m.marker_id,
            m.media_type.as_str(),
            m.file_path,
            m.thumb_path,
            m.width,
            m.height,
            m.duration,
            m.taken_at,
            m.original_name,
            m.sort_order,
            now
        ],
    )?;
    Ok(())
}

pub fn next_sort_order(conn: &Connection, marker_id: &str) -> AppResult<i32> {
    let v: Option<i32> = conn.query_row(
        "SELECT MAX(sort_order) FROM media WHERE marker_id = ?",
        params![marker_id],
        |r| r.get(0),
    )?;
    Ok(v.map(|x| x + 1).unwrap_or(0))
}

pub fn delete_media(conn: &Connection, id: &str) -> AppResult<(String, String)> {
    let (fp, tp): (String, String) = conn.query_row(
        "SELECT file_path, thumb_path FROM media WHERE id = ?",
        params![id],
        |r| Ok((r.get(0)?, r.get(1)?)),
    )?;
    conn.execute("DELETE FROM media WHERE id = ?", params![id])?;
    Ok((fp, tp))
}

fn row_to_marker(r: &Row) -> rusqlite::Result<Marker> {
    Ok(Marker {
        id: r.get(0)?,
        lat: r.get(1)?,
        lng: r.get(2)?,
        country: r.get(3)?,
        city: r.get(4)?,
        title: r.get(5)?,
        description: r.get(6)?,
        date_taken: r.get(7)?,
        created_at: r.get(8)?,
        updated_at: r.get(9)?,
        media: vec![],
    })
}

fn row_to_media(r: &Row) -> rusqlite::Result<MediaItem> {
    let type_str: String = r.get(2)?;
    let media_type = MediaType::from_str(&type_str).unwrap_or(MediaType::Photo);
    Ok(MediaItem {
        id: r.get(0)?,
        marker_id: r.get(1)?,
        media_type,
        file_path: r.get(3)?,
        thumb_path: r.get(4)?,
        width: r.get(5)?,
        height: r.get(6)?,
        duration: r.get(7)?,
        taken_at: r.get(8)?,
        original_name: r.get(9)?,
        sort_order: r.get(10)?,
    })
}
