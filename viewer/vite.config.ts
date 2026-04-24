import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { readFileSync, writeFileSync, renameSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

/**
 * 观看端构建：生成一个自包含的 viewer.template.html。
 * 模板里 <head> 中保留 <!--PHOTOMAP_DATA--> 占位符，editor 保存工程时会替换成
 * <script>window.__PHOTOMAP_DATA__ = {...}</script>。
 *
 * 如果直接用这个 template 双击打开，App 会使用内置的 mock 数据，方便单独预览。
 */
export default defineConfig(({ command }) => {
  const isBuild = command === 'build';

  return {
    plugins: [
      react(),
      ...(isBuild
        ? [viteSingleFile({ removeViteModuleLoader: true }), renameToTemplate()]
        : []),
    ],
    base: './',
    build: {
      outDir: 'dist',
      assetsInlineLimit: 100_000_000,
      cssCodeSplit: false,
      rollupOptions: {
        output: {
          inlineDynamicImports: true,
        },
      },
    },
  };
});

/** build 后把 dist/index.html 重命名成 viewer.template.html。 */
function renameToTemplate() {
  return {
    name: 'photomap-rename-to-template',
    apply: 'build' as const,
    closeBundle() {
      const outDir = resolve(__dirname, 'dist');
      const src = resolve(outDir, 'index.html');
      const dest = resolve(outDir, 'viewer.template.html');
      if (existsSync(src)) {
        const html = readFileSync(src, 'utf-8');
        writeFileSync(dest, html, 'utf-8');
        try {
          renameSync(src, resolve(outDir, '_index.html'));
        } catch {
          /* noop */
        }
      }
    },
  };
}
