import { open as openDialog, save as saveDialog } from '@tauri-apps/plugin-dialog';
import { FolderPlus, FolderOpen, Save, Package, X, Plus } from 'lucide-react';
import { useEditor } from '../store';
import { api } from '../tauri';

export default function TopBar() {
  const project = useEditor((s) => s.project);
  const setProject = useEditor((s) => s.setProject);
  const addToast = useEditor((s) => s.addToast);
  const reload = useEditor((s) => s.reload);
  const openAddModal = useEditor((s) => s.openAddModal);

  const handleNew = async () => {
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
      addToast('success', `工程已创建：${info.root}`);
    } catch (e) {
      addToast('error', `新建失败：${String(e)}`);
    }
  };

  const handleOpen = async () => {
    const dir = await openDialog({
      directory: true,
      multiple: false,
      title: '选择一个 PhotoMap 工程文件夹',
    });
    if (!dir || typeof dir !== 'string') return;
    try {
      const info = await api.openProject(dir);
      await setProject(info);
      addToast('success', `已打开：${info.root}`);
    } catch (e) {
      addToast('error', `打开失败：${String(e)}`);
    }
  };

  const handleClose = async () => {
    await api.closeProject();
    await setProject(null);
  };

  const handleSave = async () => {
    if (!project) return;
    try {
      await api.buildViewer();
      addToast('success', '已保存并生成 viewer.html');
      await reload();
    } catch (e) {
      addToast('error', `保存失败：${String(e)}`);
    }
  };

  const handleExport = async () => {
    if (!project) return;
    const suggestedName =
      (project.settings.title || 'photomap').replace(/[\\/:*?"<>|]/g, '_') + '.zip';
    const dest = await saveDialog({
      title: '导出分享包到…',
      defaultPath: suggestedName,
      filters: [{ name: 'Zip', extensions: ['zip'] }],
    });
    if (!dest) return;
    try {
      await api.exportZip(dest);
      addToast('success', `已导出到：${dest}`);
    } catch (e) {
      addToast('error', `导出失败：${String(e)}`);
    }
  };

  return (
    <div className="topbar">
      <div className="brand">
        <span className="brand-dot" />
        PhotoMap
      </div>
      {project && (
        <div className="project-name" title={project.root}>
          {project.settings.title || '未命名'} <span className="sep">·</span>
          <span className="path">{shortPath(project.root)}</span>
        </div>
      )}
      <div className="spacer" />
      {project && (
        <button className="accent" onClick={openAddModal} title="按国家/城市快速添加点位">
          <Plus size={14} /> 添加点位
        </button>
      )}
      <button onClick={handleNew}>
        <FolderPlus size={14} /> 新建
      </button>
      <button onClick={handleOpen}>
        <FolderOpen size={14} /> 打开
      </button>
      <button onClick={handleSave} disabled={!project}>
        <Save size={14} /> 保存
      </button>
      <button className="primary" onClick={handleExport} disabled={!project}>
        <Package size={14} /> 导出 zip
      </button>
      {project && (
        <button onClick={handleClose} title="关闭当前工程">
          <X size={14} />
        </button>
      )}
    </div>
  );
}

function shortPath(p: string): string {
  const parts = p.split(/[\\/]/);
  if (parts.length <= 3) return p;
  return `.../${parts.slice(-2).join('/')}`;
}
