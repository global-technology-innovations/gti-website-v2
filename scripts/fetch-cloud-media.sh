#!/bin/bash
# Завантажує файли зі Strapi Cloud CDN, поки бакет живий (до 2026-09-01).
# Використання:
#   1) вписати URL (по одному на рядок) у backups/cv-urls.txt
#   2) ./scripts/fetch-cloud-media.sh
set -u
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
LIST="$ROOT/backups/cv-urls.txt"
DEST="$ROOT/backups/cv"

[ -s "$LIST" ] || { echo "Порожній $LIST — спершу додайте URL із листів про заявки."; exit 1; }
mkdir -p "$DEST"

total=0; ok=0; fail=0
while IFS= read -r url; do
  url="$(printf '%s' "$url" | tr -d '\r' | xargs)"
  case "$url" in ""|\#*) continue ;; esac
  total=$((total+1))
  name="$(basename "${url%%\?*}")"
  if /usr/bin/curl -fsS -m 120 -o "$DEST/$name" "$url"; then
    size=$(stat -f%z "$DEST/$name")
    if [ "$size" -gt 0 ]; then echo "OK    $name ($size Б)"; ok=$((ok+1))
    else echo "EMPTY $name"; fail=$((fail+1)); fi
  else
    echo "FAIL  $url"; fail=$((fail+1))
  fi
done < "$LIST"

echo "----"
echo "URL: $total | завантажено: $ok | помилок: $fail"
[ "$fail" -eq 0 ] || exit 1
