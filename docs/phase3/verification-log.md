# Log Verifikasi Fase 3

- Status: gerbang teknis lulus di GitHub Actions dan di klon bersih pada SHA 11c4239; gerbang yang memerlukan pemilik [Belum diketahui]
- Tanggal: 2026-12-22 sampai 2026-12-23
- Sumber: keluaran perintah di sandbox agen dan GitHub Actions
- Alat: Node 24.24.0, pnpm 12.15.0, PostgreSQL 16 lokal, npm registry, GitHub REST API, Vercel API (hanya baca)

SHA untuk bagian 1 sampai 3: 7621dfc (pohon kerja bersih, sebelum kode Fase 3). SHA untuk bagian 4 dan seterusnya disebut per tabel. Basis data uji bersifat lokal dan sementara; data uji sintetis tidak pernah masuk ke staging atau produksi.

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

## 4. Simulasi alur CI

Alur `.github/workflows/ci.yml` hanya berjalan pada pull request dan `main`. Perintahnya juga dijalankan berurutan pada klon bersih di sandbox. Perbedaan yang diketahui: sandbox memakai PostgreSQL 16 sedangkan alur CI memakai PostgreSQL 17, dan simulasi ini mematikan perekaman jejak Playwright.

**Koreksi 2026-12-23.** Versi awal bagian ini menyatakan GitHub Actions belum pernah menjalankan kode Fase 3. Itu keliru: pull request nomor 9 sudah terbuka sejak 2026-12-22, dan langkah e2e pada alur `CI` gagal di setiap SHA yang selesai dijalankan sampai 1e9c08b. Sebab dan perbaikannya ada pada bagian 11.

| No  | SHA     | Hasil | Penyebab dan tindak lanjut                                                                                                                                                                                           |
| --- | ------- | ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | d63d044 | gagal | e2e keluar 1: 66 lulus, 1 gagal, 1 tidak berjalan. Tes menekan "Hapus permanen" sebelum tabel disegarkan. Diperbaiki pada tes (b7b3f4a); server memang menolak menghapus permanen konten yang tidak berada di Sampah |
| 2   | 1149846 | lulus | semua langkah keluar 0; e2e 68 lulus                                                                                                                                                                                 |
| 3   | ca6d65b | gagal | cakupan keluar 1: perbaikan saringan memakai nilai `rem` mentah yang dilarang aturan token Fase 2. Aturan dipertahankan, kode diganti (55e990c)                                                                      |
| 4   | 55e990c | lulus | tabel di bawah                                                                                                                                                                                                       |

Hasil simulasi ke-4, SHA 55e990c, 2026-12-22:

| Perintah                              | Kode keluar | Ringkasan                                                                                                                     |
| ------------------------------------- | ----------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `pnpm install --frozen-lockfile`      | 0           | lockfile sesuai                                                                                                               |
| `pnpm format:check`                   | 0           | bersih                                                                                                                        |
| `pnpm check:typography`               | 0           | tanpa em dash dan en dash                                                                                                     |
| `pnpm typecheck`                      | 0           | bersih                                                                                                                        |
| `pnpm lint`                           | 0           | nol peringatan                                                                                                                |
| `pnpm knip`                           | 0           | bersih                                                                                                                        |
| `pnpm depcruise`                      | 0           | bersih                                                                                                                        |
| `pnpm db:check`                       | 0           | bersih                                                                                                                        |
| `pnpm test:coverage`                  | 0           | 56 berkas, 599 tes (unit, komponen, properti, integrasi)                                                                      |
| `pnpm build:e2e` dan build produksi   | 0           | sukses                                                                                                                        |
| `pnpm check:bundle` (dua hasil build) | 0           | 54 berkas klien tanpa rahasia; rute admin 159,7 sampai 215,6 kB gzip, semua di bawah batas; editor tidak ada pada muatan awal |
| `playwright install`                  | tidak jalan | peramban sudah tersedia di sandbox                                                                                            |
| `pnpm test:e2e --trace off`           | 0           | 71 lulus                                                                                                                      |
| `pnpm sbom:generate`                  | 0           | terbentuk                                                                                                                     |

Cakupan baris per ambang:

| Bagian                           | Hasil  | Ambang |
| -------------------------------- | ------ | ------ |
| `src/server`                     | 86,00% | 80%    |
| `src/features`                   | 97,23% | 80%    |
| `src/server/media`               | 94,77% | 90%    |
| `src/lib/media`                  | 100%   | 90%    |
| `src/features/content/rich-text` | 100%   | 90%    |
| `src/server/auth`                | 100%   | 90%    |
| seluruh kode yang diukur         | 89,85% | -      |

