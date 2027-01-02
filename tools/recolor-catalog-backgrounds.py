"""Заменяет красный и синий фон фотографий каталога на бирюзовый цвет логотипа.

Запуск: python3 tools/recolor-catalog-backgrounds.py   (нужны numpy и Pillow)
Оригиналы из images/catalog не меняются, результат пишется в images/catalog-teal.
Профиль не перерисовывается: из каждого пикселя вычитается доля цвета фона и
добавляется столько же бирюзового, поэтому тени, градиент и края сохраняются.
"""
import io
import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageCms

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'frontend/public/images/catalog'
DEST = ROOT / 'frontend/public/images/catalog-teal'
MANIFEST = ROOT / 'frontend/lib/catalog-photos.json'
TEAL = np.array([0, 160, 150], np.float32)  # --teal, цвет логотипа
SRGB = ImageCms.createProfile('sRGB')


def load(path):
    image = Image.open(path)
    icc = image.info.get('icc_profile')
    image = image.convert('RGB')
    if icc:
        image = ImageCms.profileToProfile(image, ImageCms.ImageCmsProfile(io.BytesIO(icc)), SRGB)
    return np.asarray(image, np.float32)


def recolor(pixels):
    r, g, b = np.moveaxis(pixels, 2, 0)
    # Самое светлое место фона: у правого края, выше середины, там профиля нет ни на одном фото.
    h = pixels.shape[0]
    light = np.median(pixels[int(h * .24):int(h * .3), -30:], axis=(0, 1))
    key = light / light.max()
    if light[0] > light[2]:
        chroma = (r - np.maximum(g, b)) / (1 - max(key[1], key[2]))
    else:
        chroma = (b - r) / (1 - key[0])
    chroma, full = np.clip(chroma, 0, None), light.max()
    share = chroma / full
    # Слабый холодный оттенок самого пластика фоном не считаем.
    w = np.clip((share - .12) / .16, 0, 1)
    amount = (chroma * (w * w * (3 - 2 * w)))[..., None]
    return np.clip(pixels - amount * key + amount / full * TEAL, 0, 255).round().astype(np.uint8)


def main():
    manifest = json.loads(MANIFEST.read_text())
    DEST.mkdir(parents=True, exist_ok=True)
    for key, photo in manifest['photos'].items():
        Image.fromarray(recolor(load(SOURCE / f'{key}.webp'))).save(DEST / f'{key}.webp', quality=92, method=6)
        old, photo['path'] = photo['path'], f'/images/catalog-teal/{key}.webp'
        for slug, path in manifest['products'].items():
            if path == old:
                manifest['products'][slug] = photo['path']
    MANIFEST.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + '\n')
    print(f'Перекрашено фотографий: {len(manifest["photos"])}')


if __name__ == '__main__':
    main()
