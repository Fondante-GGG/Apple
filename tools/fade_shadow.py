"""PNG-рендеры -> webp. Полупрозрачная тень плавно гаснет к краям кадра, сам профиль не меняется.
python3 tools/fade_shadow.py ПАПКА_PNG ПАПКА_WEBP"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image

def smooth(x, a, b):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)

for src in sorted(Path(sys.argv[1]).glob('*.png')):
    im = Image.open(src)
    if im.mode == 'RGBA':
        px = np.asarray(im).astype(float)
        a = px[..., 3] / 255
        h, w = a.shape
        edge = lambda n: smooth(np.minimum(np.arange(n), np.arange(n)[::-1]) / n, 0, .22)
        fade = edge(h)[:, None] * edge(w)[None]
        solid = smooth(a, .8, .97)
        px[..., 3] = 255 * a * (solid + (1 - solid) * fade)
        im = Image.fromarray(px.round().astype('uint8'), 'RGBA')
    im.save(Path(sys.argv[2]) / f'{src.stem}.webp', quality=93, method=4)