## 5. Pemeriksaan tambahan

Dijalankan 2026-12-22 pada ca6d65b, kecuali disebut lain. Selisihnya dengan 55e990c hanya dua baris kelas CSS pada saringan leads dan log audit.

| Perintah                                         | Kode keluar | Ringkasan                                                                         |
| ------------------------------------------------ | ----------- | --------------------------------------------------------------------------------- |
| `pnpm test:security` (55e990c)                   | 0           | 17 berkas, 264 tes                                                                |
| `pnpm audit --prod`                              | 0           | tidak ada kerentanan yang diketahui                                               |
| `pnpm check:licenses`                            | 0           | 249 paket produksi sesuai kebijakan                                               |
| `pnpm check:deploy`                              | 0           | 2 berkas, 5 job                                                                   |
| `gitleaks git` 8.30.0                            | 0           | tidak ada kebocoran pada seluruh riwayat                                          |
| `scripts/check-secret-rules.sh`                  | 0           | aturan mengenali ketiga contoh rahasia dan melewati berkas bersih                 |
| `pnpm dlx typescript@7.0.2 --noEmit`             | 0           | uji dini TypeScript 7 bersih                                                      |
| `pnpm media:sync` tanpa `--terapkan`             | 0           | mencetak 32 transformasi; tidak ada yang dikirim                                  |
| `pnpm db:migrate` pada database kosong, dua kali | 0           | 28 tabel, 4 migrasi; jalan kedua tidak mengubah apa pun                           |
| `pnpm db:seed` pada database kosong              | 0           | 4 layanan, 19 paket, 8 FAQ, 3 proyek, 2 pengaturan; nol testimoni, leads, artikel |

## 6. Cacat yang ditemukan saat menyusun paket tinjauan

Rekaman layar pada lebar 1280 memperlihatkan isian tanggal di halaman Leads saling bertumpuk. Pengukuran pada 1024 piksel: 42 piksel di Leads dan 18 piksel di Log audit. Axe dan pemeriksaan gulir mendatar tidak menangkapnya karena keduanya hanya berjalan pada 390 dan 1440.

Tes baru memeriksa tumpang tindih isian di semua rute admin pada 768, 1024, dan 1280. Tes itu gagal pada kode lama dan lulus pada kode baru.

Satu kegagalan e2e pada pengurutan FAQ dengan papan ketik pernah muncul sekali saat tes berjalan paralel. Saat itu penyebabnya tidak ditemukan. Kegagalan itu muncul lagi pada 2026-12-23 dan penyebabnya kini diketahui; lihat bagian 9.

## 7. Gerbang bagian 8 brief

| Gerbang                                                            | Status            | Bukti atau alasan                                                                                                                  |
| ------------------------------------------------------------------ | ----------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Instalasi beku, typecheck, lint, knip, depcruise, semua tes, build | lulus lokal       | bagian 4                                                                                                                           |
| Migrasi dari database kosong, `drizzle-kit check`                  | lulus lokal       | bagian 4 dan 5                                                                                                                     |
| Tes keamanan                                                       | lulus lokal       | `pnpm test:security`, `check:bundle`, e2e `keamanan.spec.ts`                                                                       |
| Axe semua rute admin, dua tema, 390 dan 1440                       | lulus lokal       | e2e `aksesibilitas.spec.ts`                                                                                                        |
| Nol pelanggaran CSP                                                | lulus lokal       | setiap tes e2e admin gagal bila peristiwa `securitypolicyviolation` muncul; build uji, bukan preview                               |
| Cakupan, laporan bundel, editor di luar rute lain                  | lulus lokal       | bagian 4                                                                                                                           |
| Dokumentasi P16 dan ADR                                            | selesai           | docs/admin, docs/runbooks, docs/security, docs/privacy, ADR-017 sampai ADR-028                                                     |
| GitHub Actions                                                     | lulus             | bagian 11                                                                                                                          |
| Uji kontrak Cloudinary langsung                                    | [Belum diketahui] | kredensial milik pemilik; host ditolak sandbox. Dampak: unggah, tanda tangan, dan transformasi nyata belum terbukti                |
| Pengaturan Console Cloudinary                                      | [Belum diketahui] | hanya pemilik yang dapat memeriksa. Dampak: tanpa Strict Transformations, transformasi bebas dapat menghabiskan kuota              |
| Preview Vercel, Neon, dan cron                                     | [Belum diketahui] | proyek dan database belum ada. Dampak: jadwal terbit dan retensi leads belum terbukti di lingkungan nyata                          |
| Tinjauan manual papan ketik dan pembaca layar                      | [Belum diketahui] | alur papan ketik diuji otomatis; pembaca layar memerlukan orang. Dampak: kejelasan pengumuman editor dan pengunggah belum terbukti |
| Skrip tugas pemilik                                                | [Belum diketahui] | memerlukan pemilik. Dampak: ukuran keberhasilan utama fase ini belum terbukti                                                      |
| Persetujuan C1, C2, dan C3                                         | [Belum diketahui] | docs/phase3/tinjauan                                                                                                               |

