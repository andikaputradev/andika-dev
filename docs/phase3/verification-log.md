# Log Verifikasi Fase 3

- Status: baseline dan pemeriksaan gerbang masuk; belum ada kode Fase 3
- Tanggal: 2026-12-22
- Sumber: keluaran perintah di sandbox agen dan GitHub Actions
- Alat: Node 24.24.0, pnpm 12.15.0, PostgreSQL 16 lokal, npm registry, GitHub REST API, Vercel API (hanya baca)

SHA untuk seluruh langkah: 7621dfc (pohon kerja bersih). Basis data uji bersifat lokal dan sementara; data uji sintetis tidak pernah masuk ke staging atau produksi.

## 1. Baseline

| No  | Perintah                                   | Kode keluar | Ringkasan keluaran                                                                                                                                  |
| --- | ------------------------------------------ | ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | CI GitHub, run 51034268054 (`main`)        | sukses      | `verify` (format, tipografi, typecheck, lint, knip, depcruise, db:check, unit, integrasi, build, migrasi, e2e, audit, SBOM), `secrets`, kanari TS 7 |
| 2   | `pnpm install --frozen-lockfile`           | 0           | selesai 6,7 detik                                                                                                                                   |
| 3   | `pnpm typecheck`; `pnpm lint`; `pnpm knip` | 0; 0; 0     | tanpa temuan                                                                                                                                        |
| 4   | `pnpm depcruise`                           | 0           | 153 modul, 291 dependensi, tanpa pelanggaran                                                                                                        |
| 5   | `pnpm db:check`                            | 0           | 1 berkas migrasi lulus                                                                                                                              |
| 6   | `pnpm test`                                | 0           | 27 berkas, 180 tes lulus                                                                                                                            |
| 7   | `pnpm test:integration`                    | 0           | 5 berkas, 22 tes lulus                                                                                                                              |
| 8   | `pnpm build` (pertama)                     | **1**       | halaman terbangun, lalu Next.js menghentikan proses dengan `SecurityFatalError` karena versi terpasang punya kerentanan yang diketahui              |
| 9   | `pnpm build` (ulang, tanpa perubahan kode) | 0           | build selesai                                                                                                                                       |
| 10  | `pnpm audit --prod`                        | **1**       | 9 advisory tingkat sedang: 7 pada `next` 16.4.2 (tertambal di 16.4.5), 2 pada `semver`; tidak ada tingkat tinggi atau kritis                        |

`pnpm test:e2e` tidak dijalankan lokal pada putaran ini; buktinya adalah langkah e2e pada run CI (baris 1). Langkah audit CI hanya gagal pada tingkat tinggi, sehingga baris 10 tidak memerahkan CI.

Advisory `next`: GHSA-mfr8-8qww-v76h, GHSA-vc7v-qv4w-wrv8, GHSA-7qx7-33qx-rqx2, GHSA-f3mh-rxg3-f5g2, GHSA-pc58-hwjq-p385, GHSA-rhh4-g77r-r9qj, GHSA-vvgp-ww4w-46vf. Advisory `semver`: GHSA-rfgr-cjwv-66j6.

## 2. Percobaan skema (PostgreSQL 16, basis data sekali pakai)

| No  | Percobaan                                                                                                                            | Hasil                                                                                                                                               |
| --- | ------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| 11  | Skema 0000, tambah nilai enum `scheduled`, sisipkan testimoni tanpa persetujuan                                                      | status `published` **ditolak**; status `scheduled` dengan `published_at` lampau **diterima**. Proyek portofolio `scheduled` tanpa izin **diterima** |
| 12  | `ADD VALUE 'scheduled'` lalu constraint yang menyebut `'scheduled'` dalam satu transaksi, pada basis data lama dan basis data kosong | keduanya gagal: `unsafe use of new value "scheduled" of enum type content_status`                                                                   |
| 13  | `ADD VALUE 'scheduled'` lalu constraint `status in ('draft','archived') or (...)` dalam satu transaksi                               | berhasil dikomit; testimoni `scheduled` tanpa persetujuan **ditolak**                                                                               |
| 14  | `UPDATE` dan `DELETE` pada `audit_logs`                                                                                              | keduanya **berhasil** (1 baris); jumlah pemicu pada skema 0                                                                                         |

Constraint yang terbukti pada langkah 13:

```sql
ALTER TYPE content_status ADD VALUE 'scheduled' BEFORE 'published';
ALTER TABLE testimonials ADD CONSTRAINT t_new CHECK (
  status in ('draft', 'archived')
  or (consent_status = 'granted' and consent_recorded_at is not null
      and evidence_ref is not null and published_at is not null)
);
```

## 3. Keadaan luar repositori (hanya baca)

| No  | Pemeriksaan                                                   | Hasil                                                                                                                                                               |
| --- | ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 15  | GitHub: repositori dan cabang `main`                          | visibilitas publik; `protected: false`                                                                                                                              |
| 16  | Vercel: daftar proyek tim, pencarian `andika`                 | `andikadev`, `andikaputra`, `andikaputra-portfolio`; tidak ada proyek untuk `andika-dev`                                                                            |
| 17  | Vercel: domain proyek `andikadev`                             | andikadev.com dan www aktif; andikadev.my.id dan andikadev.ai.id dialihkan 307 ke andikadev.com                                                                     |
| 18  | npm: 21 paket yang disebut brief                              | semua versi ada, lisensi MIT, berumur lebih dari 7 hari; `@tiptap/extensions` 3.32.0 adalah peer wajib yang tidak tercantum                                         |
| 19  | Paket `cloudinary` 2.11.0: `lib/api.js`, `lib/utils/index.js` | `api_sign_request` mendukung `sha1` dan `sha256`; `create_transformation` hanya mengirim nama dan definisi; `allowed_for_strict` hanya pada `update_transformation` |

## 4. Gerbang bagian 8 brief

| Gerbang                                                              | Status            | Alasan                                                            |
| -------------------------------------------------------------------- | ----------------- | ----------------------------------------------------------------- |
| Seluruh gerbang bagian 8                                             | [Belum diketahui] | belum ada kode Fase 3; pelaksanaan tertahan gerbang masuk (D3-01) |
| Uji kontrak Cloudinary langsung                                      | [Belum diketahui] | akun dan kredensial milik pemilik; host tidak terjangkau sandbox  |
| Skrip tugas pemilik, pembaca layar, pengaturan Console, C1 sampai C3 | [Belum diketahui] | memerlukan pemilik                                                |
