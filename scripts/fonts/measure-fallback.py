#!/usr/bin/env python3
import argparse
import collections
import re
import sys

from fontTools.ttLib import TTFont

ALLOWED = re.compile(r"[A-Za-z0-9 .,:;()'\"?!/%&+=@_\u00a0\u2018\u2019\u201c\u201d\u2026-]")


def advance_widths(font):
    cmap = font.getBestCmap()
    hmtx = font["hmtx"]
    units = font["head"].unitsPerEm
    return {chr(code): hmtx[name][0] / units for code, name in cmap.items()}


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--font", required=True)
    parser.add_argument("--fallback", required=True)
    parser.add_argument("--corpus", required=True)
    args = parser.parse_args()

    font = TTFont(args.font)
    fallback = TTFont(args.fallback)
    text = open(args.corpus, encoding="utf-8").read()
    counts = collections.Counter(ch for ch in text if ALLOWED.fullmatch(ch))
    widths = advance_widths(font)
    fallback_widths = advance_widths(fallback)

    usable = {ch: n for ch, n in counts.items() if ch in widths and ch in fallback_widths}
    total = sum(usable.values())
    font_width = sum(widths[ch] * n for ch, n in usable.items())
    fallback_width = sum(fallback_widths[ch] * n for ch, n in usable.items())
    size_adjust = font_width / fallback_width

    units = font["head"].unitsPerEm
    ascent = font["hhea"].ascent / units
    descent = abs(font["hhea"].descent) / units
    line_gap = font["hhea"].lineGap / units

    print(f"karakter dihitung: {total}")
    print(f"size-adjust: {size_adjust * 100:.2f}%")
    print(f"ascent-override: {ascent / size_adjust * 100:.2f}%")
    print(f"descent-override: {descent / size_adjust * 100:.2f}%")
    print(f"line-gap-override: {line_gap / size_adjust * 100:.2f}%")
    return 0


if __name__ == "__main__":
    sys.exit(main())
