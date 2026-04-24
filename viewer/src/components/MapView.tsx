import { useEffect, useMemo, useRef } from 'react';
import L from 'leaflet';
import 'leaflet.markercluster/dist/MarkerCluster.css';
import 'leaflet.markercluster/dist/MarkerCluster.Default.css';
import 'leaflet.markercluster';
import type { Manifest, Marker, MediaItem } from '@photomap/shared';
import { wgs84ToGcj02 } from '@photomap/shared';

interface Props {
  manifest: Manifest;
  onOpenMedia: (marker: Marker, media: MediaItem) => void;
  onTilesError: () => void;
}

/**
 * 高德地图中文瓦片 + CSS 反相 → 深色炫酷风格。
 * 高德瓦片使用 GCJ-02 坐标系，显示 pin 时需要 wgs84→gcj02 转换。
 */
const AMAP_URL =
  'https://webrd0{s}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=7&x={x}&y={y}&z={z}';
const AMAP_SUBDOMAINS = ['1', '2', '3', '4'];
const AMAP_ATTRIBUTION = '&copy; <a href="https://www.amap.com/">高德地图</a>';

export default function MapView({ manifest, onOpenMedia, onTilesError }: Props) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const clusterRef = useRef<L.MarkerClusterGroup | null>(null);

  // 通过 ref 持有最新回调，避免每次渲染重建 map
  const onOpenRef = useRef(onOpenMedia);
  onOpenRef.current = onOpenMedia;

  const initialView = useMemo(() => {
    const c = manifest.settings.center;
    if (c) {
      const [glat, glng] = wgs84ToGcj02(c.lat, c.lng);
      return { lat: glat, lng: glng, zoom: manifest.settings.zoom ?? 3 };
    }
    if (manifest.markers.length > 0) {
      const m = manifest.markers[0];
      const [glat, glng] = wgs84ToGcj02(m.lat, m.lng);
      return { lat: glat, lng: glng, zoom: 4 };
    }
    return { lat: 20, lng: 0, zoom: 2 };
  }, [manifest]);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [initialView.lat, initialView.lng],
      zoom: initialView.zoom,
      worldCopyJump: true,
      zoomControl: false,
    });
    L.control.zoom({ position: 'bottomright' }).addTo(map);

    const tiles = L.tileLayer(AMAP_URL, {
      subdomains: AMAP_SUBDOMAINS,
      attribution: AMAP_ATTRIBUTION,
      maxZoom: 18,
    });
    tiles.on('tileerror', () => onTilesError());
    tiles.addTo(map);

    const cluster = L.markerClusterGroup({
      showCoverageOnHover: false,
      maxClusterRadius: 40,
    });
    cluster.addTo(map);

    mapRef.current = map;
    clusterRef.current = cluster;

    return () => {
      map.remove();
      mapRef.current = null;
      clusterRef.current = null;
    };
  }, [initialView.lat, initialView.lng, initialView.zoom, onTilesError]);

  useEffect(() => {
    const cluster = clusterRef.current;
    const map = mapRef.current;
    if (!cluster || !map) return;

    cluster.clearLayers();

    const bounds = L.latLngBounds([]);
    manifest.markers.forEach((marker) => {
      if (marker.media.length === 0) return;
      const cover = marker.media[0];
      const hasVideo = marker.media.some((m) => m.type === 'video');
      const icon = L.divIcon({
        className: '',
        html: renderPinHtml(cover, marker.media.length, hasVideo),
        iconSize: [52, 52],
        iconAnchor: [26, 26],
        popupAnchor: [0, -26],
      });
      const [glat, glng] = wgs84ToGcj02(marker.lat, marker.lng);
      const m = L.marker([glat, glng], { icon, title: marker.title || '' });

      m.bindPopup(() => renderPopupNode(marker, (media) => onOpenRef.current(marker, media)), {
        minWidth: 260,
        maxWidth: 320,
        closeButton: true,
        autoPan: true,
      });

      cluster.addLayer(m);
      bounds.extend([glat, glng]);
    });

    if (manifest.markers.length > 1 && bounds.isValid()) {
      map.fitBounds(bounds.pad(0.3), { maxZoom: 6 });
    }
  }, [manifest]);

  return <div ref={containerRef} className="amap-dark" style={{ width: '100%', height: '100%' }} />;
}

function renderPinHtml(cover: MediaItem, count: number, hasVideo: boolean): string {
  const bg = escapeHtml(cover.thumbPath || cover.filePath);
  const cls = hasVideo ? 'photo-pin video-pin' : 'photo-pin';
  const countHtml = count > 1 ? `<div class="count">${count}</div>` : '';
  return `<div class="${cls}" style="background-image:url('${bg}')"><span class="pp-ring"></span><span class="pp-pulse"></span>${countHtml}</div>`;
}

function renderPopupNode(marker: Marker, onPick: (media: MediaItem) => void): HTMLElement {
  const root = document.createElement('div');
  root.className = 'popup-card';

  const title = document.createElement('h3');
  title.textContent = marker.title || [marker.city, marker.country].filter(Boolean).join(', ') || '未命名地点';
  root.appendChild(title);

  const metaParts: string[] = [];
  if (marker.city || marker.country) {
    metaParts.push([marker.city, marker.country].filter(Boolean).join(' · '));
  }
  if (marker.dateTaken) metaParts.push(formatDate(marker.dateTaken));
  if (metaParts.length > 0) {
    const meta = document.createElement('p');
    meta.className = 'popup-meta';
    meta.textContent = metaParts.join('  ·  ');
    root.appendChild(meta);
  }

  if (marker.description) {
    const desc = document.createElement('p');
    desc.className = 'popup-desc';
    desc.textContent = marker.description;
    root.appendChild(desc);
  }

  const grid = document.createElement('div');
  grid.className = 'popup-grid';
  const maxShow = 6;
  const shown = marker.media.slice(0, maxShow);
  shown.forEach((media, i) => {
    const tile = document.createElement('div');
    tile.className = media.type === 'video' ? 'tile video' : 'tile';

    const img = document.createElement('img');
    img.src = media.thumbPath || media.filePath;
    img.loading = 'lazy';
    img.alt = '';
    tile.appendChild(img);

    if (i === maxShow - 1 && marker.media.length > maxShow) {
      const more = document.createElement('div');
      more.className = 'more';
      more.textContent = `+${marker.media.length - maxShow + 1}`;
      tile.appendChild(more);
    }

    tile.addEventListener('click', () => onPick(media));
    grid.appendChild(tile);
  });
  root.appendChild(grid);

  return root;
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function escapeHtml(s: string): string {
  return s.replace(/["'<>]/g, (ch) => {
    switch (ch) {
      case '"':
        return '&quot;';
      case "'":
        return '&#39;';
      case '<':
        return '&lt;';
      case '>':
        return '&gt;';
      default:
        return ch;
    }
  });
}
