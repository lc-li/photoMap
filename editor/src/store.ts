import { create } from 'zustand';
import type { Marker } from '@photomap/shared';
import { api, type ProjectInfo } from './tauri';

interface Toast {
  id: number;
  kind: 'info' | 'success' | 'error';
  text: string;
}

interface EditorState {
  project: ProjectInfo | null;
  markers: Marker[];
  selectedId: string | null;
  dirty: boolean;
  loading: boolean;
  toasts: Toast[];
  addModalOpen: boolean;

  setProject: (p: ProjectInfo | null) => Promise<void>;
  reload: () => Promise<void>;
  selectMarker: (id: string | null) => void;
  markDirty: () => void;
  markClean: () => void;
  addToast: (kind: Toast['kind'], text: string) => void;
  dismissToast: (id: number) => void;
  openAddModal: () => void;
  closeAddModal: () => void;
}

let toastCounter = 0;

export const useEditor = create<EditorState>((set, get) => ({
  project: null,
  markers: [],
  selectedId: null,
  dirty: false,
  loading: false,
  toasts: [],
  addModalOpen: false,

  async setProject(p) {
    set({ project: p, selectedId: null, markers: [] });
    if (p) {
      await get().reload();
    }
  },

  async reload() {
    if (!get().project) return;
    set({ loading: true });
    try {
      const markers = await api.listMarkers();
      set({ markers, loading: false });
    } catch (e) {
      set({ loading: false });
      get().addToast('error', `加载失败：${String(e)}`);
    }
  },

  selectMarker(id) {
    set({ selectedId: id });
  },

  markDirty() {
    set({ dirty: true });
  },

  markClean() {
    set({ dirty: false });
  },

  addToast(kind, text) {
    const id = ++toastCounter;
    set((s) => ({ toasts: [...s.toasts, { id, kind, text }] }));
    setTimeout(() => get().dismissToast(id), kind === 'error' ? 4000 : 2200);
  },

  dismissToast(id) {
    set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
  },

  openAddModal() {
    set({ addModalOpen: true });
  },

  closeAddModal() {
    set({ addModalOpen: false });
  },
}));
