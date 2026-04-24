import Lightbox from 'yet-another-react-lightbox';
import Video from 'yet-another-react-lightbox/plugins/video';
import Captions from 'yet-another-react-lightbox/plugins/captions';
import Counter from 'yet-another-react-lightbox/plugins/counter';
import 'yet-another-react-lightbox/plugins/captions.css';
import 'yet-another-react-lightbox/plugins/counter.css';
import type { Marker } from '@photomap/shared';

interface Props {
  marker: Marker;
  index: number;
  onIndexChange: (i: number) => void;
  onClose: () => void;
}

export default function MediaLightbox({ marker, index, onIndexChange, onClose }: Props) {
  const slides = marker.media.map((m) => {
    const title = [marker.title, marker.city, marker.country].filter(Boolean).join(' · ');
    if (m.type === 'video') {
      return {
        type: 'video' as const,
        poster: m.thumbPath || undefined,
        sources: [
          {
            src: m.filePath,
            type: 'video/mp4',
          },
        ],
        width: m.width,
        height: m.height,
        title,
      };
    }
    return {
      src: m.filePath,
      width: m.width,
      height: m.height,
      title,
    };
  });

  return (
    <Lightbox
      open
      close={onClose}
      index={index}
      on={{ view: ({ index: i }) => onIndexChange(i) }}
      slides={slides}
      plugins={[Video, Captions, Counter]}
      carousel={{ finite: marker.media.length <= 1 }}
      video={{ controls: true, playsInline: true, autoPlay: false, muted: false }}
      captions={{ showToggle: true }}
      counter={{ container: { style: { top: 0, bottom: 'unset' } } }}
      styles={{ container: { backgroundColor: 'rgba(0, 0, 0, 0.92)' } }}
    />
  );
}
