# 01 Token

- Status: dibangkitkan dari src/styles/tokens.css oleh `pnpm tokens:docs`; jangan disunting manual
- Tanggal: 2026-11-08
- Sumber: src/styles/tokens.css; kontras dihitung dengan culori 4.0.2 (rumus WCAG 2.x)
- Alat: culori 4.0.2, Node 24

Tiga lapis: primitif (skala dan ukuran mentah), semantik (peran, berbeda per tema), dan komponen (mengacu ke semantik). Komponen dan halaman hanya memakai lapis semantik dan komponen.

## Primitif warna (OKLCH)

| Token | OKLCH | Hex |
| --- | --- | --- |
| `tinta-50` | `oklch(0.9592 0.0192 273.2)` | #edf1ff |
| `tinta-100` | `oklch(0.925 0.028 268)` | #dee6fa |
| `tinta-200` | `oklch(0.86 0.04 267)` | #c5d1ec |
| `tinta-300` | `oklch(0.76 0.055 267)` | #a1b1d5 |
| `tinta-400` | `oklch(0.66 0.066 266)` | #7f92bb |
| `tinta-500` | `oklch(0.56 0.074 266)` | #6074a0 |
| `tinta-600` | `oklch(0.47 0.078 266)` | #465987 |
| `tinta-700` | `oklch(0.37 0.078 266)` | #2c3e69 |
| `tinta-800` | `oklch(0.256 0.0734 266.9)` | #132046 |
| `tinta-900` | `oklch(0.233 0.0698 265)` | #0d1b3e |
| `tinta-950` | `oklch(0.2013 0.0572 267.6)` | #0b1430 |
| `semen-50` | `oklch(0.9808 0.0028 128.5)` | #f8f9f7 |
| `semen-100` | `oklch(0.9331 0.0058 153.8)` | #e6eae7 |
| `semen-200` | `oklch(0.89 0.006 154)` | #d8dcd9 |
| `semen-300` | `oklch(0.83 0.007 154)` | #c4c9c5 |
| `semen-400` | `oklch(0.74 0.008 154)` | #a7aca8 |
| `kobalt-50` | `oklch(0.965 0.0164 270)` | #eff3ff |
| `kobalt-100` | `oklch(0.93 0.0332 270)` | #dfe7ff |
| `kobalt-200` | `oklch(0.87 0.0633 271)` | #c5d3ff |
| `kobalt-300` | `oklch(0.742 0.1326 272.4)` | #8fa5ff |
| `kobalt-400` | `oklch(0.64 0.19 268)` | #5b81fe |
| `kobalt-500` | `oklch(0.56 0.225 267)` | #3a62f6 |
| `kobalt-600` | `oklch(0.4938 0.2428 266.4)` | #2447e8 |
| `kobalt-700` | `oklch(0.43 0.21 266)` | #1a3ac0 |
| `kobalt-800` | `oklch(0.36 0.17 266)` | #132d94 |
| `kobalt-900` | `oklch(0.3 0.13 266)` | #0f246e |
| `kobalt-950` | `oklch(0.25 0.1 266)` | #0b1b51 |
| `kuning-100` | `oklch(0.96 0.0638 95)` | #fff2c2 |
| `kuning-400` | `oklch(0.8575 0.1752 88.5)` | #ffc800 |
| `kuning-700` | `oklch(0.58 0.1256 70)` | #a96b00 |
| `hijau-100` | `oklch(0.95 0.04 160)` | #d9f7e5 |
| `hijau-300` | `oklch(0.791 0.1373 162.2)` | #58d6a0 |
| `hijau-700` | `oklch(0.49 0.11 159.6)` | #05734a |
| `hijau-900` | `oklch(0.33 0.07 160)` | #074029 |
| `merah-100` | `oklch(0.95 0.0249 27)` | #ffe9e6 |
| `merah-300` | `oklch(0.7594 0.1434 26.1)` | #ff8a80 |
| `merah-700` | `oklch(0.5013 0.1783 28.7)` | #b3261e |
| `merah-900` | `oklch(0.33 0.1 28)` | #5f1a15 |

## Semantik

