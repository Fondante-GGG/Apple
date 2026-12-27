"""Download original catalog photos (no pixel editing) and record their provenance.

Run: python3 tools/import-catalog-photos.py [saved-catalog.html]
The source site's logo is an HTML/SVG overlay, absent from the photo files.
"""
import concurrent.futures
import html
from html.parser import HTMLParser
import json
from pathlib import Path
import re
import shutil
import sys
import urllib.request

ROOT = Path(__file__).resolve().parents[1]
SOURCE = 'https://smartprof.kz/catalog/'
DEST = ROOT / 'frontend/public/images/catalog'

# Explicit correspondence; similar-looking profiles are not interchangeable.
MATCHES = {
    'rama-60': 'pro-01-pro-rama', 'stvorka-60': 'pro-02-pro-stvorka',
    'impost-60': 'pro-03-pro-impost', 'rama-70': 'thermo-01-thermo-rama',
    'stvorka-70': 'thermo-02-thermo-stvorka', 'shtulp': 'thermo-06-thermo-shtulp',
    'dver-vnutr': 'thermo-05-thermo-pr-vn-otkr', 'dver-naruzh': 'thermo-04-thermo-pr-nar-otkr',
    'shtapik-8': 'thermo-07-thermo-shtapik-40', 'shtapik-16': 'pro-04-pro-shtap-16',
    'shtapik-24': 'pro-04-pro-shtap-24', 'shtapik-32': 'pro-04-pro-shtap-32',
    'truba-kruglaya': 'pro-05-pro-dop-truba3', 'truba-kvadrat': 'pro-05-pro-dop-truba2',
    'adapter': 'pro-05-pro-dop-adapter', 'soedinitel': 'pro-05-pro-dop-soedin',
    'dobor': 'pro-05-pro-dop-dobor', 'podstavka': 'pro-05-pro-dop-podstav',
    'otliv-80': 'pro-06-pro-otliv-80', 'otliv-120': 'pro-06-pro-otliv-120',
    'otliv-150': 'pro-06-pro-otliv-150', 'otliv-180': 'pro-06-pro-otliv-180',
    'usilitel': 'pro-05-pro-dop-usil',
}

def fetch(url):
    for attempt in range(3):
        try:
            with urllib.request.urlopen(url, timeout=40) as response:
                return response.read()
        except Exception:
            if attempt == 2:
                raise

class CatalogParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.photos = {}

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag != 'img' or 'wp-post-image' not in a.get('class', '').split():
            return
        source = re.sub(r'-\d+x\d+(?=\.webp$)', '', a['src'])
        if not source.startswith('https://smartprof.kz/wp-content/uploads/') or not source.endswith('-tile.webp'):
            raise ValueError(f'Unexpected photo URL: {source}')
        key = source.rsplit('/', 1)[1].removesuffix('-tile.webp')
        self.photos[key] = {'name': a['alt'], 'source': source,
                            'path': f'/images/catalog/{key}.webp'}

def download(item):
    key, photo = item
    target = DEST / f'{key}.webp'
    if not target.exists():
        data = fetch(photo['source'])
        if data[:4] != b'RIFF' or data[8:12] != b'WEBP':
            raise ValueError(f'Not a WebP: {photo["source"]}')
        temporary = target.with_suffix('.part')
        temporary.write_bytes(data)
        temporary.replace(target)
    return key

def main():
    parser = CatalogParser()
    parser.feed(Path(sys.argv[1]).read_text() if len(sys.argv) > 1 else fetch(SOURCE).decode())
    if not parser.photos or set(MATCHES.values()) - parser.photos.keys():
        raise ValueError('Catalog is incomplete; existing manifest was not changed')
    DEST.mkdir(parents=True, exist_ok=True)
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
        for key in pool.map(download, parser.photos.items()):
            print(key, flush=True)
    shutil.copyfile(ROOT / 'image.png', ROOT / 'frontend/public/catalog-logo.png')
    # Keep reviewed branded versions when refreshing the source catalog.
    manifest_path = ROOT / 'frontend/lib/catalog-photos.json'
    previous = json.loads(manifest_path.read_text()) if manifest_path.exists() else {}
    for key, photo in parser.photos.items():
        edited = previous.get('photos', {}).get(key, {}).get('path', '')
        if edited.startswith('/images/catalog-teal/') and (ROOT / 'frontend/public' / edited.lstrip('/')).is_file():
            photo['path'] = edited
    manifest = {'source': SOURCE, 'photos': parser.photos,
                'products': {slug: parser.photos[key]['path'] for slug, key in MATCHES.items()}}
    manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + '\n')
    cards = ''.join(f'<figure><div><img class="photo" src="{p["path"]}" alt="{html.escape(p["name"])}" loading="lazy"><img class="logo" src="/catalog-logo.png" alt="APPLE PROFILES"></div><figcaption>{html.escape(p["name"])}</figcaption></figure>' for p in parser.photos.values())
    (ROOT / 'frontend/public/catalog-photos.html').write_text('''<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Фотографии каталога — APPLE PROFILES</title><style>body{font:16px system-ui;margin:24px;background:#f2f6f5;color:#12302f}main{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:24px}figure{margin:0}figure div{position:relative;overflow:hidden;border-radius:16px}.photo{display:block;width:100%;height:auto}.logo{position:absolute;right:5%;top:3%;width:55%;background:white;padding:3%;border-radius:8px}figcaption{padding:12px 0}</style><h1>Фотографии каталога</h1><p>Фотографии товаров с логотипом APPLE PROFILES.</p><main>''' + cards + '</main></html>')
    print(f'Saved {len(parser.photos)} originals; mapped {len(MATCHES)} existing products.')

if __name__ == '__main__':
    main()
