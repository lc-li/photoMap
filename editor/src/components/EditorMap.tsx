import { useEffect, useRef } from 'react';
import L from 'leaflet';
import type { Marker as MarkerModel } from '@photomap/shared';
import { wgs84ToGcj02, gcj02ToWgs84 } from '@photomap/shared';
import { useEditor } from '../store';
import { api, mediaUrl } from '../tauri';

/**
 * 高德地图矢量瓦片（lang=zh_cn），全中文地名。
 * 浅色原图 + CSS 反相滤镜（.amap-dark）→ 深色炫酷风格。
 *
 * 注意：高德瓦片使用 GCJ-02 坐标系，工程里的经纬度存的是 WGS84。
 * 所以：显示 pin 时 wgs84ToGcj02；地图点击拿到 GCJ-02 再 gcj02ToWgs84 回存。
 */
const AMAP_URL =
  'https://webrd0{s}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=7&x={x}&y={y}&z={z}';
const AMAP_SUBDOMAINS = ['1', '2', '3', '4'];
const AMAP_ATTRIBUTION =
  '&copy; <a href="https://www.amap.com/">高德地图</a>';

export default function EditorMap() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);
  const fxLayerRef = useRef<L.LayerGroup | null>(null);
  const hasFittedRef = useRef(false);

  const project = useEditor((s) => s.project);
  const markers = useEditor((s) => s.markers);
  const selectedId = useEditor((s) => s.selectedId);
  const selectMarker = useEditor((s) => s.selectMarker);
  const reload = useEditor((s) => s.reload);
  const addToast = useEditor((s) => s.addToast);
  const openAddModal = useEditor((s) => s.openAddModal);

  const selectRef = useRef(selectMarker);
  selectRef.current = selectMarker;
  const reloadRef = useRef(reload);
  reloadRef.current = reload;
  const addToastRef = useRef(addToast);
  addToastRef.current = addToast;

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const map = L.map(containerRef.current, {
      center: [20, 0],
      zoom: 2,
      worldCopyJump: true,
      zoomControl: false,
    });
    L.control.zoom({ position: 'bottomright' }).addTo(map);

    L.tileLayer(AMAP_URL, {
      subdomains: AMAP_SUBDOMAINS,
      attribution: AMAP_ATTRIBUTION,
      maxZoom: 18,
    }).addTo(map);

    const layer = L.layerGroup().addTo(map);
    const fx = L.layerGroup().addTo(map);

    mapRef.current = map;
    layerRef.current = layer;
    fxLayerRef.current = fx;

    map.on('click', async (e: L.LeafletMouseEvent) => {
      const { lat: gLat, lng: gLng } = e.latlng; // 地图给到的是 GCJ-02
      const [lat, lng] = gcj02ToWgs84(gLat, gLng); // 转回 WGS84 再入库
      spawnRipple(fx, gLat, gLng);
      try {
        const m = await api.createMarker(lat, lng);
        await reloadRef.current();
        selectRef.current(m.id);
        addToastRef.current('success', '已添加点位');
      } catch (err) {
        addToastRef.current('error', `添加失败：${String(err)}`);
      }
    });

    return () => {
      map.remove();
      mapRef.current = null;
      layerRef.current = null;
      fxLayerRef.current = null;
    };
  }, []);

  // 每次 markers 变化重绘图层
  useEffect(() => {
    const layer = layerRef.current;
    const map = mapRef.current;
    if (!layer || !map) return;
    layer.clearLayers();

    const bounds = L.latLngBounds([]);
    markers.forEach((m) => {
      const [glat, glng] = wgs84ToGcj02(m.lat, m.lng);
      const icon = L.divIcon({
        className: '',
        html: renderPinHtml(m, selectedId === m.id, project?.root ?? ''),
        iconSize: [48, 48],
        iconAnchor: [24, 24],
      });
      const mk = L.marker([glat, glng], { icon, title: m.title || '' });
      mk.on('click', (ev) => {
        L.DomEvent.stopPropagation(ev);
        selectRef.current(m.id);
      });
      layer.addLayer(mk);
      bounds.extend([glat, glng]);
    });

    if (!hasFittedRef.current && markers.length > 1 && bounds.isValid()) {
      map.fitBounds(bounds.pad(0.3), { maxZoom: 6 });
      hasFittedRef.current = true;
    }
  }, [markers, selectedId, project?.root]);

  // 切换工程时重置首次定位状态
  useEffect(() => {
    hasFittedRef.current = false;
  }, [project?.root]);

  // 选中的 marker 居中
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedId) return;
    const m = markers.find((x) => x.id === selectedId);
    if (m) {
      const [glat, glng] = wgs84ToGcj02(m.lat, m.lng);
      const current = map.getCenter();
      if (Math.abs(current.lat - glat) > 0.001 || Math.abs(current.lng - glng) > 0.001) {
        map.flyTo([glat, glng], Math.max(map.getZoom(), 5), {
          duration: 0.9,
          easeLinearity: 0.25,
        });
      }
    }
  }, [selectedId, markers]);

  return (
    <div className="editor-map-wrap">
      <div className="map-overlay-ring" aria-hidden />
      <div ref={containerRef} className="map-canvas amap-dark" />
      <button className="fab-add" onClick={openAddModal} title="按国家/城市添加点位">
        <span className="fab-pulse" aria-hidden />
        <span className="fab-glyph">＋</span>
        <span className="fab-text">添加点位</span>
      </button>
    </div>
  );
}

function spawnRipple(layer: L.LayerGroup, lat: number, lng: number) {
  const html = '<div class="ripple"><span></span><span></span><span></span></div>';
  const icon = L.divIcon({
    className: '',
    html,
    iconSize: [80, 80],
    iconAnchor: [40, 40],
  });
  const m = L.marker([lat, lng], { icon, interactive: false, keyboard: false });
  layer.addLayer(m);
  setTimeout(() => layer.removeLayer(m), 1400);
}

function renderPinHtml(marker: MarkerModel, selected: boolean, root: string): string {
  const cover = marker.media[0];
  let style = '';
  if (cover && root) {
    const url = mediaUrl(root, cover.thumbPath || cover.filePath);
    style = `background-image:url('${escapeAttr(url)}')`;
  }
  const cls = ['edit-pin'];
  if (selected) cls.push('selected');
  if (!cover) cls.push('empty');
  const count =
    marker.media.length > 1 ? `<div class="count">${marker.media.length}</div>` : '';
  const hasVideo = marker.media.some((m) => m.type === 'video');
  const videoTag = hasVideo ? '<div class="vtag">▶</div>' : '';
  return `<div class="${cls.join(' ')}" style="${style}"><span class="ring"></span><span class="pulse"></span>${videoTag}${count}</div>`;
}

function escapeAttr(s: string): string {
  return s.replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
