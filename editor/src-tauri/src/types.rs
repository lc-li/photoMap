use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Copy, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "lowercase")]
pub enum MediaType {
    Photo,
    Video,
}

impl MediaType {
    pub fn as_str(&self) -> &'static str {
        match self {
            MediaType::Photo => "photo",
            MediaType::Video => "video",
        }
    }
    pub fn from_str(s: &str) -> Option<Self> {
        match s {
            "photo" => Some(Self::Photo),
            "video" => Some(Self::Video),
            _ => None,
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct MediaItem {
    pub id: String,
    pub marker_id: String,
    #[serde(rename = "type")]
    pub media_type: MediaType,
    /// 相对工程根目录，如 media/photos/7f2a.jpg
    pub file_path: String,
    /// 相对路径（缩略图或视频封面）
    pub thumb_path: String,
    pub width: Option<u32>,
    pub height: Option<u32>,
    /// 视频时长（秒），照片为 None
    pub duration: Option<f64>,
    pub taken_at: Option<String>,
    pub original_name: Option<String>,
    pub sort_order: i32,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Marker {
    pub id: String,
    pub lat: f64,
    pub lng: f64,
    pub country: Option<String>,
    pub city: Option<String>,
    pub title: Option<String>,
    pub description: Option<String>,
    pub date_taken: Option<String>,
    pub created_at: String,
    pub updated_at: String,
    #[serde(default)]
    pub media: Vec<MediaItem>,
}

#[derive(Debug, Clone, Serialize, Deserialize, Default)]
#[serde(rename_all = "camelCase")]
pub struct LatLng {
    pub lat: f64,
    pub lng: f64,
}

#[derive(Debug, Clone, Serialize, Deserialize, Default)]
#[serde(rename_all = "camelCase")]
pub struct MapSettings {
    pub title: String,
    #[serde(default)]
    pub description: Option<String>,
    #[serde(default)]
    pub center: Option<LatLng>,
    #[serde(default)]
    pub zoom: Option<u32>,
    #[serde(default)]
    pub author: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ProjectInfo {
    pub root: String,
    pub settings: MapSettings,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Manifest {
    pub version: u32,
    pub settings: MapSettings,
    pub markers: Vec<Marker>,
    pub generated_at: String,
}

/// 用于 create_marker / update_marker 的补丁；所有字段可选。
#[derive(Debug, Clone, Serialize, Deserialize, Default)]
#[serde(rename_all = "camelCase")]
pub struct MarkerPatch {
    pub lat: Option<f64>,
    pub lng: Option<f64>,
    pub country: Option<String>,
    pub city: Option<String>,
    pub title: Option<String>,
    pub description: Option<String>,
    pub date_taken: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize, Default)]
#[serde(rename_all = "camelCase")]
pub struct SettingsPatch {
    pub title: Option<String>,
    pub description: Option<String>,
    pub center: Option<LatLng>,
    pub zoom: Option<u32>,
    pub author: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ImportResult {
    pub items: Vec<MediaItem>,
    pub skipped: Vec<ImportSkip>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ImportSkip {
    pub path: String,
    pub reason: String,
}