| Token | Terang | Gelap |
| --- | --- | --- |
| `page` | `semen-100` (#e6eae7) | `tinta-950` (#0b1430) |
| `surface` | `semen-50` (#f8f9f7) | `tinta-800` (#132046) |
| `raised` | `semen-50` (#f8f9f7) | `tinta-700` (#2c3e69) |
| `slot` | `semen-200` (#d8dcd9) | `tinta-900` (#0d1b3e) |
| `ink` | `tinta-900` (#0d1b3e) | `tinta-50` (#edf1ff) |
| `ink-muted` | `tinta-600` (#465987) | `tinta-200` (#c5d1ec) |
| `line` | `tinta-900` (#0d1b3e) | `kobalt-300` (#8fa5ff) |
| `line-soft` | `tinta-200` (#c5d1ec) | `tinta-600` (#465987) |
| `hole` | `semen-300` (#c4c9c5) | `tinta-800` (#132046) |
| `action` | `kobalt-600` (#2447e8) | `kobalt-300` (#8fa5ff) |
| `action-hover` | `kobalt-700` (#1a3ac0) | `kobalt-200` (#c5d3ff) |
| `action-ink` | `semen-50` (#f8f9f7) | `tinta-950` (#0b1430) |
| `link` | `kobalt-600` (#2447e8) | `kobalt-300` (#8fa5ff) |
| `signal` | `kuning-400` (#ffc800) | `kuning-400` (#ffc800) |
| `signal-ink` | `tinta-900` (#0d1b3e) | `tinta-900` (#0d1b3e) |
| `success` | `hijau-700` (#05734a) | `hijau-300` (#58d6a0) |
| `danger` | `merah-700` (#b3261e) | `merah-300` (#ff8a80) |
| `danger-ink` | `semen-50` (#f8f9f7) | `tinta-950` (#0b1430) |
| `focus-accent` | `kuning-400` (#ffc800) | `kuning-400` (#ffc800) |
| `focus-ring` | `tinta-900` (#0d1b3e) | `kobalt-100` (#dfe7ff) |

## Komponen

| Token | Mengacu ke |
| --- | --- |
| `c-plate-fill` | `surface` |
| `c-plate-line` | `line` |
| `c-plate-raised-fill` | `raised` |
| `c-module-fill` | `surface` |
| `c-module-line` | `line` |
| `c-module-fill-on` | `signal` |
| `c-module-ink-on` | `signal-ink` |
| `c-slot-fill` | `slot` |
| `c-tag-fill` | `ink` |
| `c-tag-ink` | `page` |
| `c-button-fill` | `action` |
| `c-button-fill-hover` | `action-hover` |
| `c-button-ink` | `action-ink` |
| `c-whatsapp-fill` | `signal` |
| `c-whatsapp-ink` | `signal-ink` |
| `c-field-fill` | `surface` |
| `c-field-line` | `line` |
| `c-ring-accent` | `focus-accent` |
| `c-ring` | `focus-ring` |
| `c-shadow-ink` | `line` |

## Bentuk, tipografi, dan lapisan

| Token | Nilai |
| --- | --- |
| `cut-run` | `0.65` |
| `cut-sm` | `0.5rem` |
| `cut-md` | `1rem` |
| `cut-lg` | `1.5rem` |
| `notch-depth` | `0.375rem` |
| `notch-width` | `1.5rem` |
| `module-height` | `2.75rem` |
| `bw-hair` | `1px` |
| `bw-line` | `2px` |
| `bw-ring-accent` | `2px` |
| `bw-ring` | `3px` |
| `round-full` | `9999px` |
| `ink-offset-1` | `2px` |
| `ink-offset-2` | `4px` |
| `hole-radius` | `1px` |
| `hole-pitch` | `1.5rem` |
| `scroll-offset` | `5rem` |
| `measure` | `68ch` |
| `container` | `75rem` |
| `z-base` | `0` |
| `z-raised` | `10` |
| `z-sticky` | `20` |
| `z-overlay` | `40` |
| `z-modal` | `100` |
| `z-toast` | `1000` |
| `font-stack` | `var(--font-archivo, system-ui), 'Archivo Fallback', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif` |
| `wght-display` | `800` |
| `wght-heading` | `700` |
| `wght-body` | `400` |
| `wght-label` | `600` |
| `wdth-display` | `112%` |
| `wdth-display-narrow` | `92%` |
| `wdth-body` | `100%` |
| `wdth-label` | `85%` |
| `fs-xs` | `0.8rem` |
| `fs-sm` | `0.875rem` |
| `fs-base` | `1rem` |
| `fs-lg` | `1.25rem` |
| `fs-h3` | `clamp(1.25rem, 1.1rem + 0.6vw, 1.5625rem)` |
| `fs-h2` | `clamp(1.953rem, 1.5rem + 1.9vw, 3.052rem)` |
| `fs-display` | `clamp(2rem, 1.2rem + 3.5vw, 3.5rem)` |
| `lh-display` | `1.05` |
| `lh-heading` | `1.15` |
| `lh-body` | `1.55` |
| `lh-label` | `1.3` |

## Kontras

| Pasangan | Jenis | Batas | terang | gelap |
| --- | --- | --- | --- | --- |
| `ink` pada `page` | teks | 4,50 | 13,90 (lulus) | 16,10 (lulus) |
| `ink` pada `surface` | teks | 4,50 | 15,99 (lulus) | 14,08 (lulus) |
| `ink` pada `raised` | teks | 4,50 | 15,99 (lulus) | 9,34 (lulus) |
| `ink` pada `slot` | teks | 4,50 | 12,17 (lulus) | 14,98 (lulus) |
| `ink-muted` pada `page` | teks | 4,50 | 5,67 (lulus) | 11,84 (lulus) |
| `ink-muted` pada `surface` | teks | 4,50 | 6,52 (lulus) | 10,36 (lulus) |
| `ink-muted` pada `raised` | teks | 4,50 | 6,52 (lulus) | 6,87 (lulus) |
| `ink-muted` pada `slot` | teks | 4,50 | 4,96 (lulus) | 11,02 (lulus) |
| `link` pada `page` | teks | 4,50 | 5,50 (lulus) | 7,77 (lulus) |
| `link` pada `surface` | teks | 4,50 | 6,33 (lulus) | 6,80 (lulus) |
| `action-ink` pada `action` | teks | 4,50 | 6,33 (lulus) | 7,77 (lulus) |
| `action-ink` pada `action-hover` | teks | 4,50 | 8,22 (lulus) | 12,19 (lulus) |
| `signal-ink` pada `signal` | teks | 4,50 | 10,87 (lulus) | 10,87 (lulus) |
| `success` pada `page` | teks | 4,50 | 4,87 (lulus) | 9,97 (lulus) |
| `success` pada `surface` | teks | 4,50 | 5,61 (lulus) | 8,72 (lulus) |
| `danger` pada `page` | teks | 4,50 | 5,38 (lulus) | 7,95 (lulus) |
| `danger` pada `surface` | teks | 4,50 | 6,19 (lulus) | 6,95 (lulus) |
| `danger-ink` pada `danger` | teks | 4,50 | 6,19 (lulus) | 7,95 (lulus) |
| `c-tag-ink` pada `c-tag-fill` | teks | 4,50 | 13,90 (lulus) | 16,10 (lulus) |
| `c-button-ink` pada `c-button-fill` | teks | 4,50 | 6,33 (lulus) | 7,77 (lulus) |
| `c-button-ink` pada `c-button-fill-hover` | teks | 4,50 | 8,22 (lulus) | 12,19 (lulus) |
| `c-whatsapp-ink` pada `c-whatsapp-fill` | teks | 4,50 | 10,87 (lulus) | 10,87 (lulus) |
| `c-module-ink-on` pada `c-module-fill-on` | teks | 4,50 | 10,87 (lulus) | 10,87 (lulus) |
| `line` pada `page` | komponen UI | 3,00 | 13,90 (lulus) | 7,77 (lulus) |
| `line` pada `surface` | komponen UI | 3,00 | 15,99 (lulus) | 6,80 (lulus) |
| `line` pada `raised` | komponen UI | 3,00 | 15,99 (lulus) | 4,51 (lulus) |
| `action` pada `page` | komponen UI | 3,00 | 5,50 (lulus) | 7,77 (lulus) |
| `action` pada `surface` | komponen UI | 3,00 | 6,33 (lulus) | 6,80 (lulus) |
| `focus-ring` pada `page` | komponen UI | 3,00 | 13,90 (lulus) | 14,74 (lulus) |
| `focus-ring` pada `surface` | komponen UI | 3,00 | 15,99 (lulus) | 12,89 (lulus) |
| `focus-ring` pada `raised` | komponen UI | 3,00 | 15,99 (lulus) | 8,56 (lulus) |
| `c-field-line` pada `c-field-fill` | komponen UI | 3,00 | 15,99 (lulus) | 6,80 (lulus) |
