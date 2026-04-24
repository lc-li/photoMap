import { useEffect } from 'react';
import TopBar from './components/TopBar';
import MarkerList from './components/MarkerList';
import MarkerDetail from './components/MarkerDetail';
import EditorMap from './components/EditorMap';
import Welcome from './components/Welcome';
import Toasts from './components/Toasts';
import AddMarkerModal from './components/AddMarkerModal';
import { useEditor } from './store';
import { api } from './tauri';

export default function App() {
  const project = useEditor((s) => s.project);
  const selectedId = useEditor((s) => s.selectedId);
  const markers = useEditor((s) => s.markers);
  const setProject = useEditor((s) => s.setProject);
  const addToast = useEditor((s) => s.addToast);

  useEffect(() => {
    // 启动时尝试读取当前已打开的工程（保险起见；正常情况下是空）
    api
      .currentProject()
      .then((p) => {
        if (p) void setProject(p);
      })
      .catch((e) => addToast('error', `启动失败：${String(e)}`));
  }, [setProject, addToast]);

  const selected = markers.find((m) => m.id === selectedId) ?? null;

  return (
    <div className="editor">
      <TopBar />
      <div className="main">
        {project ? (
          <>
            <aside className="sidebar">
              <MarkerList />
              {selected && <MarkerDetail marker={selected} />}
            </aside>
            <section className="map-host">
              <EditorMap />
            </section>
          </>
        ) : (
          <div style={{ gridColumn: '1 / -1' }}>
            <Welcome />
          </div>
        )}
      </div>
      <Toasts />
      <AddMarkerModal />
    </div>
  );
}
