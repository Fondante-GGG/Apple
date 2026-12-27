"""Кэш каталога в Redis. Сброс: увеличиваем номер версии, старые ключи истекают сами."""
import json
import logging
import urllib.request
from contextlib import contextmanager
from contextvars import ContextVar

from django.conf import settings
from django.core.cache import cache

log = logging.getLogger(__name__)
VERSION_KEY = 'catalog:version'
_paused = ContextVar('catalog_flush_paused', default=False)


def cached(name, build):
    version = cache.get_or_set(VERSION_KEY, 1, None)
    return cache.get_or_set(f'catalog:{version}:{name}', build, settings.CATALOG_CACHE_SECONDS)


def flush():
    if _paused.get():
        return
    cache.add(VERSION_KEY, 1, None)
    cache.incr(VERSION_KEY)
    if not settings.FRONTEND_REVALIDATE_URL:
        return
    req = urllib.request.Request(
        settings.FRONTEND_REVALIDATE_URL, data=json.dumps({}).encode(), method='POST',
        headers={'Content-Type': 'application/json', 'X-Revalidate-Secret': settings.REVALIDATE_SECRET})
    try:
        urllib.request.urlopen(req, timeout=2).close()
    except OSError as error:  # сайт обновится сам по истечении срока кэша
        log.warning('Не удалось сбросить кэш Next.js: %s', error)


@contextmanager
def single_flush():
    """Много изменений подряд, один сброс в конце."""
    token = _paused.set(True)
    try:
        yield
    finally:
        _paused.reset(token)
    flush()
