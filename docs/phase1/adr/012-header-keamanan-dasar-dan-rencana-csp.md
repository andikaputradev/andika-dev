# ADR-012: Header keamanan dasar dan rencana CSP

- Status: digantikan ADR-018 (docs/phase3/adr)
- Tanggal: 2026-10-27
- Sumber: registry npm (https://registry.npmjs.org, diakses 2026-10-27); keluaran perintah pada verification-log.md
- Alat: npm view, pnpm 12.15.0, Node 24.22.1

## Konteks

CSP berbasis nonce memaksa rendering dinamis dan menonaktifkan optimasi statis; alternatifnya CSP berbasis hash lewat SRI eksperimental. [Terverifikasi di brief; tidak diverifikasi ulang di dokumentasi]

## Keputusan

Header statis di next.config: nosniff, X-Frame-Options DENY, Referrer-Policy, Permissions-Policy, COOP same-origin, HSTS (tanpa preload), X-Robots-Tag noindex selama SITE_INDEXING bukan enabled. Diuji e2e. CSP belum diterapkan; keputusan nonce atau hash diambil pada modul keamanan dengan mengukur dampaknya pada halaman statis.

## Alternatif

CSP nonce sekarang (ditolak: mematikan halaman statis tanpa data).

## Konsekuensi

Belum ada CSP; risiko XSS ditutup sementara oleh React dan tidak adanya input pengguna pada Fase 1.

## Tingkat keyakinan

sedang
