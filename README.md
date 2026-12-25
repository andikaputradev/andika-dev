# Andika Putra Dev

Situs jasa pembuatan website dan aplikasi Android beserta panel adminnya (halaman publik Fase 4 dibangun sampai checkpoint C1). Next.js 16 App Router, TypeScript strict, Tailwind CSS v4, Postgres (Neon, Singapura) dengan Drizzle, deploy ke Vercel (region sin1). Situs berstatus noindex sampai pemilik mengaktifkan peluncuran.

## Prasyarat

- Node.js 24.x (lihat `.nvmrc`) dan pnpm 12.15.0 (`packageManager`).
- Docker untuk Postgres lokal, atau Postgres 17 sendiri.

## Mulai

1. `cp .env.example .env`, lalu isi nilainya (jangan komit `.env`; rahasia produksi hanya di Vercel).
2. `docker compose up -d` (butuh `POSTGRES_PASSWORD` di `.env`).
3. `pnpm install --frozen-lockfile`
4. `pnpm db:migrate` lalu `pnpm db:seed`
5. `pnpm auth:create-owner` (interaktif, membuat satu-satunya akun)
6. `pnpm dev`, lalu buka `/admin`

Untuk pengembangan tanpa akun Cloudinary, pakai `MEDIA_DRIVER=fake` dengan `CLOUDINARY_CLOUD_NAME` yang tertulis di `.env.example`. Penyimpanan palsu ditolak pada preview dan produksi.

## Skrip

| Perintah                                                               | Fungsi                                                                                    |
| ---------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `pnpm dev`, `pnpm build`, `pnpm start`                                 | pengembangan, build (migrasi dijalankan lebih dulu pada Preview dan Production), produksi |
| `pnpm typecheck`, `pnpm lint`, `pnpm format:check`                     | kualitas kode                                                                             |
| `pnpm knip`, `pnpm depcruise`                                          | kode mati dan aturan arsitektur                                                           |
| `pnpm check:typography`                                                | melarang em dash dan en dash                                                              |
| `pnpm test`, `pnpm test:integration`, `pnpm test:e2e`                  | unit dan komponen, integrasi (butuh `TEST_DATABASE_URL`), e2e terhadap hasil build        |
| `pnpm db:generate`, `pnpm db:migrate`, `pnpm db:check`, `pnpm db:seed` | basis data                                                                                |
| `pnpm test:coverage`, `pnpm test:security`                             | cakupan dengan ambang; subset keamanan                                                    |
| `pnpm build:e2e`, `pnpm check:bundle`                                  | build untuk e2e; pemindaian rahasia dan anggaran bundel klien                             |
| `pnpm seo:audit --base <url> --mode enabled` atau `disabled`           | menjelajahi situs yang sedang berjalan dan memeriksa SEO, JSON-LD, tautan, dan header     |
| `pnpm check:deploy`, `pnpm check:licenses`                             | kesesuaian `vercel.json` dengan kode; lisensi dependensi produksi                         |
| `pnpm auth:create-owner`                                               | membuat akun pemilik; `--reset` untuk pemulihan                                           |
| `pnpm media:sync`                                                      | mencetak 32 transformasi; `--terapkan` menulis ke Cloudinary                              |
| `pnpm test:cloudinary-live`                                            | uji kontrak nyata; butuh `CLOUDINARY_LIVE=1` dan kunci staging                            |
| `pnpm sbom:generate`                                                   | SBOM CycloneDX (perintah bawaan pnpm 12) untuk dependensi produksi                        |

## Struktur

| Folder                                   | Isi                                                                      |
| ---------------------------------------- | ------------------------------------------------------------------------ |
| `src/app/(public)`, `src/app/(admin)`    | rute; admin memisahkan `_ui` (klien), `_pages` (server), `_actions`      |
| `src/features/<domain>`                  | skema dan logika murni per domain, tanpa akses basis data                |
| `src/lib`                                | utilitas murni: rute, media, CSP, waktu                                  |
| `src/server`                             | `actions`, `services`, `repositories`, `db`, `media`, `auth`, `security` |
| `drizzle/`, `scripts/`, `tests/`, `e2e/` | migrasi SQL, skrip, tes integrasi dan unit skrip, Playwright             |

Lapisan ditegakkan `pnpm depcruise`. Setiap mutasi melewati `defineAction` dan `uow.mutate` (ADR-027).

## Dokumentasi

| Untuk             | Baca                                                                                                 |
| ----------------- | ---------------------------------------------------------------------------------------------------- |
| Pemilik           | `docs/admin`, `docs/phase3/owner-actions.md`                                                         |
| Operasional       | `docs/runbooks`, `docs/phase1/runbook.md`                                                            |
| Pengembang        | `docs/phase3/handoff.md`, `docs/phase3/adr`, `docs/phase1/adr`                                       |
| Keamanan, privasi | `docs/security/threat-model.md`, `docs/privacy/data-inventory.md`                                    |
| Bukti dan riwayat | `docs/phase3/verification-log.md`, `docs/phase3/decision-log.md`, `docs/phase0` sampai `docs/phase2` |
