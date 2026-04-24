import { useEffect, useMemo, useState } from 'react';
import { open as openDialog } from '@tauri-apps/plugin-dialog';
import { Trash2, Image as ImageIcon, Film, Plus, MapPin } from 'lucide-react';
import type { Marker } from '@photomap/shared';
import { api, mediaUrl } from '../tauri';
import { useEditor } from '../store';
import { allCityNames, allCountryNames, findByCityZh } from '../data/locations';

interface Props {
  marker: Marker;
}

export default function MarkerDetail({ marker }: Props) {
  const project = useEditor((s) => s.project);
  const reload = useEditor((s) => s.reload);
  const addToast = useEditor((s) => s.addToast);
  const selectMarker = useEditor((s) => s.selectMarker);

  const [form, setForm] = useState({
    title: marker.title ?? '',
    country: marker.country ?? '',
    city: marker.city ?? '',
    description: marker.description ?? '',
    dateTaken: marker.dateTaken ?? '',
  });

  const cityOptions = useMemo(() => allCityNames(), []);
  const countryOptions = useMemo(() => allCountryNames(), []);

  useEffect(() => {
    setForm({
      title: marker.title ?? '',
      country: marker.country ?? '',
      city: marker.city ?? '',
      description: marker.description ?? '',
      dateTaken: marker.dateTaken ?? '',
    });
  }, [marker.id, marker.title, marker.country, marker.city, marker.description, marker.dateTaken]);

  const save = async (overrides?: Partial<typeof form>) => {
    const next = { ...form, ...(overrides ?? {}) };
    try {
      await api.updateMarker(marker.id, {
        title: next.title || null,
        country: next.country || null,
        city: next.city || null,
        description: next.description || null,
        dateTaken: next.dateTaken || null,
      });
      await reload();
    } catch (e) {
      addToast('error', `更新失败：${String(e)}`);
    }
  };

  /** 填城市时如果能查到归属国家且当前国家为空，自动补上 */
  const handleCityChange = (v: string) => {
    const next = { ...form, city: v };
    if (!form.country) {
      const hit = findByCityZh(v);
      if (hit) next.country = hit.country.zh;
    }
    setForm(next);
  };

  const pickFiles = async () => {
    const picked = await openDialog({
      multiple: true,
      title: '选择照片或视频',
      filters: [
        { name: '图片 / 视频', extensions: ['jpg', 'jpeg', 'png', 'webp', 'bmp', 'gif', 'mp4', 'mov', 'm4v', 'webm'] },
      ],
    });
    if (!picked) return;
    const paths = Array.isArray(picked) ? picked : [picked];
    try {
      const r = await api.importMedia(marker.id, paths as string[]);
      await reload();
      if (r.items.length > 0) addToast('success', `已导入 ${r.items.length} 个文件`);
      if (r.skipped.length > 0) {
        addToast('error', `${r.skipped.length} 个被跳过：${r.skipped[0].reason}`);
      }
    } catch (e) {
      addToast('error', `导入失败：${String(e)}`);
    }
  };

  const remove = async () => {
    if (!window.confirm(`删除点位「${marker.title || '未命名'}」及其全部媒体？`)) return;
    try {
      await api.deleteMarker(marker.id);
      selectMarker(null);
      await reload();
      addToast('success', '已删除');
    } catch (e) {
      addToast('error', `删除失败：${String(e)}`);
    }
  };

  const removeMedia = async (id: string) => {
    try {
      await api.deleteMedia(id);
      await reload();
    } catch (e) {
      addToast('error', `删除媒体失败：${String(e)}`);
    }
  };

  return (
    <div className="detail-pane">
      <div className="detail-head">
        <div className="pin-mini">
          <MapPin size={12} />
        </div>
        <div>
          <div className="detail-title">{form.title || '未命名点位'}</div>
          <div className="detail-sub">
            {form.city || form.country
              ? [form.city, form.country].filter(Boolean).join(' · ')
              : `${marker.lat.toFixed(3)}, ${marker.lng.toFixed(3)}`}
          </div>
        </div>
      </div>

      <datalist id="country-suggest">
        {countryOptions.map((c) => (
          <option key={c} value={c} />
        ))}
      </datalist>
      <datalist id="city-suggest">
        {cityOptions.map((c) => (
          <option key={c} value={c} />
        ))}
      </datalist>

      <div className="field">
        <label>标题</label>
        <input
          value={form.title}
          placeholder="例如：巴黎 · 埃菲尔铁塔"
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          onBlur={() => save()}
        />
      </div>
      <div className="row">
        <div className="field">
          <label>国家</label>
          <input
            list="country-suggest"
            value={form.country}
            placeholder="法国 / 日本…"
            onChange={(e) => setForm({ ...form, country: e.target.value })}
            onBlur={() => save()}
          />
        </div>
        <div className="field">
          <label>城市</label>
          <input
            list="city-suggest"
            value={form.city}
            placeholder="巴黎 / 东京…"
            onChange={(e) => handleCityChange(e.target.value)}
            onBlur={() => save()}
          />
        </div>
      </div>
      <div className="field">
        <label>日期</label>
        <input
          type="date"
          value={form.dateTaken.slice(0, 10)}
          onChange={(e) => setForm({ ...form, dateTaken: e.target.value })}
          onBlur={() => save()}
        />
      </div>
      <div className="field">
        <label>描述</label>
        <textarea
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          onBlur={() => save()}
        />
      </div>

      {marker.media.length > 0 ? (
        <div className="media-list">
          {marker.media.map((m) => {
            const url = project ? mediaUrl(project.root, m.thumbPath || m.filePath) : '';
            return (
              <div
                key={m.id}
                className={`media-tile${m.type === 'video' ? ' video' : ''}`}
                style={{ backgroundImage: `url('${url}')` }}
                title={m.originalName || m.id}
                onClick={() => {
                  if (window.confirm('删除这个媒体？')) removeMedia(m.id);
                }}
              />
            );
          })}
          <button className="media-tile add" onClick={pickFiles} title="添加更多媒体">
            <Plus size={20} />
          </button>
        </div>
      ) : (
        <button className="media-dropzone" onClick={pickFiles}>
          <div className="dz-icons">
            <ImageIcon size={16} />
            <Film size={16} />
          </div>
          <div className="dz-text">点击上传照片或视频</div>
        </button>
      )}

      <div className="actions">
        <button onClick={pickFiles}>
          <ImageIcon size={13} style={{ verticalAlign: '-2px', marginRight: 4 }} />
          <Film size={13} style={{ verticalAlign: '-2px', marginRight: 6 }} />
          添加媒体
        </button>
        <button className="danger" onClick={remove}>
          <Trash2 size={13} style={{ verticalAlign: '-2px', marginRight: 4 }} />
          删除点位
        </button>
      </div>
    </div>
  );
}
