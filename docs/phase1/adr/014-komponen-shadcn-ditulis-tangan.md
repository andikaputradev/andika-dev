# ADR-014: Komponen shadcn ditulis tangan

- Status: diterima
- Tanggal: 2026-10-27
- Sumber: registry npm (https://registry.npmjs.org, diakses 2026-10-27); keluaran perintah pada verification-log.md
- Alat: npm view, pnpm 12.15.0, Node 24.22.1

## Konteks

CLI shadcn membutuhkan registry di ui.shadcn.com yang tidak terjangkau dari lingkungan kerja ini.

## Keputusan

Komponen Button ditulis mengikuti pola shadcn new-york (cva, Slot dari radix-ui, token CSS netral). Paket `shadcn` 4.22.1 tetap terpasang untuk penambahan komponen berikutnya oleh pemilik. [Belum diketahui: CLI belum dijalankan]

## Alternatif

Menunda UI (ditolak: butuh tombol dan halaman galat).

## Konsekuensi

Jalankan `pnpm exec shadcn add` dari jaringan yang dapat menjangkau registry untuk komponen lain.

## Tingkat keyakinan

sedang
