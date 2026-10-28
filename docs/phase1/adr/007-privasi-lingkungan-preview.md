# ADR-007: Privasi lingkungan preview

- Status: diterima
- Tanggal: 2026-10-27
- Sumber: registry npm (https://registry.npmjs.org, diakses 2026-10-27); keluaran perintah pada verification-log.md
- Alat: npm view, pnpm 12.15.0, Node 24.22.1

## Konteks

Preview Branching Neon menyalin data produksi, termasuk data pribadi dan hash kredensial, ke setiap preview. [Terverifikasi di brief dari dokumentasi Neon; tidak diverifikasi ulang]

## Keputusan

Percabangan dari produksi tidak diaktifkan. Lingkungan Preview menunjuk satu database staging berisi data sintetis (hasil `pnpm db:seed`). Cabang preview yatim dihapus berkala (owner-actions).

## Alternatif

Percabangan dari produksi (ditolak); preview tanpa database (ditolak: e2e butuh DB).

## Konsekuensi

Pemilik harus memisahkan DATABASE_URL per lingkungan di Vercel.

## Tingkat keyakinan

sedang
