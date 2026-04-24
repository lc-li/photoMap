import { useEffect, useMemo, useState } from 'react';
import type { Manifest, Marker, MediaItem } from '@photomap/shared';
import { readViewerData } from '@photomap/shared';
import MapView from './components/MapView';
import MediaLightbox from './components/MediaLightbox';
import TitleBar from './components/TitleBar';
import { fallbackManifest } from './mock';

export default function App() {
  const manifest = useMemo<Manifest>(() => readViewerData() ?? fallbackManifest, []);

  const [openMarker, setOpenMarker] = useState<Marker | null>(null);
  const [openIndex, setOpenIndex] = useState(0);
  const [tilesOk, setTilesOk] = useState(true);

  const hasMarkers = manifest.markers.length > 0;

  useEffect(() => {
    // 通过 hash 定位到某个 marker：#m=<id>
    const hash = window.location.hash;
    const match = /#m=([^&]+)/.exec(hash);
    if (match) {
      const m = manifest.markers.find((x) => x.id === decodeURIComponent(match[1]));
      if (m) setOpenMarker(m);
    }
  }, [manifest]);

  const handleOpen = (marker: Marker, media: MediaItem) => {
    const idx = marker.media.findIndex((x) => x.id === media.id);
    setOpenMarker(marker);
    setOpenIndex(Math.max(0, idx));
  };

  return (
    <div className="app">
      <div className="map-container">
        <MapView
          manifest={manifest}
          onOpenMedia={handleOpen}
          onTilesError={() => setTilesOk(false)}
        />
      </div>

      <TitleBar manifest={manifest} />

      {!tilesOk && (
        <div className="offline-banner">
          地图瓦片加载失败，请检查网络连接后刷新
        </div>
      )}

      {!hasMarkers && (
        <div className="empty-state">
          <h2>还没有任何点位</h2>
          <p>请在作者端添加 marker 后重新保存工程</p>
        </div>
      )}

      {openMarker && (
        <MediaLightbox
          marker={openMarker}
          index={openIndex}
          onIndexChange={setOpenIndex}
          onClose={() => setOpenMarker(null)}
        />
      )}
    </div>
  );
}
