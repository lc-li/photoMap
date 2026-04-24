use crate::db;
use crate::error::{AppError, AppResult};
use crate::types::{ImportResult, ImportSkip, MediaItem, MediaType};
use image::imageops::FilterType;
use image::GenericImageView;
use rusqlite::Connection;
use std::fs::{self, File};
use std::io::{BufReader, Read};
use std::path::{Path, PathBuf};

pub const THUMB_SIZE: u32 = 400;
pub const PHOTOS_DIR: &str = "media/photos";
pub const VIDEOS_DIR: &str = "media/videos";

/// 照片 MIME 识别（基于扩展名）。
fn kind_of(path: &Path) -> Option<MediaType> {
    let ext = path
        .extension()
        .and_then(|s| s.to_str())
        .map(|s| s.to_ascii_lowercase())
        .unwrap_or_default();
    match ext.as_str() {
        "jpg" | "jpeg" | "png" | "webp" | "bmp" | "gif" => Some(MediaType::Photo),
        "mp4" | "mov" | "m4v" | "webm" => Some(MediaType::Video),
        _ => None,
    }
}

/// 对文件内容做 blake3，取前 8 字节转 hex 作为短 ID。
fn short_hash(path: &Path) -> AppResult<String> {
    let f = File::open(path)?;
    let mut reader = BufReader::new(f);
    let mut hasher = blake3::Hasher::new();
    let mut buf = [0u8; 64 * 1024];
    loop {
        let n = reader.read(&mut buf)?;
        if n == 0 {
            break;
        }
        hasher.update(&buf[..n]);
    }
    let hash = hasher.finalize();
    let hex = hex_short(hash.as_bytes(), 8);
    Ok(hex)
}

fn hex_short(bytes: &[u8], n: usize) -> String {
    let mut s = String::with_capacity(n * 2);
    for b in bytes.iter().take(n) {
        s.push_str(&format!("{:02x}", b));
    }
    s
}

pub struct ExifSummary {
    pub taken_at: Option<String>,
    pub gps: Option<(f64, f64)>,
}

fn read_exif(path: &Path) -> ExifSummary {
    let mut summary = ExifSummary {
        taken_at: None,
        gps: None,
    };
    let file = match File::open(path) {
        Ok(f) => f,
        Err(_) => return summary,
    };
    let mut reader = BufReader::new(file);
    let exif = match exif::Reader::new().read_from_container(&mut reader) {
        Ok(e) => e,
        Err(_) => return summary,
    };

    if let Some(f) = exif.get_field(exif::Tag::DateTimeOriginal, exif::In::PRIMARY) {
        let s = f.display_value().to_string();
        // EXIF 格式通常是 "YYYY:MM:DD HH:MM:SS"，把前 10 位的冒号换成短横线
        let s = normalize_exif_datetime(&s);
        summary.taken_at = Some(s);
    }

    let lat = gps_to_decimal(&exif, exif::Tag::GPSLatitude, exif::Tag::GPSLatitudeRef);
    let lng = gps_to_decimal(&exif, exif::Tag::GPSLongitude, exif::Tag::GPSLongitudeRef);
    if let (Some(lat), Some(lng)) = (lat, lng) {
        summary.gps = Some((lat, lng));
    }
    summary
}

fn normalize_exif_datetime(s: &str) -> String {
    // "2024:07:18 18:42:31" -> "2024-07-18T18:42:31"
    let s = s.trim().trim_matches('"');
    if s.len() >= 19 {
        let date = s[..10].replace(':', "-");
        let time = &s[11..19];
        return format!("{}T{}", date, time);
    }
    s.to_string()
}

fn gps_to_decimal(
    exif: &exif::Exif,
    tag_value: exif::Tag,
    tag_ref: exif::Tag,
) -> Option<f64> {
    let value_field = exif.get_field(tag_value, exif::In::PRIMARY)?;
    let ref_field = exif.get_field(tag_ref, exif::In::PRIMARY)?;

    let parts: Vec<exif::Rational> = match value_field.value {
        exif::Value::Rational(ref v) => v.clone(),
        _ => return None,
    };
    if parts.len() < 3 {
        return None;
    }
    let deg = parts[0].to_f64();
    let min = parts[1].to_f64();
    let sec = parts[2].to_f64();
    let mut dec = deg + min / 60.0 + sec / 3600.0;

    let ref_str = ref_field.display_value().to_string();
    let ref_trim = ref_str.trim_matches(|c: char| c == '"' || c.is_whitespace());
    if ref_trim.eq_ignore_ascii_case("s") || ref_trim.eq_ignore_ascii_case("w") {
        dec = -dec;
    }
    Some(dec)
}

