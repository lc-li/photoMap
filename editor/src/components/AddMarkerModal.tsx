import { useEffect, useMemo, useRef, useState } from 'react';
import { open as openDialog } from '@tauri-apps/plugin-dialog';
import {
  MapPin,
  Search,
  Globe,
  Image as ImageIcon,
  Film,
  X,
  Check,
  Sparkles,
  ChevronRight,
} from 'lucide-react';
import {
  COUNTRIES,
  codeToFlag,
  searchLocations,
  type CityEntry,
  type CountryEntry,
} from '../data/locations';
import { useEditor } from '../store';
import { api } from '../tauri';

type Step = 'location' | 'media' | 'meta';

export default function AddMarkerModal() {
  const visible = useEditor((s) => s.addModalOpen);
  const close = useEditor((s) => s.closeAddModal);
  const reload = useEditor((s) => s.reload);
  const selectMarker = useEditor((s) => s.selectMarker);
  const addToast = useEditor((s) => s.addToast);

  const [step, setStep] = useState<Step>('location');
  const [country, setCountry] = useState<CountryEntry | null>(null);
  const [city, setCity] = useState<CityEntry | null>(null);
  const [keyword, setKeyword] = useState('');
  const [files, setFiles] = useState<string[]>([]);
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const searchRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (visible) {
      setStep('location');
      setCountry(null);
      setCity(null);
      setKeyword('');
      setFiles([]);
      setTitle('');
      setDate('');
      setDescription('');
      setSubmitting(false);
      setTimeout(() => searchRef.current?.focus(), 50);
    }
  }, [visible]);

  useEffect(() => {
    if (!visible) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [visible, close]);

  const suggestions = useMemo(() => {
    if (country && !keyword) {
      return country.cities.map((c) => ({ country, city: c }));
    }
    return searchLocations(keyword, 50);
  }, [country, keyword]);

  const groupedByRegion = useMemo(() => {
    const map = new Map<string, CountryEntry[]>();
    for (const c of COUNTRIES) {
      if (!map.has(c.region)) map.set(c.region, []);
      map.get(c.region)!.push(c);
    }
    return Array.from(map.entries());
  }, []);

  if (!visible) return null;

  const pickFiles = async () => {
    const picked = await openDialog({
      multiple: true,
      title: '选择照片或视频',
      filters: [
        {
          name: '图片 / 视频',
          extensions: ['jpg', 'jpeg', 'png', 'webp', 'bmp', 'gif', 'mp4', 'mov', 'm4v', 'webm'],
        },
      ],
    });
    if (!picked) return;
    const paths = Array.isArray(picked) ? picked : [picked];
    setFiles((prev) => Array.from(new Set([...prev, ...(paths as string[])])));
  };

  const removeFile = (p: string) => setFiles((prev) => prev.filter((x) => x !== p));

  const submit = async () => {
    if (!city || !country) {
      addToast('error', '请先选择国家与城市');
      setStep('location');
      return;
    }
    setSubmitting(true);
    try {
      const defaultTitle = title.trim() || `${city.zh} · ${country.zh}`;
      const marker = await api.createMarker(city.lat, city.lng, {
        title: defaultTitle,
        country: country.zh,
        city: city.zh,
        description: description.trim() || null,
        dateTaken: date || null,
      });
      if (files.length > 0) {
        const r = await api.importMedia(marker.id, files);
        if (r.skipped.length > 0) {
          addToast('error', `${r.skipped.length} 个文件被跳过`);
        }
      }
      await reload();
      selectMarker(marker.id);
      addToast(
        'success',
        files.length > 0 ? `已添加「${defaultTitle}」· ${files.length} 个媒体` : `已添加「${defaultTitle}」`,
      );
      close();
    } catch (e) {
      addToast('error', `添加失败：${String(e)}`);
    } finally {
      setSubmitting(false);
    }
  };

  const stepIndex = step === 'location' ? 0 : step === 'media' ? 1 : 2;

  return (
    <div className="modal-backdrop" onClick={close}>
      <div className="add-modal" onClick={(e) => e.stopPropagation()}>
        <button className="close-btn" onClick={close} aria-label="关闭">
          <X size={16} />
        </button>

        <header className="modal-head">
          <div className="icon-wrap">
            <Sparkles size={18} />
          </div>
          <div>
            <h2>添加一个旅行点位</h2>
            <p>选择国家 / 城市，再挂上照片与视频</p>
          </div>
        </header>

        <div className="stepper">
          <StepDot index={0} current={stepIndex} label="地点" />
          <div className="stepper-line" />
          <StepDot index={1} current={stepIndex} label="媒体" />
          <div className="stepper-line" />
          <StepDot index={2} current={stepIndex} label="细节" />
        </div>

        <div className="modal-body">
          {step === 'location' && (
            <LocationStep
              country={country}
              city={city}
              keyword={keyword}
              setKeyword={setKeyword}
              suggestions={suggestions}
              groupedByRegion={groupedByRegion}
              onPickCountry={(c) => {
                setCountry(c);
                setCity(null);
                setKeyword('');
              }}
              onPickCity={(c, city) => {
                setCountry(c);
                setCity(city);
              }}
              searchRef={searchRef}
            />
          )}

          {step === 'media' && (
            <MediaStep files={files} onPick={pickFiles} onRemove={removeFile} />
          )}

          {step === 'meta' && (
            <MetaStep
              country={country}
              city={city}
              title={title}
              setTitle={setTitle}
              date={date}
              setDate={setDate}
              description={description}
              setDescription={setDescription}
            />
          )}
        </div>

        <footer className="modal-foot">
          <div className="foot-hint">
            {step === 'location' && city && country && (
              <span>
                {codeToFlag(country.code)} {country.zh} · {city.zh}
                <span className="coord">
                  {city.lat.toFixed(3)}, {city.lng.toFixed(3)}
                </span>
              </span>
            )}
            {step === 'media' && <span>已选 {files.length} 个文件</span>}
          </div>
          <div className="foot-actions">
            {step !== 'location' && (
              <button
                className="ghost"
                onClick={() => setStep(step === 'media' ? 'location' : 'media')}
                disabled={submitting}
              >
                上一步
              </button>
            )}
            {step === 'location' && (
              <button
                className="primary"
                disabled={!city}
                onClick={() => setStep('media')}
              >
                下一步 <ChevronRight size={14} />
              </button>
            )}
            {step === 'media' && (
              <button className="primary" onClick={() => setStep('meta')}>
                下一步 <ChevronRight size={14} />
              </button>
            )}
            {step === 'meta' && (
              <button className="primary" disabled={submitting} onClick={submit}>
                <Check size={14} /> {submitting ? '正在添加…' : '创建点位'}
              </button>
            )}
          </div>
        </footer>
      </div>
    </div>
  );
}

