import { invoke } from '@tauri-apps/api/core';
import { convertFileSrc } from '@tauri-apps/api/core';
import type {
  Marker,
  MapSettings,
  Manifest,
} from '@photomap/shared';

export interface ProjectInfo {
  root: string;
  settings: MapSettings;
}

export interface MarkerPatch {
  lat?: number;
  lng?: number;
  country?: string | null;
  city?: string | null;
  title?: string | null;
  description?: string | null;
  dateTaken?: string | null;
}

export interface SettingsPatch {
  title?: string;
  description?: string | null;
  author?: string | null;
  center?: { lat: number; lng: number };
  zoom?: number;
}

export interface ImportResult {
  items: Array<Marker['media'][number]>;
  skipped: Array<{ path: string; reason: string }>;
}

export const api = {
  newProject: (path: string, title: string) =>
    invoke<ProjectInfo>('new_project', { path, title }),
  openProject: (path: string) => invoke<ProjectInfo>('open_project', { path }),
  closeProject: () => invoke<void>('close_project'),
  currentProject: () => invoke<ProjectInfo | null>('current_project'),
  listMarkers: () => invoke<Marker[]>('list_markers'),
  createMarker: (lat: number, lng: number, patch?: MarkerPatch) =>
    invoke<Marker>('create_marker', { lat, lng, patch }),
  updateMarker: (id: string, patch: MarkerPatch) =>
    invoke<Marker>('update_marker', { id, patch }),
  deleteMarker: (id: string) => invoke<void>('delete_marker', { id }),
  getSettings: () => invoke<MapSettings>('get_settings'),
  updateSettings: (patch: SettingsPatch) =>
    invoke<MapSettings>('update_settings', { patch }),
  importMedia: (markerId: string, paths: string[]) =>
    invoke<ImportResult>('import_media', { markerId, paths }),
  deleteMedia: (id: string) => invoke<void>('delete_media', { id }),
  suggestLocation: (paths: string[]) =>
    invoke<[number, number, string | null] | null>('suggest_location', { paths }),
  buildViewer: () => invoke<void>('build_viewer'),
  exportZip: (outputPath: string) =>
    invoke<number>('export_zip', { outputPath }),
};

/**
 * 把工程内的相对路径（如 media/photos/7f2a.jpg）转成 asset://URL，
 * 可直接用于 <img src> / <video src>。
 */
export function mediaUrl(root: string, relPath: string): string {
  const sep = root.endsWith('/') || root.endsWith('\\') ? '' : '/';
  const abs = `${root}${sep}${relPath}`;
  return convertFileSrc(abs);
}

export type { Marker, MapSettings, Manifest };
