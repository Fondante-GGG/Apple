import os
from unittest import mock

from django.core.cache import cache
from django.core.exceptions import ValidationError
from django.core.management import call_command
from django.test import TestCase, override_settings

from .models import Category, Product, Request, SiteSettings, validate_shape

CACHE = {'default': {'BACKEND': 'django.core.cache.backends.redis.RedisCache',
                     'LOCATION': os.environ.get('REDIS_URL', 'redis://127.0.0.1:6379/5'), 'KEY_PREFIX': 'apple-test'}}


@override_settings(CACHES=CACHE, FRONTEND_REVALIDATE_URL='')
class ApiTests(TestCase):
    def setUp(self):
        self.clear()
        self.addCleanup(self.clear)
        call_command('seed', verbosity=0, stdout=mock.Mock())

    def clear(self):
        # только тестовые ключи: cache.clear() очистил бы всю базу Redis
        client = cache._cache.get_client(None, write=True)
        for key in client.scan_iter('apple-test:*'):
            client.delete(key)

    def post(self, ip='10.0.0.1', **data):
        body = {'name': 'Айдар', 'phone': '0700 123 456', 'consent': True, **data}
        return self.client.post('/api/requests/', body, content_type='application/json', headers={'X-Forwarded-For': ip})

    def test_catalog_is_served_from_redis(self):
        first = self.client.get('/api/catalog/').json()
        self.assertEqual(len(first['products']), 35)
        self.assertEqual([len(first[k]) for k in ('services', 'articles', 'faq', 'dealers')], [4, 4, 6, 0])
        self.assertEqual(sum(p['system'] == '70' for p in first['products']), 4)
        with self.assertNumQueries(0):
            self.assertEqual(self.client.get('/api/catalog/').json(), first)

    def test_edit_flushes_cache(self):
        self.client.get('/api/catalog/')
        with self.captureOnCommitCallbacks(execute=True):
            product = Product.objects.get(slug='shtulp')
            product.active = False
            product.save()
            site = SiteSettings.objects.get()
            site.phone = '+7 700 000 00 00'
            site.save()
        data = self.client.get('/api/catalog/').json()
        self.assertNotIn('shtulp', [p['slug'] for p in data['products']])
        self.assertEqual(data['site']['phone'], '+7 700 000 00 00')

    def test_seed_keeps_admin_edits(self):
        Category.objects.filter(slug='okna').update(name='Окна')
        call_command('seed', stdout=mock.Mock())
        self.assertEqual(Category.objects.get(slug='okna').name, 'Окна')
        self.assertEqual(Product.objects.count(), 35)

    def test_request_saved_with_items(self):
        r = self.post(items=[{'product': 'rama-60', 'decor': 'oak', 'quantity': 12},
                             {'product': 'usilitel', 'decor': 'oak', 'quantity': 3}])
        self.assertEqual(r.status_code, 201, r.content)
        items = Request.objects.get(pk=r.json()['id']).items.order_by('id')
        self.assertEqual([(i.quantity, i.decor and i.decor.slug) for i in items], [(12, 'oak'), (3, None)])

    def test_bad_requests_rejected(self):
        for data in ({'phone': '123'}, {'phone': '87001234567'}, {'consent': False}, {'channel': 'fax'}, {'name': ''}, {'items': [{'product': 'net', 'quantity': 1}]},
                     {'items': [{'product': 'rama-60', 'quantity': 0}]}):
            with self.subTest(data):
                self.assertEqual(self.post(**data).status_code, 400)
        self.assertEqual(Request.objects.count(), 0)

    def test_phone_saved_in_kyrgyz_format(self):
        cases = {'0700 123 456': '+996700123456', '700123456': '+996700123456', '+996 (312) 12-34-56': '+996312123456',
                 '996555123456': '+996555123456', '+7 701 123 45 67': '+77011234567'}
        for raw, saved in cases.items():
            with self.subTest(raw):
                r = self.post(phone=raw, channel='whatsapp', city='Ош')
                self.assertEqual(r.status_code, 201, r.content)
                self.assertEqual(Request.objects.get(pk=r.json()['id']).phone, saved)

    def test_throttle_is_per_client(self):
        codes = [self.post().status_code for _ in range(11)]
        self.assertEqual(codes, [201] * 10 + [429])
        self.assertEqual(self.post(ip='10.0.0.2').status_code, 201)

    def test_shape_validation(self):
        validate_shape({'outer': [[0, 0], [1, 0], [1, 1]]})
        for bad in ([], {}, {'outer': [[0, 0]]}, {'outer': [['<', 0], [1, 0], [1, 1]]}):
            with self.subTest(bad), self.assertRaises(ValidationError):
                validate_shape(bad)