function StepDot({ index, current, label }: { index: number; current: number; label: string }) {
  const state = index < current ? 'done' : index === current ? 'active' : 'idle';
  return (
    <div className={`step-dot ${state}`}>
      <span className="dot">{state === 'done' ? <Check size={12} /> : index + 1}</span>
      <span className="step-label">{label}</span>
    </div>
  );
}

interface LocationStepProps {
  country: CountryEntry | null;
  city: CityEntry | null;
  keyword: string;
  setKeyword: (v: string) => void;
  suggestions: Array<{ country: CountryEntry; city: CityEntry }>;
  groupedByRegion: Array<[string, CountryEntry[]]>;
  onPickCountry: (c: CountryEntry) => void;
  onPickCity: (c: CountryEntry, city: CityEntry) => void;
  searchRef: React.RefObject<HTMLInputElement>;
}

function LocationStep({
  country,
  city,
  keyword,
  setKeyword,
  suggestions,
  groupedByRegion,
  onPickCountry,
  onPickCity,
  searchRef,
}: LocationStepProps) {
  return (
    <div className="loc-step">
      <div className="search-box">
        <Search size={16} />
        <input
          ref={searchRef}
          placeholder="搜索国家或城市，如 Paris、京都、马尔代夫…"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
        />
        {keyword && (
          <button className="clear" onClick={() => setKeyword('')}>
            <X size={12} />
          </button>
        )}
      </div>

      {(keyword || country) && (
        <div className="suggest-list">
          {suggestions.length === 0 && (
            <div className="empty">未找到匹配，不妨点击地图手动选点</div>
          )}
          {suggestions.map(({ country: c, city: ct }) => {
            const selected = city === ct && country === c;
            return (
              <button
                key={`${c.code}-${ct.zh}`}
                className={`suggest-item${selected ? ' selected' : ''}`}
                onClick={() => onPickCity(c, ct)}
              >
                <span className="flag">{codeToFlag(c.code)}</span>
                <div className="info">
                  <div className="primary">
                    {ct.zh} <span className="en">{ct.en}</span>
                  </div>
                  <div className="secondary">{c.zh}</div>
                </div>
                {selected && (
                  <span className="badge">
                    <Check size={12} />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {!keyword && !country && (
        <div className="region-wrap">
          <div className="section-title">
            <Globe size={14} />
            <span>按大区浏览</span>
          </div>
          {groupedByRegion.map(([region, list]) => (
            <div key={region} className="region-block">
              <div className="region-name">{region}</div>
              <div className="country-grid">
                {list.map((c) => (
                  <button key={c.code} className="country-chip" onClick={() => onPickCountry(c)}>
                    <span className="flag">{codeToFlag(c.code)}</span>
                    {c.zh}
                    <span className="chip-count">{c.cities.length}</span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function MediaStep({
  files,
  onPick,
  onRemove,
}: {
  files: string[];
  onPick: () => void;
  onRemove: (p: string) => void;
}) {
  return (
    <div className="media-step">
      <button className="dropzone" onClick={onPick}>
        <div className="dropzone-icons">
          <ImageIcon size={20} />
          <Film size={20} />
        </div>
        <div className="dropzone-title">选择照片或视频</div>
        <div className="dropzone-sub">支持 jpg / png / webp / mp4 / mov 等常见格式</div>
      </button>

      {files.length > 0 && (
        <div className="file-list">
          {files.map((p) => (
            <div key={p} className="file-item">
              <span className="file-icon">
                {isVideo(p) ? <Film size={14} /> : <ImageIcon size={14} />}
              </span>
              <span className="file-name">{basename(p)}</span>
              <button className="file-remove" onClick={() => onRemove(p)}>
                <X size={12} />
              </button>
            </div>
          ))}
        </div>
      )}

      {files.length === 0 && (
        <div className="skip-hint">
          你也可以留空，创建点位后再添加媒体
        </div>
      )}
    </div>
  );
}

function MetaStep({
  country,
  city,
  title,
  setTitle,
  date,
  setDate,
  description,
  setDescription,
}: {
  country: CountryEntry | null;
  city: CityEntry | null;
  title: string;
  setTitle: (v: string) => void;
  date: string;
  setDate: (v: string) => void;
  description: string;
  setDescription: (v: string) => void;
}) {
  const placeholder = city && country ? `${city.zh} · ${country.zh}` : '未命名点位';
  return (
    <div className="meta-step">
      <div className="preview-card">
        <div className="pin">
          <MapPin size={18} />
        </div>
        <div className="preview-text">
          <div className="preview-title">{title.trim() || placeholder}</div>
          <div className="preview-meta">
            {city && country
              ? `${codeToFlag(country.code)} ${country.zh} · ${city.zh} · ${city.lat.toFixed(
                  3,
                )}, ${city.lng.toFixed(3)}`
              : '还未选择地点'}
          </div>
        </div>
      </div>

      <div className="field">
        <label>标题（可选）</label>
        <input
          placeholder={placeholder}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
      </div>
      <div className="field">
        <label>日期（可选）</label>
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
      </div>
      <div className="field">
        <label>描述（可选）</label>
        <textarea
          placeholder="记录点什么，例如天气、同行者、小故事…"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>
    </div>
  );
}

function basename(p: string): string {
  const idx = Math.max(p.lastIndexOf('/'), p.lastIndexOf('\\'));
  return idx >= 0 ? p.slice(idx + 1) : p;
}

function isVideo(p: string): boolean {
  const lower = p.toLowerCase();
  return lower.endsWith('.mp4') || lower.endsWith('.mov') || lower.endsWith('.m4v') || lower.endsWith('.webm');
}
