# Log Verifikasi Fase 4

- Status: gerbang C1 dan C2 yang dapat dijalankan di lingkungan agen sudah dijalankan; satu gerbang lulus sebagian (LCP dua templat bergambar); gerbang yang memerlukan akun pemilik [Belum diketahui]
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
- **Koreksi 2026-12-23:** angka 1,68 sampai 1,72 detik di atas mencatat gambar buram pengganti, bukan gambar aslinya. Lihat bagian 7.3.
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
| Turnstile, Resend, Telegram, dan IndexNow nyata                 | [Belum diketahui] | OA4-05 sampai OA4-09, OA4-19               |
| INP lapangan dan vitals nyata                                   | [Belum diketahui] | trafik nyata setelah peluncuran            |
| Penelusuran di ponsel nyata                                     | [Belum diketahui] | OA4-04, lalu pemilik                       |

## 7. Gerbang C2 (2026-12-23)

Kode pada SHA f8fd6db, kecuali disebut lain. Varian `produksi` (coming-soon) terakhir dibangun lokal pada SHA df68c47; pada SHA akhir varian itu diperiksa CI.

### 7.1 Perintah

| No  | Perintah                                                                                                           | Kode keluar | Ringkasan                                                                                          |
| --- | ------------------------------------------------------------------------------------------------------------------ | ----------- | -------------------------------------------------------------------------------------------------- |
| 14  | `pnpm typecheck`; `pnpm lint --max-warnings 0`; `format:check`                                                     | 0 semua     | tanpa temuan                                                                                       |
| 15  | `pnpm test:coverage` (unit, komponen, integrasi)                                                                   | 0           | 91 berkas, 1.001 tes; baris 87,94, pernyataan 86,87, cabang 77,48, fungsi 84,35 persen             |
| 16  | `pnpm knip`; `pnpm depcruise`; `pnpm check:typography`                                                             | 0 semua     | 708 modul, 2895 dependensi, tanpa pelanggaran; tipografi diulang setelah dokumen selesai           |
| 17  | (SHA d523739) tes integrasi `leads-intake` dan `measurement` untuk retensi                                         | 1, lalu 0   | dua tes baru gagal sebelum kode ditulis, lalu 32 lulus                                             |
| 18  | (SHA df68c47) `pnpm db:check`                                                                                      | 0           | 8 berkas migrasi; basis data uji dibangun dari kosong                                              |
| 19  | `pnpm build` pada tiga varian; `pnpm check:bundle`                                                                 | 0 semua     | tanpa rahasia; `/kontak` 167,8, `/` 166,1, `/harga` 164,9, templat lain 163,1 KB dari batas 170 KB |
| 20  | Playwright proyek `publik`                                                                                         | 0           | 80 tes: axe dua tema, CSP, formulir, pengukuran, redirect, 410, kartu, IndexNow                    |
| 21  | Playwright proyek `masuk` dan `admin`                                                                              | 0           | 1 dan 49 tes, termasuk ganti slug yang langsung menghasilkan 301 publik                            |
| 22  | `pnpm seo:audit --mode enabled`                                                                                    | 0           | 45 halaman, 38 URL sitemap, 0 masalah; setiap kartu PNG 1200x630 di bawah 600 KB                   |
| 23  | `pnpm seo:audit --mode disabled`                                                                                   | 0           | 15 halaman, 12 URL sitemap, 0 masalah; semua `noindex`                                             |
| 24  | (SHA df68c47) `check:licenses`; `check:deploy`; `audit --prod`; gitleaks                                           | 0 semua     | 254 paket; 7 job; tidak ada kerentanan yang diketahui; tidak ada kebocoran                         |
| 25  | klik setiap tautan internal dari 19 halaman, judul dicocokkan dengan HTML server (skrip sekali pakai, SHA 47b0ae7) | 0           | 393 klik; 392 berpindah ke halaman yang benar, satu membuka tab baru sesuai rancangan              |

Percobaan pertama baris 21 gagal pada login, karena basis data uji masih menyimpan kata sandi yang diganti oleh putaran sebelumnya. Basis data disiapkan ulang, lalu seluruh proyek lulus.

### 7.2 Lighthouse 13.6.0 seluler, median tiga lari

Diukur pada SHA d523739. Setelah dua perbaikan terakhir, `/portofolio`, artikel, dan layanan diukur ulang: LCP 3,00, 2,71, dan 0,91 detik; performa 0,95, 0,96, dan 1,00. Selisih LCP antarputaran sekitar 0,2 sampai 0,4 detik.

| Templat              | Performa | Aksesibilitas | Praktik terbaik | SEO  | LCP        | CLS | TBT   |
| -------------------- | -------- | ------------- | --------------- | ---- | ---------- | --- | ----- |
| `/`                  | 1,00     | 1,00          | 1,00            | 1,00 | 0,91 s     | 0   | 51 ms |
| `/jasa/[slug]`       | 1,00     | 1,00          | 1,00            | 1,00 | 0,91 s     | 0   | 46 ms |
| `/harga`             | 1,00     | 1,00          | 1,00            | 1,00 | 0,91 s     | 0   | 46 ms |
| `/portofolio`        | 0,96     | 1,00          | 1,00            | 1,00 | **2,85 s** | 0   | 50 ms |
| `/portofolio/[slug]` | 1,00     | 1,00          | 1,00            | 1,00 | 0,76 s     | 0   | 53 ms |
| `/blog`              | 1,00     | 1,00          | 1,00            | 1,00 | 0,76 s     | 0   | 46 ms |
| `/blog/[slug]`       | 0,94     | 1,00          | 1,00            | 1,00 | **3,11 s** | 0   | 47 ms |
| `/testimoni`         | 1,00     | 1,00          | 1,00            | 1,00 | 0,76 s     | 0   | 60 ms |
| `/faq`               | 1,00     | 1,00          | 1,00            | 1,00 | 0,76 s     | 0   | 66 ms |
| `/kontak`            | 1,00     | 1,00          | 1,00            | 1,00 | 0,93 s     | 0   | 51 ms |
| `/tentang`           | 1,00     | 1,00          | 1,00            | 1,00 | 0,76 s     | 0   | 51 ms |

