# Log Verifikasi Fase 4

- Status: gerbang C1 yang dapat dijalankan di lingkungan agen sudah dijalankan; satu gerbang lulus sebagian (LCP templat artikel); gerbang yang memerlukan akun pemilik [Belum diketahui]
- Tanggal: 2026-12-23
- Sumber: keluaran perintah di lingkungan agen
- Alat: Node 24.24.0, pnpm 12.15.0, PostgreSQL 16.16 lokal, Playwright 1.64.1 dengan Chromium bawaan lingkungan, Lighthouse 13.6.0 (di luar repositori)

Basis data uji bersifat lokal dan sementara. Artikel contoh hanya ada pada basis data uji. Turnstile, Resend, IndexNow, dan Cloudinary belum pernah dipanggil sungguhan.

## 1. Baseline (SHA 8b82dbf, sebelum kode Fase 4)

| No  | Perintah                                                                                                                   | Kode keluar | Ringkasan                                      |
| --- | -------------------------------------------------------------------------------------------------------------------------- | ----------- | ---------------------------------------------- |
| 1   | `pnpm install --frozen-lockfile`, `format:check`, `check:typography`, `typecheck`, `lint`, `knip`, `depcruise`, `db:check` | 0 semua     | tanpa temuan                                   |
| 2   | `pnpm test:coverage`                                                                                                       | 0           | 60 berkas, 655 tes; cakupan baris 90,37 persen |

## 2. Gerbang C1 (kode pada SHA 3a41b17)

| No  | Perintah                                                               | Kode keluar | Ringkasan                                                                                                       |
| --- | ---------------------------------------------------------------------- | ----------- | --------------------------------------------------------------------------------------------------------------- |
| 3   | `pnpm install --frozen-lockfile`                                       | 0           | lockfile sesuai                                                                                                 |
| 4   | `pnpm typecheck`; `pnpm lint`; `pnpm knip`                             | 0; 0; 0     | tanpa temuan                                                                                                    |
| 5   | `pnpm depcruise`                                                       | 0           | 583 modul, 2354 dependensi, tanpa pelanggaran                                                                   |
| 6   | `pnpm check:typography`; `pnpm db:check`                               | 0; 0        | 801 berkas; 6 berkas migrasi                                                                                    |
| 7   | `pnpm test:coverage` (unit, komponen, integrasi)                       | 0           | 69 berkas, 768 tes; baris 87,64, pernyataan 86,55, cabang 76,65, fungsi 84,44 persen; di atas ambang repositori |
| 8   | `pnpm build:e2e`                                                       | 0           | migrasi dari basis data kosong, seed, lalu tiga varian: preview, coming-soon, live terindeks                    |
| 9   | `pnpm check:bundle` pada tiga varian                                   | 0; 0; 0     | tanpa rahasia; rute publik 162,5 sampai 168,8 KB dari batas 170 KB                                              |
| 10  | `pnpm test:e2e`                                                        | 0           | 100 tes: axe, CSP, lebar layar, draf, invalidasi cache, 404, pengalihan, audit SEO, panel admin                 |
| 11  | `pnpm seo:audit --mode enabled`                                        | 0           | 9 halaman, 9 URL sitemap, 0 masalah                                                                             |
| 12  | `pnpm seo:audit --mode disabled`                                       | 0           | 7 halaman, 7 URL sitemap, 0 masalah; semua `noindex`                                                            |
| 13  | `pnpm check:licenses`; `check:deploy`; `audit --prod`; `sbom:generate` | 0 semua     | tidak ada kerentanan yang diketahui                                                                             |

`sbom:generate` dijalankan pada SHA e22543f; dependensi tidak berubah sesudahnya. `format:check` semula memberi kode 1 karena dua dokumen yang baru disunting, lalu dirapikan sebelum dikomit.

## 3. Lighthouse 13.6.0 seluler (Slow 4G, CPU 4x, median tiga lari)

Varian terindeks lokal pada `http://127.0.0.1:3103`, simulasi bawaan Lighthouse.