Semua baris [Belum diketahui] tercantum pada docs/phase3/owner-actions.md.

## 8. Tambahan layanan Keamanan Siber dan Web3 (ADR-028)

SHA 0f702c9, 2026-12-22. Simulasi CI diulang pada klon bersih; langkah yang tidak saling bergantung dijalankan bersamaan, isinya tetap sama.

| Pemeriksaan                                                      | Hasil                                                                                                               |
| ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Tes baru pada kode lama                                          | keluar 1: 4 gagal, 14 lulus, sesuai harapan                                                                         |
| Tes yang sama pada kode baru                                     | keluar 0: 18 lulus                                                                                                  |
| Migrasi dan seed di atas basis data versi sebelumnya yang berisi | keluar 0; sidik isi keempat layanan lama sama sebelum dan sesudah; dua layanan baru berstatus draf dengan nol paket |
| Seluruh langkah alur CI, kecuali pemasangan peramban             | keluar 0: 602 tes, 71 e2e, cakupan baris 89,85%                                                                     |

Jumlah pada bagian 5 (4 layanan, 4 migrasi) kini menjadi 6 layanan dan 5 migrasi.

## 9. HW POS dan urutan konten

2026-12-23. HW POS dipertahankan pada `/hwpos` (D3-35, SHA c515997). Cacat urutan diperbaiki pada SHA 520140c.

| Pemeriksaan                                                                           | Hasil                                                                                     |
| ------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| Tes rute situs lama: `vitest run tests/unit/situs-lama.test.ts`                       | kode lama keluar 1: 1 gagal (`/hwpos` tanpa tujuan); kode baru keluar 0: 17 lulus         |
| Tes redirect: `vitest run --project integration tests/integration/operations.test.ts` | kode lama keluar 1: redirect dari `/hwpos` diterima; kode baru keluar 0: 12 lulus         |
| Sidik jari `HWPOS-Setup-1.0.0.exe` di repositori lama                                 | sama dengan yang dipublikasikan situs lama                                                |
| Simulasi CI, SHA c515997                                                              | semua langkah keluar 0, tetapi 1 dari 71 e2e baru lulus pada percobaan kedua (urutan FAQ) |
| Simulasi CI, SHA 520140c                                                              | keluar 0: 621 tes, 71 e2e tanpa pengulangan, cakupan baris 89,87%                         |

Simulasi SHA 520140c dijalankan tiga kali. Dua yang pertama berhenti pada langkah e2e karena porta 3100, lalu 3101, masih dipakai server uji lokal; tidak ada tes yang sempat berjalan pada langkah itu.

### Penyebab kegagalan urutan FAQ

- **Tes terlalu cepat.** dnd-kit 6.3.1 memasang pendengar tombol panah lewat `setTimeout` sesudah pengumuman item diangkat. Panah yang ditekan pada selang itu diabaikan. Pengukuran: 8 dari 40 penekanan hilang, dan kedelapannya mendahului pemasangan pendengar. Dengan jeda 100 ms: 0 dari 40. Setelah tes menunggu satu timer: 0 dari 120. Dampak pada orang [Inferensi]: tidak ada, karena selang pada contoh yang tercatat paling lama 17 milidetik.
- **Cacat nyata.** Pengulangan tes secara paralel memperlihatkan penyimpanan urutan tidak memeriksa versi. Dua tab dapat saling menimpa tanpa pemberitahuan, bertentangan dengan ADR-021. Kini daftar usang ditolak, dan halamannya menawarkan Muat urutan terbaru.

Tes integrasi baru untuk daftar usang dan penyimpanan bersamaan: kode lama keluar 1 dengan 2 gagal; kode baru keluar 0 dengan 25 lulus. Tes e2e memeriksa alurnya pada dua tab.

## 10. HW POS berbayar

SHA f250a89, 2026-12-23. Data awal kini memuat satu produk draf, `hwpos`, tanpa harga (D3-36).

