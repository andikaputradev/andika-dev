#!/bin/bash
set -euo pipefail

export PYTHONHASHSEED=0
export SOURCE_DATE_EPOCH=0
export LC_ALL=C

if [ "$#" -ne 2 ]; then
  echo "Penggunaan: scripts/fonts/build-archivo.sh <archivo-latin-wdth-normal.woff2> <keluaran.woff2>" >&2
  exit 64
fi

source_font="$1"
output_font="$2"
work_dir="$(mktemp -d)"
trap 'rm -rf "$work_dir"' EXIT

python3 -m fontTools.varLib.instancer "$source_font" wdth=85:100:112 wght=400:400:800 \
  -o "$work_dir/instanced.woff2" > /dev/null

python3 -m fontTools.subset "$work_dir/instanced.woff2" \
  --unicodes="U+0020-007E,U+00A0,U+00A9,U+00D7,U+2018-201D,U+2026" \
  --layout-features="kern,tnum,pnum,ccmp,locl" \
  --flavor=woff2 \
  --output-file="$output_font"

printf 'Berkas: %s\nUkuran: %s byte\nSHA-256: %s\n' \
  "$output_font" "$(stat -c %s "$output_font")" "$(sha256sum "$output_font" | cut -d' ' -f1)"
