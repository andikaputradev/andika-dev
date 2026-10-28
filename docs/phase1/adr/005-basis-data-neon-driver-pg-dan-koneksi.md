# ADR-005: Basis data Neon, driver pg, dan koneksi

- Status: diterima dengan pengukuran tertunda
- Tanggal: 2026-10-27
- Sumber: registry npm (https://registry.npmjs.org, diakses 2026-10-27); keluaran perintah pada verification-log.md
- Alat: npm view, pnpm 12.15.0, Node 24.22.1

## Konteks

Brief menetapkan Neon lewat Vercel Marketplace, region Singapura, dengan koneksi pooled untuk aplikasi dan tanpa pool untuk migrasi.

## Keputusan

Driver `pg` Pool (maksimal 5, batas waktu koneksi 5 detik) ke DATABASE_URL pooled; migrasi memakai DATABASE_URL_UNPOOLED dengan kunci advisory. Pilihan driver final menunggu pengukuran di Vercel Fluid compute dan Neon (latensi p95, jumlah koneksi, laju galat) dan belum dilakukan. [Belum diketahui] Kandidat pembanding: `@neondatabase/serverless` 1.2.0. Postgres lokal yang dipakai uji adalah 16; docker-compose memakai 17; versi mayor Neon harus dicocokkan saat provisioning. [Belum diketahui]

## Alternatif

`@neondatabase/serverless` sejak awal (ditunda sampai ada ukuran).

## Konsekuensi

Skema diverifikasi hanya pada Postgres 16 lokal, belum pada Neon Singapura.

## Tingkat keyakinan

sedang
