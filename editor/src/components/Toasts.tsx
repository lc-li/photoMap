import { useEditor } from '../store';

export default function Toasts() {
  const toasts = useEditor((s) => s.toasts);
  if (toasts.length === 0) return null;
  return (
    <>
      {toasts.map((t, i) => (
        <div
          key={t.id}
          className={`toast${t.kind !== 'info' ? ' ' + t.kind : ''}`}
          style={{ top: 60 + i * 40 }}
        >
          {t.text}
        </div>
      ))}
    </>
  );
}
