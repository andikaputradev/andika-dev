# ADR-004: Arsitektur berlapis dan injeksi dependensi

- Status: diterima
- Tanggal: 2026-10-27
- Sumber: registry npm (https://registry.npmjs.org, diakses 2026-10-27); keluaran perintah pada verification-log.md
- Alat: npm view, pnpm 12.15.0, Node 24.22.1

## Konteks

M2 mewajibkan lapisan handler, service, repository, db dengan composition root dan tanpa singleton yang diimpor sembarang.

## Keputusan

Dependensi mengarah ke dalam. `src/server/container.ts` hanya merakit (murni, tanpa env); `src/server/app-container.ts` menyambungkan env, database, dan logger dan hanya diimpor lapisan handler. Tujuh aturan dependency-cruiser menggagalkan CI: tanpa siklus, klien tidak mengimpor server, domain murni, repository tidak mengimpor service, service tidak mengimpor container, skema Drizzle hanya di lapisan data, produksi tidak mengimpor tes. Modul server mengimpor `server-only`; skrip dijalankan dengan kondisi `react-server` dan Vitest memakai alias stub. Bukti: depcruise 98 modul tanpa pelanggaran; tes integrasi container lulus.

## Alternatif

Singleton global (ditolak); kerangka DI (ditolak: berlebihan untuk skala ini).

## Konsekuensi

Menambah fitur berarti menambah repository dan service lalu merakitnya di container.

## Tingkat keyakinan

tinggi
