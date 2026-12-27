"""Показывает фразы сайта без перевода на кыргызский.  Запуск: python3 tools/check-translations.py"""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / 'backend/catalog/data'
CYR = re.compile('[А-Яа-яЁё]')
found = {}
for file in [*ROOT.glob('frontend/app/**/*.tsx'), *ROOT.glob('frontend/components/*.tsx'), *ROOT.glob('frontend/lib/market.ts')]:
    if file.name == 'global-error.tsx':
        continue
    source = re.sub(r'(?m)^\s*//.*$|/\*.*?\*/|\{/\*.*?\*/\}', '', file.read_text('utf-8'))
    for text in re.findall(r"'((?:[^'\\\n]|\\.)*)'", source) + re.findall(r'\b(?:title|text|placeholder)="([^"]+)"', source) + re.findall(r'const text = `(.*?)`;', source, re.S):
        if CYR.search(text):
            found.setdefault(text.replace("\\'", "'"), file.name)
skip = {'Рус', 'Кыр', 'Вопрос с сайта', ' из ', r' из\u00a0'}
seed = json.loads((DATA / 'seed.json').read_text('utf-8'))
for key, fields in {'categories': ['name', 'text'], 'decors': ['name'], 'products': ['name', 'text', 'unit'], 'services': ['name', 'text', 'body'],
                    'articles': ['title', 'excerpt', 'body'], 'faq': ['question', 'answer']}.items():
    for row in seed[key]:
        for field in fields:
            found.setdefault(row[field], key)
for text in re.findall(r"ValidationError\('([^']+)'\)", (ROOT / 'backend/catalog/serializers.py').read_text('utf-8')):
    found.setdefault(text, 'serializers')
ky = json.loads((DATA / 'ky.json').read_text('utf-8'))
missing = [(t, w) for t, w in found.items() if t not in ky and t not in skip and not t.startswith(('января', 'январь'))]
for text, where in missing:
    print(f'[{where}] {json.dumps(text, ensure_ascii=False)}')
extra = [k for k in ky if k not in found]
for text in extra:
    print('[лишняя]', json.dumps(text, ensure_ascii=False))
print('Всего фраз:', len(found), '| без перевода:', len(missing), '| лишних:', len(extra))
