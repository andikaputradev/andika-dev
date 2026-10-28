# ADR-010: Logo dari gambar pemilik

- Status: diterima
- Tanggal: 2026-10-27
- Sumber: registry npm (https://registry.npmjs.org, diakses 2026-10-27); keluaran perintah pada verification-log.md
- Alat: npm view, pnpm 12.15.0, Node 24.22.1

## Konteks

Pemilik menetapkan memakai gambar AP yang dikirim.

## Keputusan

Gambar asli disimpan di `design/brand/source/ap-logo-original.jpg`. Turunan: `public/brand/logo-ap.svg` dan komponen `LogoAp` (hasil pelacakan vektor potrace), `src/app/icon.svg` (hitam pada terang, putih pada gelap), `apple-icon.png`, `favicon.ico`, ikon 192 dan 512. Kemiripan hasil pelacakan terhadap gambar asli: IoU 0,99787 pada 1254 kali 1254 piksel. [Terverifikasi: dihitung]

## Alternatif

Memakai JPG langsung (ditolak: buram dan tidak adaptif tema).

## Konsekuensi

Hasil pelacakan bukan master vektor; minta berkas vektor asli bila ada untuk cetak.

## Tingkat keyakinan

tinggi untuk kemiripan, sedang untuk kebutuhan cetak
