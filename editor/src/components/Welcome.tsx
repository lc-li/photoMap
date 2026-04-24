import { open as openDialog } from '@tauri-apps/plugin-dialog';
import { FolderPlus, FolderOpen, Globe2, Sparkles, MapPin } from 'lucide-react';
import { useEditor } from '../store';
import { api } from '../tauri';

export default function Welcome() {
  const setProject = useEditor((s) => s.setProject);
  const addToast = useEditor((s) => s.addToast);

  const newProject = async () => {
    const dir = await openDialog({
      directory: true,
      multiple: false,
      title: '选择一个空文件夹作为新工程',
    });
    if (!dir || typeof dir !== 'string') return;
    const title = window.prompt('地图标题？', '我的旅行地图') || '我的旅行地图';
    try {
      const info = await api.newProject(dir, title);
      await setProject(info);
    } catch (e) {
      addToast('error', `新建失败：${String(e)}`);
    }
  };

  const openProject = async () => {
    const dir = await openDialog({
      directory: true,
      multiple: false,
      title: '选择一个 PhotoMap 工程文件夹',
    });
    if (!dir || typeof dir !== 'string') return;
    try {
      const info = await api.openProject(dir);
      await setProject(info);
    } catch (e) {
      addToast('error', `打开失败：${String(e)}`);
    }
  };

  return (
    <div className="welcome">
      <div className="welcome-aurora">
        <span className="aurora-blob a" />
        <span className="aurora-blob b" />
        <span className="aurora-blob c" />
        <span className="stars" aria-hidden>
          {Array.from({ length: 48 }).map((_, i) => (
            <span key={i} style={{ '--i': i } as React.CSSProperties} />
          ))}
        </span>
      </div>

      <div className="welcome-globe" aria-hidden>
        <Globe2 size={72} strokeWidth={1.2} />
      </div>

      <h1 className="welcome-title">
        <span className="gradient-text">旅行的每一帧</span>
        <br />
        都值得标在地图上
      </h1>
      <p className="welcome-lead">
        在地图上标记你去过的国家与城市，附上照片与视频。
        保存时自动生成<b> 单文件 HTML </b>，
        打包 zip 发给亲友，双击即可浏览。
      </p>

      <div className="welcome-features">
        <Feature icon={<MapPin size={16} />} title="按国家/城市定位" desc="内置上百座城市坐标" />
        <Feature icon={<Sparkles size={16} />} title="炫酷深色地图" desc="照片缩略挂在世界之上" />
        <Feature icon={<Globe2 size={16} />} title="本地优先" desc="离线可用，数据不出本机" />
      </div>

      <div className="welcome-actions">
        <button onClick={newProject}>
          <FolderPlus size={16} style={{ verticalAlign: '-3px', marginRight: 6 }} />
          新建工程
        </button>
        <button className="ghost" onClick={openProject}>
          <FolderOpen size={16} style={{ verticalAlign: '-3px', marginRight: 6 }} />
          打开已有工程
        </button>
      </div>
    </div>
  );
}

function Feature({
  icon,
  title,
  desc,
}: {
  icon: React.ReactNode;
  title: string;
  desc: string;
}) {
  return (
    <div className="feature-chip">
      <span className="feature-ic">{icon}</span>
      <div>
        <div className="feature-title">{title}</div>
        <div className="feature-desc">{desc}</div>
      </div>
    </div>
  );
}
