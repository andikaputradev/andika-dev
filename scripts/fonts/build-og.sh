#!/bin/bash
set -euo pipefail

export PYTHONHASHSEED=0
export SOURCE_DATE_EPOCH=0
export LC_ALL=C

if [ "$#" -ne 2 ]; then
  echo "Penggunaan: scripts/fonts/build-og.sh <archivo-latin-wdth-normal.woff2> <direktori-keluaran>" >&2
  exit 64
fi

source_font="$1"
output_dir="$2"
work_dir="$(mktemp -d)"
trap 'rm -rf "$work_dir"' EXIT

build() {
  local name="$1" weight="$2" width="$3"
  python3 -m fontTools.varLib.instancer "$source_font" "wght=$weight" "wdth=$width" \
    -o "$work_dir/$name.woff2" > /dev/null
  python3 -m fontTools.ttLib.woff2 decompress -o "$work_dir/$name.ttf" "$work_dir/$name.woff2" > /dev/null
  python3 -m fontTools.subset "$work_dir/$name.ttf" \
    --unicodes="U+0020-007E,U+00A1-00FF,U+2018,U+2019,U+201C,U+201D,U+2026" \
    --layout-features="kern,ccmp,locl,mark,mkmk" \
    --notdef-outline \
    --output-file="$output_dir/$name.ttf"
  sha256sum "$output_dir/$name.ttf"
}

build archivo-judul 800 112
build archivo-label 600 85
