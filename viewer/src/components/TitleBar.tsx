import type { Manifest } from '@photomap/shared';

interface Props {
  manifest: Manifest;
}

export default function TitleBar({ manifest }: Props) {
  const { settings, markers } = manifest;
  const photoCount = markers.reduce(
    (acc, m) => acc + m.media.filter((x) => x.type === 'photo').length,
    0,
  );
  const videoCount = markers.reduce(
    (acc, m) => acc + m.media.filter((x) => x.type === 'video').length,
    0,
  );

  return (
    <div className="title-bar">
      <h1>{settings.title || '旅行地图'}</h1>
      {settings.description && <p className="desc">{settings.description}</p>}
      <div className="meta">
        {markers.length} 个点位 · {photoCount} 张图片 · {videoCount} 段视频
        {settings.author ? ` · by ${settings.author}` : ''}
      </div>
    </div>
  );
}