fn image_dimensions(path: &Path) -> Option<(u32, u32)> {
    image::open(path).ok().map(|img| img.dimensions())
}

/// 从原始路径拷贝到工程内，生成缩略图，返回写入 DB 的 MediaItem。
/// 对视频：只拷贝原始文件（封面留到 ffmpeg 接入后再做）。
pub fn import_one(
    conn: &Connection,
    project_root: &Path,
    marker_id: &str,
    source: &Path,
) -> AppResult<Result<MediaItem, ImportSkip>> {
    let kind = match kind_of(source) {
        Some(k) => k,
        None => {
            return Ok(Err(ImportSkip {
                path: source.to_string_lossy().into_owned(),
                reason: "不支持的文件格式".into(),
            }));
        }
    };

    let hash = short_hash(source)?;
    let ext = source
        .extension()
        .and_then(|s| s.to_str())
        .unwrap_or("bin")
        .to_ascii_lowercase();

    let (dir_rel, ext_out) = match kind {
        MediaType::Photo => (PHOTOS_DIR, ext.clone()),
        MediaType::Video => (VIDEOS_DIR, ext.clone()),
    };
    let dir_abs = project_root.join(dir_rel);
    fs::create_dir_all(&dir_abs)?;

    let file_name = format!("{}.{}", hash, ext_out);
    let file_rel = format!("{}/{}", dir_rel, file_name);
    let file_abs = project_root.join(&file_rel);

    if !file_abs.exists() {
        fs::copy(source, &file_abs)?;
    }

    let mut media_item = MediaItem {
        id: hash.clone(),
        marker_id: marker_id.to_string(),
        media_type: kind,
        file_path: file_rel.clone(),
        thumb_path: String::new(),
        width: None,
        height: None,
        duration: None,
        taken_at: None,
        original_name: source
            .file_name()
            .and_then(|s| s.to_str())
            .map(str::to_string),
        sort_order: db::next_sort_order(conn, marker_id)?,
    };

    match kind {
        MediaType::Photo => {
            let thumb_rel = format!("{}/{}.thumb.jpg", dir_rel, hash);
            let thumb_abs = project_root.join(&thumb_rel);
            if !thumb_abs.exists() {
                make_thumbnail(&file_abs, &thumb_abs, THUMB_SIZE)?;
            }
            media_item.thumb_path = thumb_rel;
            if let Some((w, h)) = image_dimensions(&file_abs) {
                media_item.width = Some(w);
                media_item.height = Some(h);
            }
            let exif = read_exif(&file_abs);
            media_item.taken_at = exif.taken_at;
        }
        MediaType::Video => {
            // TODO(ffmpeg): 后续接入 sidecar 抽第一帧做封面
            media_item.thumb_path = file_rel.clone();
        }
    }

    db::insert_media(conn, &media_item)?;
    Ok(Ok(media_item))
}

pub fn import_many(
    conn: &Connection,
    project_root: &Path,
    marker_id: &str,
    sources: &[PathBuf],
) -> AppResult<ImportResult> {
    let mut items = Vec::new();
    let mut skipped = Vec::new();
    for src in sources {
        match import_one(conn, project_root, marker_id, src) {
            Ok(Ok(item)) => items.push(item),
            Ok(Err(skip)) => skipped.push(skip),
            Err(e) => skipped.push(ImportSkip {
                path: src.to_string_lossy().into_owned(),
                reason: e.to_string(),
            }),
        }
    }
    Ok(ImportResult { items, skipped })
}

/// 读取一批图片的 EXIF，返回它们中含 GPS 的第一个作为推荐坐标（供自动落点）。
/// 用在"拖拽图片到空白地图自动建 marker"的场景。
pub fn first_gps(paths: &[PathBuf]) -> Option<(f64, f64, Option<String>)> {
    for p in paths {
        if !matches!(kind_of(p), Some(MediaType::Photo)) {
            continue;
        }
        let exif = read_exif(p);
        if let Some((lat, lng)) = exif.gps {
            return Some((lat, lng, exif.taken_at));
        }
    }
    None
}

fn make_thumbnail(src: &Path, dest: &Path, max_side: u32) -> AppResult<()> {
    let img = image::open(src).map_err(AppError::Image)?;
    let (w, h) = img.dimensions();
    let resized = if w.max(h) > max_side {
        img.resize(max_side, max_side, FilterType::Triangle)
    } else {
        img
    };
    let rgb = resized.to_rgb8();
    if let Some(parent) = dest.parent() {
        fs::create_dir_all(parent)?;
    }
    rgb.save_with_format(dest, image::ImageFormat::Jpeg)?;
    Ok(())
}
