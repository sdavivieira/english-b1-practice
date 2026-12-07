import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

// A self-contained copy of the production application, openable with a double click.
const root = resolve('dist');
let html = await readFile(resolve(root, 'index.html'), 'utf8');
const jsPath = html.match(/<script[^>]+src="([^"]+)"[^>]*><\/script>/)?.[1];
const cssPath = html.match(/<link[^>]+href="([^"]+\.css)"[^>]*>/)?.[1];
if (!jsPath || !cssPath)
  throw new Error('Expected one bundled script and stylesheet.');
const js = await readFile(resolve(root, jsPath), 'utf8');
const css = await readFile(resolve(root, cssPath), 'utf8');
html = html.replace(
  /<script[^>]+src="[^"]+"[^>]*><\/script>/,
  () =>
    `<script type="module">${js.replace(/<\/script/gi, '<\\/script')}</script>`,
);
html = html.replace(
  /<link[^>]+href="[^"]+\.css"[^>]*>/,
  () => `<style>${css.replace(/<\/style/gi, '<\\/style')}</style>`,
);
await writeFile(resolve(root, 'revisao-offline.html'), html);
console.log('Created dist/revisao-offline.html');
