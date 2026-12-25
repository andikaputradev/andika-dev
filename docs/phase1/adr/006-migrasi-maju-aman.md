# ADR-006: Migrasi maju-aman

- Status: diterima
- Tanggal: 2026-10-27
- Sumber: registry npm (https://registry.npmjs.org, diakses 2026-10-27); keluaran perintah pada verification-log.md
- Alat: npm view, pnpm 12.15.0, Node 24.22.1

## Konteks

M4 mewajibkan expand/contract, CI yang menolak perubahan destruktif tanpa persetujuan pemilik, dan migrasi sebelum build pada Preview dan Production.

## Keputusan

Migrasi SQL hasil drizzle-kit dikomit. `scripts/check-migrations.ts` menolak DROP TABLE, DROP COLUMN, DROP SCHEMA, DROP TYPE, TRUNCATE, dan perubahan tipe kolom kecuali berkas memuat baris `-- owner-approved-destructive: alasan`; CODEOWNERS meminta tinjauan pemilik untuk /drizzle. `scripts/build.ts` menjalankan migrasi hanya bila VERCEL_ENV adalah preview atau production, sehingga migrasi yang gagal menggagalkan build dan versi lama tetap hidup. Tidak ada down migration. Bukti lokal: kegagalan di tengah migrasi dibatalkan seluruhnya, perbaikan maju berhasil, dua runner bersamaan tidak menerapkan ganda, dan latihan pg_dump lalu pg_restore memulihkan seluruh baris. [Terverifikasi: tes integrasi dan latihan]

## Alternatif

Down migration (ditolak per brief); migrasi manual (ditolak).

## Konsekuensi

Penanda persetujuan saja lemah bila branch protection tidak mewajibkan tinjauan CODEOWNERS (lihat owner-actions). Perilaku build Vercel belum diuji. [Belum diketahui] Sejak 2026-12-25 build preview juga mengisi naskah awal bila basis datanya kosong (D4-53).

## Tingkat keyakinan

tinggi untuk mekanisme, sedang untuk perilaku di Vercel
