// Install imagegen background edits after all 35 files have been generated.
// node tools/install-catalog-backgrounds.mjs /path/to/generated-files.json
// JSON format: [{ "key": "pro-01-pro-rama", "path": "/absolute/generated.png" }, ...]
import fs from 'node:fs/promises';
import path from 'node:path';
import { createRequire } from 'node:module';
const sharp = createRequire(new URL('../frontend/package.json', import.meta.url))('sharp');

const root = path.resolve(import.meta.dirname, '..');
const manifestPath = path.join(root, 'frontend/lib/catalog-photos.json');
const manifest = JSON.parse(await fs.readFile(manifestPath, 'utf8'));
const files = JSON.parse(await fs.readFile(process.argv[2], 'utf8'));
const keys = Object.keys(manifest.photos);
if (files.length !== keys.length || new Set(files.map(f => f.key)).size !== keys.length ||
    files.some(f => !keys.includes(f.key))) throw new Error('Expected exactly one edit per catalog photo');
for (const f of files) {
  const info = await sharp(f.path).metadata();
  if (!info.width || !info.height || info.width < 600 || info.height < 900)
    throw new Error(`Invalid generated photo: ${f.key}`);
}
const dest = path.join(root, 'frontend/public/images/catalog-teal');
await fs.mkdir(dest, { recursive: true });
for (const f of files) {
  // Format conversion only. Background editing is performed by imagegen.
  await sharp(f.path).webp({ quality: 92 }).toFile(path.join(dest, `${f.key}.webp`));
  const photo = manifest.photos[f.key];
  const oldPath = photo.path;
  photo.path = `/images/catalog-teal/${f.key}.webp`;
  for (const slug of Object.keys(manifest.products))
    if (manifest.products[slug] === oldPath) manifest.products[slug] = photo.path;
}
await fs.writeFile(manifestPath, JSON.stringify(manifest, null, 2) + '\n');
const gallery = path.join(root, 'frontend/public/catalog-photos.html');
await fs.writeFile(gallery, (await fs.readFile(gallery, 'utf8'))
  .replaceAll('/images/catalog/', '/images/catalog-teal/')
  .replace('Все оригиналы с логотипом APPLE PROFILES поверх фотографии.', 'Фотографии товаров с бирюзовым фоном и логотипом APPLE PROFILES.'));
console.log(`Installed ${files.length} teal background photos`);