| Pemeriksaan                                                                    | Hasil                                                                  |
| ------------------------------------------------------------------------------ | ---------------------------------------------------------------------- |
| Tes data awal sebelum produk ditambahkan                                       | keluar 1: 3 gagal, 4 lulus                                             |
| Tes terbit setelah harga diisi, sebelum SEO ditambahkan                        | keluar 1: gerbang terbit menolak karena judul dan deskripsi SEO kosong |
| Tes yang sama pada kode akhir                                                  | keluar 0: 8 lulus                                                      |
| Panel di peramban, basis data uji lokal: buka produk, isi harga uji, Terbitkan | terbit, tanpa galat konsol                                             |
| Simulasi CI pada klon bersih                                                   | keluar 0: 624 tes, 71 e2e tanpa pengulangan, cakupan baris 89,93%      |

## 11. Audit kelengkapan terhadap brief

SHA 11c4239, 2026-12-23. Setiap butir P1 sampai P16 serta bagian 7, 8, dan 9 brief dicocokkan ulang dengan kode. Delapan celah ditemukan dan ditutup:

| Celah                                                                                      | Butir brief   | Bukti sebelum perbaikan                                                                                                       | Bukti sesudah perbaikan                                                                                                            |
| ------------------------------------------------------------------------------------------ | ------------- | ----------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Alur `CI` di GitHub gagal pada langkah e2e                                                 | bagian 8      | run 51097083770 sampai 51215431922: 1 gagal, 69 lulus, 1 tidak dijalankan; pelanggaran `connect-src blob` pada `/admin/media` | tes yang sama: tanpa jejak lulus, dengan cuplikan DOM gagal, dengan jejak tanpa cuplikan lulus; hasil GitHub pada tabel berikutnya |
| Tidak ada penegak bahwa Server Action selalu lewat `defineAction`                          | P2            | pencarian di tes, eslint, dan dependency-cruiser kosong                                                                       | `tests/unit/arsitektur-aksi.test.ts`: 9 lulus, termasuk 7 contoh pelanggaran yang ditolak                                          |
| Registrasi media belum diuji dengan adaptor Cloudinary dan Admin API tiruan                | P15           | kasus folder salah, format terlarang, dan ukuran berlebih tidak ada di tes integrasi                                          | `tests/integration/media-cloudinary.test.ts`: 9 lulus. Kodenya sudah benar; yang kurang adalah buktinya                            |
| Kutipan yang sudah disetujui dapat diubah tanpa catatan                                    | P8            | tes baru gagal: penyimpanan diterima                                                                                          | tes yang sama lulus (D3-37)                                                                                                        |
| Simpan otomatis tidak mencoba lagi setelah jaringan gagal                                  | P14           | 3 dari 4 tes baru gagal                                                                                                       | 4 lulus; e2e luring lalu daring lulus (D3-39)                                                                                      |
| Editor tanpa tombol Batal                                                                  | P2            | tidak ada di panel penerbitan                                                                                                 | e2e `penyuntingan.spec.ts` lulus                                                                                                   |
| Tiga halaman urutan tidak ikut diperiksa axe; halaman masuk hanya pada satu tema dan lebar | P15, bagian 8 | pembanding rute dengan berkas halaman menyebut ketiganya                                                                      | semua halaman lulus pada dua tema dan dua lebar; halaman baru yang lupa didaftarkan menggagalkan tes                               |
| Suntingan terbaru di dasbor bukan dari audit                                               | P14           | tes baru gagal: pengurutan ulang mengubah daftar                                                                              | tes yang sama lulus (D3-40)                                                                                                        |

Hasil axe per halaman kini dilampirkan pada laporan Playwright, sehingga ikut dalam artefak `laporan-tes` (bagian 9 brief).

| Pemeriksaan pada kode akhir     | Hasil                                                             |
| ------------------------------- | ----------------------------------------------------------------- |
| Simulasi CI pada klon bersih    | keluar 0: 648 tes, 74 e2e tanpa pengulangan, cakupan baris 90,30% |
| GitHub Actions, alur `CI`       | run 51219462180, sukses: 648 tes dan 74 e2e pada PostgreSQL 17    |
| GitHub Actions, alur `Keamanan` | run 51219462261, sukses                                           |
| Riwayat git dengan gitleaks     | tanpa temuan                                                      |

Pelajaran proses: simulasi lokal memakai `--trace off`, sehingga berbeda dari alur CI pada satu hal yang ternyata menentukan. Sejak bagian ini, hasil GitHub Actions dicatat sebagai bukti utama dan simulasi hanya sebagai pelengkap.

