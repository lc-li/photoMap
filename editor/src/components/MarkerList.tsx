import { MapPin, Plus, Sparkles } from 'lucide-react';
import { useEditor } from '../store';
import { mediaUrl } from '../tauri';

export default function MarkerList() {
  const markers = useEditor((s) => s.markers);
  const selectedId = useEditor((s) => s.selectedId);
  const selectMarker = useEditor((s) => s.selectMarker);
  const project = useEditor((s) => s.project);
  const openAddModal = useEditor((s) => s.openAddModal);

  return (
    <>
      <div className="sidebar-header">
        <div className="head-row">
          <h2>地图点位</h2>
          <button className="head-add" onClick={openAddModal} title="添加新点位">
            <Plus size={14} />
          </button>
        </div>
        <div className="count">共 {markers.length} 个</div>
      </div>
      <div className="marker-list">
        {markers.length === 0 && (
          <div className="empty-sidebar">
            <div className="empty-icon">
              <Sparkles size={22} />
            </div>
            <div>还没有点位</div>
            <button className="empty-cta" onClick={openAddModal}>
              <Plus size={13} /> 按国家 / 城市添加
            </button>
            <div className="empty-hint">或者，点击右侧地图任意位置</div>
          </div>
        )}
        {markers.map((m, i) => {
          const cover = m.media[0];
          const thumbUrl = cover && project
            ? mediaUrl(project.root, cover.thumbPath || cover.filePath)
            : null;
          const sub = [m.city, m.country].filter(Boolean).join(' · ') ||
            `${m.lat.toFixed(3)}, ${m.lng.toFixed(3)}`;
          return (
            <div
              key={m.id}
              className={`marker-item${m.id === selectedId ? ' selected' : ''}`}
              style={{ '--i': i } as React.CSSProperties}
              onClick={() => selectMarker(m.id)}
            >
              {thumbUrl ? (
                <div className="thumb" style={{ backgroundImage: `url('${thumbUrl}')` }} />
              ) : (
                <div className="thumb placeholder">
                  <MapPin size={20} />
                </div>
              )}
              <div className="info">
                <div className="title">{m.title || '未命名'}</div>
                <div className="sub">{sub}</div>
              </div>
              <div className="count">{m.media.length}</div>
            </div>
          );
        })}
      </div>
    </>
  );
}
