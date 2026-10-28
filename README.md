# Andika Putra Dev

Fondasi situs jasa pembuatan website dan aplikasi Android (Fase 1). Next.js 16 App Router, TypeScript strict, Tailwind CSS v4, Postgres (Neon, Singapura) dengan Drizzle, deploy ke Vercel (region sin1). Situs berstatus noindex sampai pemilik mengaktifkan peluncuran.

## Prasyarat

- Node.js 24.x (lihat `.nvmrc`) dan pnpm 12.15.0 (`packageManager`).
- Docker untuk Postgres lokal, atau Postgres 17 sendiri.

## Mulai

1. `cp .env.example .env`, lalu isi nilainya (jangan komit `.env`; rahasia produksi hanya di Vercel).
2. `docker compose up -d` (butuh `POSTGRES_PASSWORD` di `.env`).
3. `pnpm install --frozen-lockfile`
4. `pnpm db:migrate` lalu `pnpm db:seed`
5. `pnpm dev`

## Skrip

| Perintah                                                               | Fungsi                                                                                    |
| ---------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `pnpm dev`, `pnpm build`, `pnpm start`                                 | pengembangan, build (migrasi dijalankan lebih dulu pada Preview dan Production), produksi |
| `pnpm typecheck`, `pnpm lint`, `pnpm format:check`                     | kualitas kode                                                                             |
| `pnpm knip`, `pnpm depcruise`                                          | kode mati dan aturan arsitektur                                                           |
| `pnpm check:typography`                                                | melarang em dash dan en dash                                                              |
| `pnpm test`, `pnpm test:integration`, `pnpm test:e2e`                  | unit dan komponen, integrasi (butuh `TEST_DATABASE_URL`), e2e terhadap hasil build        |
| `pnpm db:generate`, `pnpm db:migrate`, `pnpm db:check`, `pnpm db:seed` | basis data                                                                                |
| `pnpm sbom:generate`                                                   | SBOM CycloneDX (perintah bawaan pnpm 12) untuk dependensi produksi                        |

## Struktur

`src/app` (rute), `src/components` (UI), `src/config` (konfigurasi dan validasi env), `src/features/<domain>` (skema dan logika domain), `src/server/{db,repositories,services,logging}` (lapisan server), `drizzle/` (migrasi SQL), `scripts/`, `tests/`, `e2e/`, `docs/`.

## Dokumentasi

`docs/phase0` (riset dan keputusan), `docs/phase1` (rencana, ADR, model ancaman, runbook, log verifikasi, tindakan pemilik).
