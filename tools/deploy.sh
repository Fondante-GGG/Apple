#!/usr/bin/env bash
# Собирает сайт здесь и выкладывает на сервер.  Запуск: tools/deploy.sh root@2.31.167.2
# Фотографии и чертежи SMARTPROF не отправляются: на сервере вместо них 3D-рендеры или фото, загруженные в админке.
set -euo pipefail
server="${1:?Укажите сервер, например root@2.31.167.2}"; root="$(cd "$(dirname "$0")/.." && pwd)"; dir=/opt/apple-profiles
tmp="$(mktemp -d ~/.cache/apple-deploy-XXXX)"; trap 'rm -rf "$tmp"' EXIT
mkdir "$tmp/src" "$tmp/out"
tar -C "$root/frontend" --exclude=./node_modules --exclude=./.next --exclude='./public/images/catalog*' --exclude=./public/catalog-photos.html --exclude=./public/catalog-logo.png -cf - . | tar -C "$tmp/src" -xf -
echo '{"photos":{},"products":{}}' > "$tmp/src/lib/catalog-photos.json"
cp -al "$root/frontend/node_modules" "$tmp/src/node_modules"
(cd "$tmp/src" && NEXT_STANDALONE=1 BACKEND_URL=http://backend:8100 NEXT_TELEMETRY_DISABLED=1 npm run build)
mkdir "$tmp/out/frontend"
cp -r "$tmp/src/.next/standalone/." "$tmp/out/frontend/"; cp -r "$tmp/src/.next/static" "$tmp/out/frontend/.next/static"; cp -r "$tmp/src/public" "$tmp/out/frontend/"
rm -f "$tmp/out/frontend/"{.env*,*.tsbuildinfo}
cp "$root/deploy/frontend.Dockerfile" "$tmp/out/frontend/Dockerfile"
cp "$root/docker-compose.yml" "$tmp/out/"; cp "$root/deploy/docker-compose.prod.yml" "$tmp/out/docker-compose.override.yml"; cp "$root/deploy/Caddyfile" "$tmp/out/"
tar -C "$root" --exclude=.venv --exclude=__pycache__ --exclude=db.sqlite3 --exclude=media --exclude=staticfiles -cf - backend | tar -C "$tmp/out" -xf -
if grep -rIl 'smartprof' "$tmp/out" --exclude-dir=node_modules; then echo 'В сборке остались материалы SMARTPROF, выкладка остановлена'; exit 1; fi
tar -C "$tmp/out" -czf - . | ssh "$server" "set -e; mkdir -p $dir; cd $dir; test -f .env || { echo 'Нет $dir/.env'; exit 1; }; rm -rf frontend backend; tar -xzf -; docker compose up -d --build --remove-orphans; docker image prune -f >/dev/null; docker compose ps"
