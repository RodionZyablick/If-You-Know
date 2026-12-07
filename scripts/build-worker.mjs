import { cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const generated = join(root, '.build');
const publicDir = join(generated, 'public');
await rm(publicDir, { recursive: true, force: true });
await mkdir(publicDir, { recursive: true });
await cp(join(root, 'assets'), join(publicDir, 'assets'), { recursive: true });
const topLevel = await readdir(root, { withFileTypes: true });
for (const entry of topLevel) {
  if (entry.isFile() && (/\.html$/.test(entry.name) || ['app.webmanifest', 'sw.js'].includes(entry.name))) {
    await cp(join(root, entry.name), join(publicDir, entry.name));
  }
}

const sources = await Promise.all([
  'assets/gift-letter-custom.js',
  'assets/gift-story-data.js',
  'worker/terminal-worker.mjs'
].map(name => readFile(join(root, name), 'utf8')));
await writeFile(join(generated, 'gift-api.mjs'), sources.join('\n'));
console.log('Worker API and public assets prepared in .build.');
