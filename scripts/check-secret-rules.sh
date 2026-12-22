#!/usr/bin/env bash
set -euo pipefail

gitleaks="${1:?jalur gitleaks wajib diisi}"
sample="$(mktemp -d)"
trap 'rm -r "$sample"' EXIT

random() { LC_ALL=C tr -dc 'A-Za-z0-9' < /dev/urandom | head -c "$1" || true; }

printf 'CLOUDINARY_%s=%s\n' 'API_SECRET' "$(random 27)" > "$sample/satu.txt"
printf '%s://%s:%s@contoh-cloud\n' 'cloudinary' '123456789012345' "$(random 27)" > "$sample/dua.txt"
printf 'CRON_%s=%s\n' 'SECRET' "$(random 64)" > "$sample/tiga.txt"
printf 'CLOUDINARY_%s=\nCLOUDINARY_CLOUD_NAME=contoh-cloud\n' 'API_SECRET' > "$sample/bersih.txt"

report="$sample/laporan.json"
"$gitleaks" dir "$sample" --config .gitleaks.toml --redact --no-banner --exit-code 0 \
  --log-level error --report-format json --report-path "$report"

for name in satu dua tiga; do
  grep -q "$name.txt" "$report" || { echo "Aturan tidak mengenali $name.txt" >&2; exit 1; }
done
if grep -q 'bersih.txt' "$report"; then
  echo 'Aturan salah menandai berkas bersih' >&2
  exit 1
fi
echo 'Aturan rahasia mengenali ketiga contoh dan melewati berkas bersih.'
