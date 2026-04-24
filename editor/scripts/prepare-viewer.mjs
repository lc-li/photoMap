#!/usr/bin/env node
/**
 * 在 `tauri dev` / `tauri build` 之前运行：
 *   1. 构建 viewer 包
 *   2. 把 viewer/dist/viewer.template.html 拷贝到 editor/src-tauri/assets/
 * 后端用 include_str! 把模板嵌进二进制。
 *
 * 除非设置 SKIP_VIEWER_BUILD=1，否则每次都会重建 viewer，确保代码变更能传递过来
 * （viewer 本身构建只需 ~1 秒）。
 */
import { execSync } from 'node:child_process';
import { mkdirSync, copyFileSync, existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const editorRoot = resolve(__dirname, '..');
const repoRoot = resolve(editorRoot, '..');

const srcTemplate = resolve(repoRoot, 'viewer', 'dist', 'viewer.template.html');
const destDir = resolve(editorRoot, 'src-tauri', 'assets');
const destTemplate = resolve(destDir, 'viewer.template.html');

if (process.env.SKIP_VIEWER_BUILD !== '1' || !existsSync(srcTemplate)) {
  console.log('[prepare-viewer] building viewer...');
  execSync('pnpm --filter viewer build', { stdio: 'inherit', cwd: repoRoot });
}

if (!existsSync(srcTemplate)) {
  console.error('[prepare-viewer] viewer template not found after build:', srcTemplate);
  process.exit(1);
}

mkdirSync(destDir, { recursive: true });
copyFileSync(srcTemplate, destTemplate);
console.log('[prepare-viewer] template copied to', destTemplate);
