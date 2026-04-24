import type { Manifest } from '@photomap/shared';

/**
 * 当 window.__PHOTOMAP_DATA__ 不存在（比如开发模式下）时使用的 mock 数据。
 * 图片用 Unsplash 占位，保证能直接在 pnpm dev:viewer 下预览。
 */
export const fallbackManifest: Manifest = {
  version: 1,
  generatedAt: new Date().toISOString(),
  settings: {
    title: '示例旅行地图',
    description: '这是一份使用 mock 数据的演示，真实内容将由作者端生成。',
    author: 'demo',
    center: { lat: 30, lng: 30 },
    zoom: 2,
  },
  markers: [
    {
      id: 'paris',
      lat: 48.8566,
      lng: 2.3522,
      country: '法国',
      city: '巴黎',
      title: '巴黎 · 埃菲尔铁塔',
      description: '夏日黄昏，登塔远眺。',
      dateTaken: '2024-07-18',
      createdAt: '2024-07-20T10:00:00Z',
      updatedAt: '2024-07-20T10:00:00Z',
      media: [
        {
          id: 'paris-1',
          markerId: 'paris',
          type: 'photo',
          filePath:
            'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=1600&q=80',
          thumbPath:
            'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=300&q=70',
          width: 1600,
          height: 1067,
          sortOrder: 0,
        },
        {
          id: 'paris-2',
          markerId: 'paris',
          type: 'photo',
          filePath:
            'https://images.unsplash.com/photo-1543349689-9a4d426bee8e?w=1600&q=80',
          thumbPath:
            'https://images.unsplash.com/photo-1543349689-9a4d426bee8e?w=300&q=70',
          width: 1600,
          height: 1067,
          sortOrder: 1,
        },
      ],
    },
    {
      id: 'tokyo',
      lat: 35.6762,
      lng: 139.6503,
      country: '日本',
      city: '东京',
      title: '东京 · 涩谷',
      description: '人潮涌动的十字路口。',
      dateTaken: '2024-04-03',
      createdAt: '2024-04-05T10:00:00Z',
      updatedAt: '2024-04-05T10:00:00Z',
      media: [
        {
          id: 'tokyo-1',
          markerId: 'tokyo',
          type: 'photo',
          filePath:
            'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=1600&q=80',
          thumbPath:
            'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=300&q=70',
          width: 1600,
          height: 1067,
          sortOrder: 0,
        },
        {
          id: 'tokyo-2',
          markerId: 'tokyo',
          type: 'video',
          filePath:
            'https://test-videos.co.uk/vids/bigbuckbunny/mp4/h264/720/Big_Buck_Bunny_720_10s_1MB.mp4',
          thumbPath:
            'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=300&q=70',
          duration: 10,
          sortOrder: 1,
        },
      ],
    },
    {
      id: 'reykjavik',
      lat: 64.1466,
      lng: -21.9426,
      country: '冰岛',
      city: '雷克雅未克',
      title: '冰岛极光',
      description: '凌晨 3 点的运气。',
      dateTaken: '2023-11-02',
      createdAt: '2023-11-05T10:00:00Z',
      updatedAt: '2023-11-05T10:00:00Z',
      media: [
        {
          id: 'iceland-1',
          markerId: 'reykjavik',
          type: 'photo',
          filePath:
            'https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=1600&q=80',
          thumbPath:
            'https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=300&q=70',
          width: 1600,
          height: 1067,
          sortOrder: 0,
        },
      ],
    },
  ],
};
