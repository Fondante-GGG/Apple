# Apple Profiles

Сайт-каталог профилей для окон и дверей: Django (API и админка), Next.js (сайт), Redis (кэш), PostgreSQL.

## Запуск для разработки

Нужны Python 3.13+, uv, Node 22 и работающий Redis на порту 6379.

    ./dev.sh

- Сайт: http://localhost:3100
- Админка: http://localhost:8100/admin/

Создать администратора: `cd backend && DJANGO_DEBUG=1 .venv/bin/python manage.py createsuperuser`

В этом режиме данные лежат в `backend/db.sqlite3`.

## Запуск на сервере

    cp .env.example .env      # заполните секреты и адрес сайта
    docker compose up -d --build
    docker compose exec backend python manage.py createsuperuser

Порты открыты только на 127.0.0.1. Поставьте перед ними nginx или Caddy с HTTPS: сайт на 3100, а `/admin/`, `/static/` и `/media/` на 8100. Прокси должен передавать `X-Forwarded-For` и `X-Forwarded-Proto`: по первому считается лимит заявок. С HTTPS укажите `DJANGO_HTTPS=1` и `DJANGO_CSRF_TRUSTED_ORIGINS=https://ваш-домен`.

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
`frontend/public/images/catalog/`. Источники и соответствия 23 существующим
товарам записаны в `frontend/lib/catalog-photos.json`. Остальные 12 фотографий
доступны в обзорной галерее `/catalog-photos.html`; новые карточки товаров не создаются.

Повторный импорт: `python3 tools/import-catalog-photos.py`.
Скрипт скачивает отсутствующие файлы и копирует `image.png` в
`frontend/public/catalog-logo.png`. Логотип исходного сайта — отдельный SVG-слой,
в скачанных фотографиях его нет. Компонент `ProductPhoto` накладывает APPLE PROFILES
отдельным HTML-слоем. Оригиналы сохраняются без изменений, а сайт использует
версии с бирюзовым фоном из `frontend/public/images/catalog-teal/`.
Фон заменён встроенным инструментом imagegen с инструкцией: «Заменить только
красный или синий фон на бирюзовый #00a096, сохранить геометрию, белый пластик,
уплотнители, ракурс и кадрирование; не добавлять текст и логотипы».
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
