# PhotoMap · 旅行地图相册

本地优先的世界旅行地图：在桌面应用里给国家/城市打点、上传图片与视频，保存时自动生成一个**单文件 HTML 观看页**，打包成 zip 后发给任何人，对方用 Windows/Mac 浏览器双击即可浏览。

## 目录结构

```
photoMap/
├── shared/      共享 TypeScript 类型（Marker / Media / Manifest）
├── viewer/      观看端：Vite + React + Leaflet，构建产物是单文件 viewer.html
└── editor/      作者端：Tauri 2 + React + Vite，SQLite 工程 + ffmpeg sidecar
```

## 工程文件夹格式

```
my-trip/
├── project.db              SQLite（编辑元数据，供作者端读写）
├── viewer.html             保存时自动生成的观看页（自包含）
├── manifest.json           只读快照（viewer.html 已内联相同数据）
├── media/
│   ├── photos/*.jpg        压缩原图
│   ├── photos/*.thumb.jpg  缩略图
│   ├── videos/*.mp4        转码后的 H.264/AAC
│   └── videos/*.poster.jpg 首帧封面
└── README.txt
```

## 开发

```bash
pnpm install

# 观看端（调试带热更新）
pnpm dev:viewer

# 观看端打包为单文件 HTML（产物在 viewer/dist/viewer.html）
pnpm build:viewer

# 作者端（Tauri 开发模式）
pnpm dev:editor
```

## 要求

- Node ≥ 20
- pnpm ≥ 10
- Rust 工具链（Tauri 构建依赖）
