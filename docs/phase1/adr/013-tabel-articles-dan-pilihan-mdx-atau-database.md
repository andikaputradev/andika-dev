# ADR-013: Tabel articles dan pilihan MDX atau database

- Status: ditutup oleh ADR-023 (docs/phase3/adr)
- Tanggal: 2026-10-27
- Sumber: registry npm (https://registry.npmjs.org, diakses 2026-10-27); keluaran perintah pada verification-log.md
- Alat: npm view, pnpm 12.15.0, Node 24.22.1

## Konteks

Keputusan Fase 0 mengasumsikan artikel berupa MDX di repositori, sedangkan brief Fase 1 menyebut seed tanpa artikel fiktif.

## Keputusan

Tabel `articles` dibuat agar kedua pilihan tetap terbuka; tidak diisi. Keputusan final di Fase 4. [Asumsi]

## Alternatif

Tanpa tabel articles (ditolak: risiko merombak skema).

## Konsekuensi

Satu tabel kosong tambahan sampai keputusan.

## Tingkat keyakinan

sedang
