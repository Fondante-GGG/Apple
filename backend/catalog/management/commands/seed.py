import json
from pathlib import Path

from django.core.management.base import BaseCommand
from django.db import transaction

from catalog.caching import single_flush
from catalog.models import Article, Category, Decor, Faq, Product, Service, SiteSettings, Translation

DATA = Path(__file__).resolve().parents[2] / 'data' / 'seed.json'
KY = DATA.with_name('ky.json')


class Command(BaseCommand):
    help = 'Добавляет недостающие товары, категории и декоры. Правки из админки не перезаписывает.'

    def handle(self, *args, **options):
        data = json.loads(DATA.read_text(encoding='utf-8'))
        added = 0
        with single_flush(), transaction.atomic():
            SiteSettings.objects.get_or_create(pk=1)
            for model, key in ((Category, 'categories'), (Decor, 'decors'), (Product, 'products'),
                               (Service, 'services')):
                for position, row in enumerate(data[key]):
                    row['position'] = position
                    if model is Product:
                        row['category'] = Category.objects.get(slug=row['category'])
                    added += model.objects.get_or_create(slug=row.pop('slug'), defaults=row)[1]
            for row in data['articles']:
                added += Article.objects.get_or_create(slug=row.pop('slug'), defaults=row)[1]
            for position, row in enumerate(data['faq']):
                added += Faq.objects.get_or_create(
                    question=row['question'], defaults={'answer': row['answer'], 'position': position})[1]
            for ru, ky in json.loads(KY.read_text(encoding='utf-8')).items():
                added += Translation.objects.get_or_create(ru=ru, defaults={'ky': ky})[1]
        self.stdout.write(f'Добавлено записей: {added}')