## 12. Advisory dependensi pengembangan

2026-12-23, pohon kerja di atas SHA 545caf7, Node 24.24.0, pnpm 12.15.0, PostgreSQL 16 lokal, Chromium 159.0.8154.112 (D3-41).

| Pemeriksaan                                                                    | Hasil                                                              |
| ------------------------------------------------------------------------------ | ------------------------------------------------------------------ |
| `pnpm audit` sebelum perbaikan                                                 | 24 advisory: 2 critical, 6 high, 12 moderate, 4 low                |
| `pnpm audit` dan `pnpm audit --prod` sesudah perbaikan                         | keluar 0: tanpa kerentanan yang diketahui                          |
| Umur 38 versi baru menurut `npm view time`                                     | semuanya 7 hari atau lebih; termuda vite 8.4.4 (7,7 hari)          |
| Transform `@esbuild-kit/core-utils` dengan esbuild 0.25.12                     | keluar 0: `transform` dan `transformSync` berhasil                 |
| `minimatch` 11.0.13 dari direktori `typescript-estree`, opsi `dot`             | keluar 0: 5 kasus, 0 gagal                                         |
| format, tipografi, typecheck, lint, knip, depcruise, db:check, lisensi, deploy | keluar 0                                                           |
| `pnpm db:generate`                                                             | keluar 0: tanpa perubahan skema                                    |
| `pnpm test:coverage` dan `pnpm test:security`                                  | keluar 0: 648 tes, cakupan baris 90,30%                            |
| `pnpm build:e2e`, `pnpm check:bundle` (dua keluaran), `pnpm sbom:generate`     | keluar 0                                                           |
| `pnpm test:e2e --trace off`                                                    | keluar 0: 74 lulus                                                 |
| `pnpm exec shadcn --version`                                                   | 4.24.1                                                             |
| `pnpm exec shadcn info`                                                        | gagal: `ui.shadcn.com` diblokir jaringan sandbox [Belum diketahui] |

`vite` naik ke 8.4.4 (membawa `rolldown` 1.5.0) karena penyegaran mengambil versi matang tertinggi dalam rentang induk. `napi-windows-process-start-time` 0.1.0 masuk sebagai dependensi opsional `vite` khusus `win32`; tidak diuji pada Windows.

## 13. Audit kode kedua

2026-12-23, di atas SHA 90acb58, PostgreSQL 16 lokal. Cakupan: otorisasi, autentikasi, token, media, job, leads, redirect, publikasi terjadwal, dan editor. Tidak diaudit ulang: kelengkapan terhadap teks brief (tidak ada di repositori) dan perilaku Cloudinary nyata. Tiap cacat dibuktikan dengan tes yang gagal sebelum diperbaiki.

| Cacat                                                                                         | Tingkat | Bukti sebelum perbaikan                              |
| --------------------------------------------------------------------------------------------- | ------- | ---------------------------------------------------- |
| Ekspor leads: kursor berpresisi milidetik terhadap kolom mikrodetik                           | tinggi  | 401 lead menjadi 403 baris; cap sama: tidak berhenti |
| Editor: klik Simpan atau Terbitkan dibuang diam-diam saat simpan otomatis berjalan            | sedang  | tombol tidak masuk status menunggu; aksi hilang      |
| Job yang dijalankan manual tidak tercatat atas nama pemilik; sebagian tanpa audit sama sekali | rendah  | metode pencatatan tidak ada                          |
| Redirect: rantai dari arah masuk lolos; hasil impor bergantung urutan baris                   | rendah  | dua tes gagal pada kode lama                         |

Tingkat keparahan adalah penilaian kualitatif (dampak terhadap data dan pemilik), bukan skor CVSS.

| Pemeriksaan sesudah perbaikan                                                  | Hasil                                   |
| ------------------------------------------------------------------------------ | --------------------------------------- |
| format, tipografi, typecheck, lint, knip, depcruise, db:check, lisensi, deploy | keluar 0                                |
| `pnpm test:coverage`, `pnpm test:security`, `pnpm db:generate`                 | keluar 0: 655 tes, cakupan baris 90,37% |
| `pnpm build:e2e`, `pnpm check:bundle`, `pnpm sbom:generate`                    | keluar 0                                |
| `pnpm test:e2e --trace off`                                                    | keluar 0: 74 lulus                      |

Audit ini tidak membuktikan ketiadaan cacat lain. Status gerbang bagian 7 tidak berubah: enam gerbang tetap menunggu pemilik dan layanan nyata.