| Templat                   | Performa | Aksesibilitas | Praktik terbaik | SEO  | LCP        | CLS | TBT   |
| ------------------------- | -------- | ------------- | --------------- | ---- | ---------- | --- | ----- |
| `/`                       | 1,00     | 1,00          | 1,00            | 1,00 | 0,91 s     | 0   | 45 ms |
| `/jasa`                   | 0,99     | 1,00          | 1,00            | 1,00 | 0,76 s     | 0   | 94 ms |
| `/jasa/pembuatan-website` | 1,00     | 1,00          | 1,00            | 1,00 | 0,91 s     | 0   | 46 ms |
| `/harga`                  | 1,00     | 1,00          | 1,00            | 1,00 | 0,91 s     | 0   | 44 ms |
| `/blog`                   | 1,00     | 1,00          | 1,00            | 1,00 | 0,76 s     | 0   | 44 ms |
| `/blog/[slug]`            | 0,94     | 1,00          | 1,00            | 1,00 | **3,11 s** | 0   | 47 ms |

- **LCP artikel tidak memenuhi 2,5 detik pada mode simulasi** (2,63 sampai 3,13 detik). Dengan pembatasan jaringan yang benar-benar diterapkan (`throttlingMethod: devtools`), tiga lari memberi 1,68 sampai 1,72 detik dan performa 0,98. [Terverifikasi]
- [Inferensi] Simulasi memasukkan semua skrip yang selesai sebelum gambar tampil, dan server lokal menyajikan semuanya seketika. Penyimpanan media palsu juga selalu mengirim PNG 73 KB berukuran penuh, bukan varian lebar 828 piksel yang dikompresi. Keduanya perlu diuji ulang pada preview dengan Cloudinary nyata.
- Status gerbang: **lulus sebagian**, dibawa ke H14.
- Dua dari 36 lari tidak menghasilkan LCP (satu pada `/harga`, satu pada artikel di putaran pertama). Median `/harga` memakai dua lari sisanya. Penyebabnya [Belum diketahui].
- Putaran pertama memberi aksesibilitas 0,96 pada artikel karena bilah WhatsApp menutupi tautan daftar isi; diperbaiki pada SHA 6750230.

## 4. Latensi interaksi (pengganti INP di lab)

Chromium, 412x823, CPU diperlambat 4x, Event Timing, lima lari per halaman. Kesalahan pengukuran 8 ms karena pembulatan API.

| Halaman                   | Interaksi                             | Terburuk |
| ------------------------- | ------------------------------------- | -------- |
| `/`                       | perakit, tanya jawab, sakelar animasi | 40 ms    |
| `/harga`                  | penentu paket                         | 40 ms    |
| `/jasa/pembuatan-website` | tanya jawab                           | 32 ms    |

INP sebenarnya adalah data lapangan dan baru tersedia setelah H10.

## 5. Cacat yang ditemukan pengujian lalu diperbaiki

| Temuan                                                                   | Ditemukan oleh      | Perbaikan                                  |
| ------------------------------------------------------------------------ | ------------------- | ------------------------------------------ |
| Badan halaman 404 kosong atau hanya kerangka pada HTML awal              | audit SEO           | `MissingPage` (ADR-030)                    |
| Header `location` ganda pada pengalihan huruf besar                      | audit SEO           | pengalihan dipindah ke proxy               |
| zod masuk bundel editor halaman dan memicu pelanggaran CSP `eval`        | e2e admin           | label dipindah ke `model.ts` (D4-23)       |
| Data basis data uji lama muncul dari `fetch-cache`                       | audit mode nonaktif | `build:e2e` membersihkannya                |
| Beranda 171,3 KB melewati 170 KB                                         | gerbang bundel      | perender gambar dipisah (D4-22)            |
| "Mulai Rp 75.000" tanpa satuan pada bantuan koding, padahal per 30 menit | tinjauan gambar     | satuan ditambahkan, tes ditulis lebih dulu |

## 6. Belum terbukti

| Gerbang                                                         | Keadaan           | Yang dibutuhkan                            |
| --------------------------------------------------------------- | ----------------- | ------------------------------------------ |
| URL preview terlindungi                                         | [Belum diketahui] | OA4-04                                     |
| Header, cache CDN, dan HSTS pada Vercel                         | [Belum diketahui] | OA4-04                                     |
| Uji Rich Results Google                                         | [Belum diketahui] | URL publik                                 |
| LCP dengan gambar Cloudinary nyata                              | [Belum diketahui] | OA4-04 dan akun Cloudinary                 |
| Pembaca layar, zoom 200 persen, dan forced-colors secara manual | [Belum diketahui] | tinjauan manusia                           |
| Firefox dan Safari                                              | [Belum diketahui] | peramban tidak tersedia di lingkungan agen |
| Leads, Turnstile, Resend, IndexNow, pengukuran                  | belum dibangun    | H9 sampai H11, setelah C1                  |
| CI GitHub pada cabang ini                                       | lihat PR          | berjalan saat PR dibuka                    |