### 7.3 LCP pada templat bergambar: lulus sebagian

| Pengukuran dengan pembatasan terapan | Teks H1 tampil | Gambar pengganti | Gambar asli           |
| ------------------------------------ | -------------- | ---------------- | --------------------- |
| Artikel, versi C1 (3a41b17)          | 1,73 s         | 1,76 s           | berkas selesai 2,65 s |
| Artikel, versi C2                    | 1,66 s         | tidak ada        | 2,66 s                |

- Versi C1 dibangun ulang dan diukur berdampingan. Lighthouse terapan memberi 1,79 sampai 1,81 detik pada C1 dan 2,58 sampai 2,63 detik pada C2, tetapi berkas gambarnya selesai pada waktu yang sama. [Terverifikasi]
- Jadi gambar tidak menjadi lebih lambat; laporan C1 yang terlalu baik. `/portofolio` memberi 2,59 detik pada mode terapan.
- Gambar sudah ditemukan pada HTML awal, berprioritas tinggi, dan tidak malas-muat. Sisanya berasal dari pembagian jaringan dengan skrip pada HTTP/1.1 lokal dan PNG uji 74 KB yang tidak dikompresi per lebar. [Inferensi]
- Dibawa ke H14 dan diukur ulang pada preview dengan Cloudinary nyata.

### 7.4 Cacat yang ditemukan lalu diperbaiki

| Temuan                                                                                                                      | Ditemukan oleh                     | Perbaikan                                                                           |
| --------------------------------------------------------------------------------------------------------------------------- | ---------------------------------- | ----------------------------------------------------------------------------------- |
| CI commit d74c160 sampai 148f309 merah: cakupan `src/features` 70,7 persen dari ambang 80                                   | CI                                 | tes komponen formulir, pemuat Turnstile, dan pelacak; ambang tidak diubah           |
| CI yang sama: satu temuan gitleaks pada nilai tiruan e2e                                                                    | CI                                 | pengecualian satu sidik jari (D4-49)                                                |
| Antrean terkirim dan angka pengukuran belum punya retensi                                                                   | pemeriksaan dokumen terhadap brief | SHA d523739                                                                         |
| Saringan portofolio mengubah alamat, tetapi daftarnya tetap; tes e2e lama lolos hanya pada keadaan tembolok tertentu        | peninjauan rekaman                 | SHA 47b0ae7; tes baru menunggu prapemuatan selesai dan memeriksa setiap perpindahan |
| Kunjungan pertama ke alamat lama mendapat 404, bukan 301; tes e2e menunggu sampai 15 detik sehingga jeda ini tidak terlihat | peninjauan rekaman                 | SHA f8fd6db                                                                         |
| Judul kartu empat baris menabrak logo                                                                                       | tinjauan gambar                    | ukuran huruf mengikuti panjang judul                                                |
| Halaman 410 gagal pemeriksaan skema warna                                                                                   | e2e                                | `color-scheme` per tema                                                             |

### 7.5 Yang tidak dibuktikan pengujian di atas

Turnstile diuji dengan kunci uji resmi Cloudflare di CI dan penyedia tiruan di lokal. Resend, Telegram, IndexNow, dan Cloudinary seluruhnya tiruan. Semua proyek, testimoni, dan artikel bernomor pada tangkapan layar adalah data uji.

## 8. Gladi preview (2026-12-25)

Build dan server dijalankan lokal dengan lingkungan bersih (`env -i`): `VERCEL_ENV=preview`, `SITE_STAGE=preview`, basis data kosong, dan hanya variabel pada `menyiapkan-preview.md` bagian 3. Kredensial Cloudinary berisi nilai karangan, jadi gambar tidak diuji.

| Perintah atau pemeriksaan                                                                 | Hasil                                                                                                   |
| ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `pnpm build`, basis data kosong                                                           | kode 0, 38 detik; migrasi lalu seed: 6 layanan, 21 paket, 19 tanya jawab, 3 proyek draf, 4 halaman draf |
| `pnpm build` kedua, basis data sama                                                       | kode 0; seed dilewati                                                                                   |
| `GET /api/health/ready`                                                                   | 200, basis data terhubung                                                                               |
| Header `/`                                                                                | `X-Robots-Tag: noindex, nofollow, noarchive`; CSP terpasang; `robots.txt` menutup semua jalur           |
| `/`, `/jasa` dan tiga layanan, `/harga`, `/faq`, `/kontak`, `/admin/masuk`                | 200                                                                                                     |
| `/portofolio`, `/blog`, `/testimoni`, `/tentang`, `/kebijakan-privasi`, `/syarat-layanan` | 404, sesuai ambang dan D4-35                                                                            |
| `scripts/seo-audit.ts --mode disabled`                                                    | 13 halaman, 9 URL sitemap, 0 masalah                                                                    |
| `pnpm exec vitest run`                                                                    | kode 0; 91 berkas, 1.004 tes lulus, termasuk tiga tes seed preview                                      |
| `typecheck`, `lint --max-warnings 0`, `knip`, `depcruise`, `check:deploy`                 | kode 0                                                                                                  |

Yang belum terbukti: deployment di Vercel, koneksi ke Neon, dan proyek Vercel itu sendiri. Belum ada yang dibuat atau diubah di akun Vercel. [Belum diketahui]
