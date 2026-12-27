#!/usr/bin/env bash
# Локальный запуск: сайт http://localhost:3100, админка http://localhost:8100/admin/
set -e
cd "$(dirname "$0")"
export DJANGO_DEBUG=1 REVALIDATE_SECRET=dev FRONTEND_REVALIDATE_URL=http://127.0.0.1:3100/revalidate
# Свой Redis только для кэша, без записи на диск: системный перестаёт принимать данные, когда диск заполнен
export REDIS_URL=redis://127.0.0.1:6390/0
trap 'kill 0' EXIT
"$(command -v redis-server || command -v valkey-server)" --port 6390 --bind 127.0.0.1 --save "" --appendonly no --maxmemory 128mb --maxmemory-policy allkeys-lru --loglevel warning &
[ -d backend/.venv ] || (cd backend && uv venv .venv && uv pip install --python .venv/bin/python -r requirements.txt)
[ -d frontend/node_modules ] || (cd frontend && npm install)
(cd backend && .venv/bin/python manage.py migrate -v0 && .venv/bin/python manage.py seed)
(cd backend && exec .venv/bin/python manage.py runserver 8100) &
(cd frontend && exec npm run dev) &
wait
