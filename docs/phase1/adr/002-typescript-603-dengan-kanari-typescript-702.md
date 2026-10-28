# ADR-002: TypeScript 6.0.3 dengan kanari TypeScript 7.0.2

- Status: diterima
- Tanggal: 2026-10-27
- Sumber: registry npm (https://registry.npmjs.org, diakses 2026-10-27); keluaran perintah pada verification-log.md
- Alat: npm view, pnpm 12.15.0, Node 24.22.1

## Konteks

Brief menyatakan TypeScript 7.0 memakai kompiler native tanpa API programatik stabil dan typescript-eslint belum mendukungnya.

## Keputusan

Pin typescript 6.0.3 sebagai paket utama. CI menjalankan kanari non-blocking `pnpm dlx typescript@7.0.2 --noEmit`. Dijalankan lokal: TypeScript 7.0.2 memproses 55 berkas di src dan selesai tanpa galat (exit 0). [Terverifikasi: dijalankan]

## Alternatif

TypeScript 7 sebagai utama (ditolak: lint tipe tidak dapat berjalan).

## Konsekuensi

Beralih ke TypeScript 7 setelah typescript-eslint mendukungnya; hasil kanari dicatat tiap pekan.

## Tingkat keyakinan

tinggi
