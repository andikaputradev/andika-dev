# ADR-001: Aturan umur rilis dan penyematan versi

- Status: diterima
- Tanggal: 2026-10-27
- Sumber: registry npm (https://registry.npmjs.org, diakses 2026-10-27); keluaran perintah pada verification-log.md
- Alat: npm view, pnpm 12.15.0, Node 24.22.1

## Konteks

Brief mewajibkan rilis stabil sebelumnya bila rilis terbaru berumur kurang dari 7 hari. Menurut `npm view time` pada 2026-10-26: next 16.4.3 (2026-10-23), eslint-config-next 16.4.3, lucide-react 1.61.0 (2026-10-21), knip 6.43.0 (2026-10-24), typescript-eslint 8.72.0 dan dependency-cruiser 18.7.0 (keduanya 2026-10-19) berumur kurang dari 7 hari. [Terverifikasi: registry npm]

## Keputusan

Pin next 16.4.2, eslint-config-next 16.4.2, lucide-react 1.59.0 (1.60.0 baru berumur 6 hari), knip 6.42.0, typescript-eslint 8.71.2, dependency-cruiser 18.6.0. Semua versi dipin persis. pnpm `minimumReleaseAge: 10080` menegakkan aturan yang sama untuk dependensi transitif. `allowBuilds` menolak semua skrip siklus hidup (esbuild, libxmljs2, unrs-resolver) dan keseluruhan lulus.

## Alternatif

Memakai versi terbaru dari brief (ditolak, melanggar aturan); mengabaikan umur rilis (ditolak).

## Konsekuensi

Next.js 16.4.3 dapat memuat perbaikan keamanan. Tinjau changelog dan naikkan setelah 2026-10-30 dengan `pnpm audit`. Dependabot memakai cooldown 7 hari [Inferensi: verifikasi opsi di dokumentasi Dependabot]. `pnpm audit --prod` tidak menemukan kerentanan pada 2026-10-27 [Terverifikasi: dijalankan].

## Tingkat keyakinan

tinggi
