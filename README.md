# Apple Profiles

Сайт-каталог профилей для окон и дверей: Django (API и админка), Next.js (сайт), Redis (кэш), PostgreSQL.

## Запуск для разработки

Нужны Python 3.13+, uv, Node 22 и работающий Redis на порту 6379.

    ./dev.sh

- Сайт: http://localhost:3100
- Админка: http://localhost:8100/admin/

Создать администратора: `cd backend && DJANGO_DEBUG=1 .venv/bin/python manage.py createsuperuser`

В этом режиме данные лежат в `backend/db.sqlite3`.

## Сервер

Сайт: https://2.31.167.2, админка: https://2.31.167.2/admin/. Выложить изменения:

    tools/deploy.sh root@2.31.167.2

Скрипт собирает сайт на этом компьютере (на сервере всего 1 ГБ памяти), отправляет его в `/opt/apple-profiles` и перезапускает. База, загруженные фото и `.env` на сервере сохраняются. `seed` добавляет только новые записи, существующие правьте в админке.

- Снаружи открыты 80 и 443: Caddy (`deploy/Caddyfile`) сам получает и продлевает сертификат.
- Фотографии и чертежи SMARTPROF не отправляются. Вместо них 3D-рендер и чертёж по сечению товара; фото, загруженное в админке, важнее. Новому товару сделайте рендер (`tools/render.sh slug`) и добавьте slug в `frontend/lib/renders.json`.
- Домен: направьте A-запись на сервер, в `/opt/apple-profiles/.env` замените адрес в `SITE_HOST`, `SITE_URL`, `DJANGO_ALLOWED_HOSTS`, `DJANGO_CSRF_TRUSTED_ORIGINS` и запустите выкладку ещё раз.
- Копия базы: `ssh root@2.31.167.2 'cd /opt/apple-profiles && docker compose exec -T db pg_dump -U apple apple' > backup.sql`

## Что где менять

| Что | Где |
| --- | --- |
| Телефон, WhatsApp, адрес | админка → Контакты компании |
| Товары, категории, декоры, свои фото | админка |
| Заявки | админка → Заявки |
| Начальные данные | `backend/catalog/data/seed.json` |
| Рисунки товаров | `node tools/export-images.mjs` |
| 3D-рендеры для главной и декоров | `tools/render.sh` (список готовых: `frontend/lib/renders.json`) |

## Фотографии каталога

Оригиналы 35 фотографий из https://smartprof.kz/catalog/ сохранены в
`frontend/public/images/catalog/`. Источники и соответствия всем 35
товарам записаны в `frontend/lib/catalog-photos.json`. Обзорная галерея:
`/catalog-photos.html`. Новые карточки товаров импорт не создаёт: товар добавляется
в `seed.json`, а соответствие фото в `MATCHES` скрипта импорта.

Чертежи строения (на исходном сайте появляются при наведении на карточку) лежат в
`frontend/public/images/catalog-drawings/` под теми же именами; путь записан в поле
`drawing` каждой фотографии в `catalog-photos.json`.

Повторный импорт: `python3 tools/import-catalog-photos.py`.
Скрипт скачивает отсутствующие файлы и копирует `image.png` в
`frontend/public/catalog-logo.png`. Логотип исходного сайта — отдельный SVG-слой,
в скачанных фотографиях его нет. Компонент `ProductPhoto` накладывает APPLE PROFILES
отдельным HTML-слоем. Оригиналы сохраняются без изменений, а сайт использует
версии с бирюзовым фоном из `frontend/public/images/catalog-teal/`.
Фон заменён скриптом `python3 tools/recolor-catalog-backgrounds.py`: он меняет только
красный и синий цвет на бирюзовый #00a096, сам профиль не перерисовывается.
После импорта новых фотографий запустите его ещё раз.
Повторный импорт сохраняет выбранные версии с бирюзовым фоном.
Фото, загруженное через админку, имеет приоритет над импортированным.
На странице товара фото и схематичный подбор декора переключаются отдельно.
`export-images.mjs` продолжает создавать только резервные рисунки и не меняет импортированные фото.

## Кэш

- Redis хранит каталог 1 час, сессии админки и счётчик заявок (10 в час с одного IP).
- Next.js хранит ответ каталога 5 минут.
- Сохранение в админке сразу сбрасывает оба кэша.

## Проверки

    cd backend && DJANGO_DEBUG=1 REDIS_URL=redis://127.0.0.1:6390/8 .venv/bin/python manage.py test   # при запущенном dev.sh
    cd frontend && npm run typecheck && npm run build
