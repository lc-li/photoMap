export type MediaType = 'photo' | 'video';

export interface MediaItem {
  id: string;
  markerId: string;
  type: MediaType;
  /** 相对工程根目录的路径，例如 media/photos/7f2a.jpg */
  filePath: string;
  /** 图片缩略图或视频封面（相对路径） */
  thumbPath: string;
  width?: number;
  height?: number;
  /** 视频时长（秒）；照片为 undefined */
  duration?: number;
  /** 拍摄时间（ISO 字符串） */
  takenAt?: string;
  /** 原文件名（仅作者端可见，便于追溯） */
  originalName?: string;
  sortOrder: number;
}

export interface Marker {
  id: string;
  lat: number;
  lng: number;
  country?: string;
  city?: string;
  title?: string;
  description?: string;
  /** marker 代表时间，通常取最早一张媒体的拍摄时间 */
  dateTaken?: string;
  createdAt: string;
  updatedAt: string;
  media: MediaItem[];
}

export interface MapSettings {
  title: string;
  description?: string;
  /** 初始中心 */
  center?: { lat: number; lng: number };
  /** 初始缩放 */
  zoom?: number;
  /** 作者署名 */
  author?: string;
}

export interface Manifest {
  /** Manifest 版本号，用于将来格式升级 */
  version: 1;
  settings: MapSettings;
  markers: Marker[];
  /** 生成时间 */
  generatedAt: string;
}

/** viewer.html 中的全局变量名 */
export const VIEWER_DATA_GLOBAL = '__PHOTOMAP_DATA__';

/**
 * viewer 端读取全局数据的工具
 * viewer.html 里会有一段 <script>window.__PHOTOMAP_DATA__ = {...}</script>
 */
export function readViewerData(): Manifest | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as Record<string, unknown>;
  const data = w[VIEWER_DATA_GLOBAL];
  if (!data) return null;
  return data as Manifest;
}

/* ------------------------------------------------------------------ */
/*  WGS84 ↔ GCJ-02 坐标转换                                            */
/*                                                                    */
/*  工程里统一存 WGS84（EXIF/GPS 的标准），但为了显示中文地名，       */
/*  底图用的是高德瓦片（GCJ-02 / 俗称"火星坐标"）。叠加时需把         */
/*  WGS84 转为 GCJ-02 才能让 pin 精确落在地图上；反之点击地图时把     */
/*  GCJ-02 转回 WGS84 再入库。境外坐标直接透传，两者一致。            */
/* ------------------------------------------------------------------ */

const GEO_PI = Math.PI;
// 克拉索夫斯基椭球长半轴
const GEO_A = 6378245.0;
// 第一偏心率平方
const GEO_EE = 0.006693421622965943;

/** 是否在境外（含港澳台近海）——境外直接透传，不做偏移。 */
function outOfChina(lat: number, lng: number): boolean {
  if (lng < 72.004 || lng > 137.8347) return true;
  if (lat < 0.8293 || lat > 55.8271) return true;
  return false;
}

function gcjTransformLat(x: number, y: number): number {
  let ret =
    -100.0 +
    2.0 * x +
    3.0 * y +
    0.2 * y * y +
    0.1 * x * y +
    0.2 * Math.sqrt(Math.abs(x));
  ret += ((20.0 * Math.sin(6.0 * x * GEO_PI) + 20.0 * Math.sin(2.0 * x * GEO_PI)) * 2.0) / 3.0;
  ret += ((20.0 * Math.sin(y * GEO_PI) + 40.0 * Math.sin((y / 3.0) * GEO_PI)) * 2.0) / 3.0;
  ret +=
    ((160.0 * Math.sin((y / 12.0) * GEO_PI) + 320 * Math.sin((y * GEO_PI) / 30.0)) * 2.0) / 3.0;
  return ret;
}

function gcjTransformLng(x: number, y: number): number {
  let ret =
    300.0 +
    x +
    2.0 * y +
    0.1 * x * x +
    0.1 * x * y +
    0.1 * Math.sqrt(Math.abs(x));
  ret += ((20.0 * Math.sin(6.0 * x * GEO_PI) + 20.0 * Math.sin(2.0 * x * GEO_PI)) * 2.0) / 3.0;
  ret += ((20.0 * Math.sin(x * GEO_PI) + 40.0 * Math.sin((x / 3.0) * GEO_PI)) * 2.0) / 3.0;
  ret +=
    ((150.0 * Math.sin((x / 12.0) * GEO_PI) + 300.0 * Math.sin((x / 30.0) * GEO_PI)) * 2.0) / 3.0;
  return ret;
}

/** WGS84 → GCJ-02（高德/腾讯/百度底图之前的公共基准）。 */
export function wgs84ToGcj02(lat: number, lng: number): [number, number] {
  if (outOfChina(lat, lng)) return [lat, lng];
  let dLat = gcjTransformLat(lng - 105.0, lat - 35.0);
  let dLng = gcjTransformLng(lng - 105.0, lat - 35.0);
  const radLat = (lat / 180.0) * GEO_PI;
  let magic = Math.sin(radLat);
  magic = 1 - GEO_EE * magic * magic;
  const sqrtMagic = Math.sqrt(magic);
  dLat = (dLat * 180.0) / (((GEO_A * (1 - GEO_EE)) / (magic * sqrtMagic)) * GEO_PI);
  dLng = (dLng * 180.0) / ((GEO_A / sqrtMagic) * Math.cos(radLat) * GEO_PI);
  return [lat + dLat, lng + dLng];
}

/**
 * GCJ-02 → WGS84（近似逆变换）。
 * 一次迭代误差 < 1 米，对旅行照片地图的精度完全足够。
 */
export function gcj02ToWgs84(lat: number, lng: number): [number, number] {
  if (outOfChina(lat, lng)) return [lat, lng];
  const [glat, glng] = wgs84ToGcj02(lat, lng);
  return [lat * 2 - glat, lng * 2 - glng];
}
