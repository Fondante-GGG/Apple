#!/usr/bin/env bash
# 3D-рендеры в frontend/public/renders. Нужны Blender (flatpak) и ImageMagick. Все сразу: около 15 минут.
# Запуск: tools/render.sh [hero hero-tall decors products | slug ...]
set -e
root="$(cd "$(dirname "$0")/.." && pwd)"; tmp="$(mktemp -d ~/.cache/apple-render-XXXX)"
[ $# -gt 0 ] || set -- hero hero-tall decors products
flatpak run org.blender.Blender -b --factory-startup --python-exit-code 1 -P "$root/tools/render_profiles.py" -- "$tmp" --samples 24 "$@"
for f in "$tmp"/*.png; do magick "$f" -quality 90 "$root/frontend/public/renders/$(basename "$f" .png).webp"; done
rm -r "$tmp"
