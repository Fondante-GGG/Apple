// Рисует картинки товаров в frontend/public/images (параллельно). Нужны google-chrome и python3 с Pillow.
// Запуск: node tools/export-images.mjs [slug ...]
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os';
import { promisify } from 'node:util'; import { execFile } from 'node:child_process';
import { profile, backdrop, svg } from '../frontend/lib/render.mjs';
const run = promisify(execFile), root = path.join(import.meta.dirname, '..');
const only = process.argv.slice(2);
const products = JSON.parse(fs.readFileSync(path.join(root, 'backend/catalog/data/seed.json'))).products.filter(p => !only.length || only.includes(p.slug));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'apple-'));
const b64 = n => 'data:image/png;base64,' + fs.readFileSync(path.join(root, 'frontend/public', n)).toString('base64');
const logos = { color: b64('logo.png'), white: b64('logo-white.png') };
async function one(p) {
  const f = e => path.join(tmp, p.slug + e);
  const s = svg(backdrop() + profile(p, { logos, pad: 140 }) + `<image href="${logos.white}" x="44" y="40" width="270" height="69.3"/>`, p.name);
  fs.writeFileSync(f('.html'), `<style>body{margin:0}svg{display:block;width:1200px;height:1200px}</style>${s}`);
  await run('google-chrome-stable', ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--window-size=1200,1400', '--user-data-dir=' + f('-profile'), '--screenshot=' + f('.png'), 'file://' + f('.html')]);
  await run('python3', ['-c', 'import sys;from PIL import Image;Image.open(sys.argv[1]).convert("RGB").crop((0,0,1200,1200)).save(sys.argv[2],quality=88)', f('.png'), path.join(root, 'frontend/public/images', p.slug + '.webp')]);
}
const queue = [...products];
await Promise.all(Array.from({ length: Math.min(4, os.cpus().length) }, async () => { for (let p; (p = queue.shift());) await one(p); }));
fs.rmSync(tmp, { recursive: true });
console.log('Готово:', products.length);
