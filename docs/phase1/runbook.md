# Runbook Operasional

- Status: draf
- Tanggal: 2026-10-27
- Sumber: keluaran perintah pada verification-log.md; docs/phase1/adr
- Alat: psql, pg_dump, pg_restore, pnpm

## Lingkungan

Lokal (Postgres sendiri), Preview (per pull request, database staging data sintetis), Production. Kredensial dan database berbeda untuk tiap lingkungan.

## Menjalankan lokal

`pnpm install --frozen-lockfile`, isi `.env` dari `.env.example`, `pnpm db:migrate`, `pnpm db:seed`, `pnpm dev`. Cek: `GET /api/health` (hidup) dan `GET /api/health/ready` (kesiapan database).

## Migrasi maju-aman

1. Ubah skema di `src/server/db/schema`, jalankan `pnpm db:generate`, tinjau SQL.
2. Jalankan `pnpm db:check` (konsistensi drizzle-kit dan penolakan perubahan destruktif).
3. Terapkan expand lebih dulu (kolom atau tabel baru, kompatibel dengan kode lama), deploy, lalu contract pada rilis berikutnya.
4. Deploy Preview dan Production menjalankan `db:migrate` sebelum `next build`. Migrasi berjalan dalam satu transaksi dengan kunci advisory; bila gagal, seluruhnya dibatalkan, build gagal, dan versi lama tetap melayani. [Terverifikasi: tes integrasi lokal]
5. Perubahan destruktif membutuhkan baris `-- owner-approved-destructive: alasan` dan persetujuan pemilik pada PR.

## Kegagalan migrasi

Tidak ada down migration. Perbaiki dengan migrasi maju baru. Contoh teruji: migrasi dengan pembagian nol dibatalkan seluruhnya (tabel baru tidak terbentuk, jurnal tidak bertambah); migrasi perbaikan berikutnya berhasil.

## Pemulihan data

- Latihan logis lokal (teruji): `pg_dump -Fc`, kehilangan seluruh skema, `pg_restore --no-owner`, lalu hitung baris: layanan, paket, FAQ, proyek, dan pengaturan identik sebelum dan sesudah (4/19/9/3/2), lalu `pnpm db:migrate` tidak menerapkan ulang migrasi apa pun. [Terverifikasi]
- Neon: pemulihan point-in-time lewat cabang pemulihan. [Belum diketahui] Belum diuji; tindakan pemilik nomor 9.

## Rollback deploy

Gunakan fitur rollback Vercel ke deployment sebelumnya. [Belum diketahui] Belum diuji. Pastikan skema kompatibel mundur (aturan expand/contract) sebelum rollback.

## Rotasi rahasia

Ganti BETTER_AUTH_SECRET di Vercel per lingkungan, deploy ulang; sesi lama batal. Rotasi kata sandi database lewat Neon, perbarui kedua URL, deploy ulang. Rahasia tidak pernah dikirim lewat percakapan atau berkas.

## Insiden (ringkas, mengikuti fase NIST SP 800-61)

Persiapan (runbook ini, log terstruktur, SBOM), deteksi dan analisis (log, Sentry setelah dipasang, `/api/health/ready`), penahanan (cabut akses, rotasi rahasia, rollback), pemberantasan dan pemulihan (perbaikan maju, pemulihan data), pascainsiden (catat di ADR atau berkas insiden). Pelanggaran data pribadi: kewajiban pemberitahuan menurut UU PDP wajib diverifikasi ahli hukum.

## Pemeliharaan berkala

Mingguan: tinjau PR Dependabot (cooldown 7 hari), kanari TypeScript 7, `pnpm audit`. Bulanan: hapus cabang preview yatim, periksa lead melewati `retain_until`.
