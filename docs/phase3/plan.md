# Rencana Fase 3: Panel Admin dan Media

- Status: dilaksanakan. Bagian 1 sampai 9 adalah rencana dan temuan saat gerbang masuk diperiksa; keadaan akhir ada pada bagian 10
- Tanggal: 2026-12-22
- Sumber: brief Fase 3 (teks dari pemilik, 2026-12-22); docs/HANDOFF.md; docs/phase0 (04, 05, 09, 10); docs/phase1; docs/phase2; kode pada SHA 7621dfc; registry npm (https://registry.npmjs.org, diakses 2026-12-22); SDK cloudinary 2.11.0 (isi paket npm); dokumentasi Cloudinary dan Vercel lewat kutipan mesin pencari (diakses 2026-12-22); keluaran perintah pada verification-log.md
- Alat: Node 24.24.0, pnpm 12.15.0, PostgreSQL 16, GitHub REST API, Vercel API (hanya baca)

Catatan label: `cloudinary.com` tidak dapat dibuka dari lingkungan kerja ini. Fakta Cloudinary di bawah berasal dari kutipan mesin pencari atas halaman resminya dan ditandai **[Terverifikasi sebagian]** sampai halaman aslinya dibaca atau uji kontrak langsung dijalankan.

## 1. Ringkasan temuan

1. **Gerbang masuk belum lulus.** CI hijau, tetapi Fase 1 berhenti di M4. Autentikasi, `requireOwner`, CSP berbasis nonce, irisan FAQ di UI admin, dan pemicu penolak pada `audit_logs` tidak ada di kode. Seluruh mutasi Fase 3 bergantung pada semuanya.
2. **Desain pengiriman gambar pada P3 perlu dikoreksi.** `f_auto` diabaikan bila berada di dalam transformasi bernama. Koreksinya sederhana (bagian 4, K3-01).
3. **Status `scheduled` membuka celah persetujuan.** Constraint yang ada hanya menjaga `published`. Testimoni terjadwal tanpa izin diterima database dan akan tampil lewat `visibleNow`. Terbukti di PostgreSQL 16; perbaikannya juga terbukti (K3-02).
4. **Domain andikadev.com sedang dipakai proyek lain** (proyek Vercel `andikadev`, repositori `andikaputradev/andikadev`) dengan peta URL berbeda (`/layanan`, bukan `/jasa`). Repositori ini belum punya proyek Vercel.
5. **`next` 16.4.2 terkena tujuh advisory tingkat sedang**, tertambal mulai 16.4.5. Pembaruan patch didahulukan sebelum permukaan admin dibuka.

## 2. Gerbang masuk: hasil pemeriksaan

| Prasyarat brief                                   | Hasil           | Bukti                                                                                        |
| ------------------------------------------------- | --------------- | -------------------------------------------------------------------------------------------- |
| CI hijau                                          | **lulus**       | run CI 51034268054 pada `main` SHA 7621dfc: `verify`, `secrets`, `typescript7-canary` sukses |
| Gerbang Fase 1 lulus                              | **tidak lulus** | docs/phase1/plan.md: M5 sampai M13 tidak dikerjakan karena teks brief tidak diterima         |
| `docs/phase1/handoff.md`                          | tidak ada       | yang tersedia `docs/HANDOFF.md`, bertanggal 2026-10-28                                       |
| CSP admin berbasis nonce                          | tidak ada       | ADR-012 menunda; pencarian `Content-Security-Policy` dan `nonce` pada kode nihil             |
| `requireOwner()`, login TOTP, sesi                | tidak ada       | tidak ada `better-auth`, `otplib`, `proxy.ts`; `/admin` sengaja 404 (ADR-008)                |
| Data Access Layer dan pola Server Action          | sebagian        | repository, service, container ada; tidak ada satu pun Server Action                         |
| Irisan FAQ sebagai pola acuan                     | sebagian        | sisi server ada dengan tes; UI admin dan e2e tidak ada                                       |
| ADR caching dan invalidasi tag                    | tidak ada       | tidak ada pemakaian tag cache pada kode                                                      |
| Pemicu database penolak ubah atau hapus audit log | tidak ada       | `UPDATE` dan `DELETE` pada `audit_logs` berhasil (verification-log, langkah 14)              |
| `security.yml`                                    | tidak ada       | hanya `ci.yml`                                                                               |
| Deploy preview terlindungi                        | tidak ada       | tidak ada proyek Vercel untuk repositori ini; checkpoint C1 sampai C3 mensyaratkannya        |
| Fase 2                                            | menunggu C1     | N1 sampai N4 selesai; komponen tipografi artikel belum ada, pratinjau memakai gaya netral    |

**Keputusan (D3-01):** P1 tidak dimulai. Pengecualian seperti D2-01 tidak berlaku di sini, karena N1 sampai N4 tidak bergantung pada autentikasi sedangkan P1 sampai P14 bergantung penuh.

### Yang harus ada sebelum P1 (penutupan Fase 1)

Daftar ini disusun dari kriteria keberhasilan Fase 1 dan rujukan brief Fase 3, **bukan** dari teks M5 sampai M13 yang tidak pernah diterima. [Inferensi]

| Kode | Isi                                                                                                                                  | Bukti lulus                                                                     |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------- |
| F1-0 | `next` dan `eslint-config-next` ke 16.4.6 (rilis 2026-11-09), advisory `semver` ditinjau                                             | `pnpm audit --prod` tanpa advisory `next`; seluruh gerbang hijau                |
| F1-1 | Better Auth, pendaftaran publik nonaktif, TOTP wajib, kode pemulihan, batas laju login, `requireOwner()`, `proxy.ts`, migrasi aditif | e2e login TOTP; akses tanpa sesi dan tanpa TOTP ditolak; tes sesi kedaluwarsa   |
| F1-2 | Pemicu penolak `UPDATE` dan `DELETE` pada `audit_logs`; penulisan audit dalam transaksi                                              | tes integrasi: ubah dan hapus ditolak                                           |
| F1-3 | CSP nonce untuk `/admin`, kebijakan terpisah untuk rute publik statis, ADR pengganti ADR-012                                         | `curl -I`; nol peristiwa `securitypolicyviolation`; halaman publik tetap statis |
| F1-4 | Irisan FAQ lengkap: Server Action, formulir, daftar, audit, invalidasi tag, e2e                                                      | tes unit, integrasi, e2e, axe                                                   |
| F1-5 | `security.yml`, `docs/phase1/handoff.md`                                                                                             | CI hijau                                                                        |
| F1-6 | Tindakan pemilik: Vercel Pro, Neon staging dan produksi, variabel, branch protection                                                 | preview terlindungi menyala; `/api/health/ready` 200                            |

Pembuatan akun pemilik pertama dan penyimpanan kode pemulihan TOTP memerlukan keputusan pemilik; kode pemulihan tidak boleh melewati percakapan.

## 3. Nama pada brief dan nama pada kode

Brief Fase 3 menyebut tabel yang tidak ada di repositori. Penggantian nama tabel bersifat destruktif bagi migrasi expand/contract, jadi nama yang ada dipertahankan (D3-02).

| Brief                            | Kode saat ini                          | Penanganan                                                                                   |
| -------------------------------- | -------------------------------------- | -------------------------------------------------------------------------------------------- |
| `projects`                       | `portfolio_projects`                   | pakai nama kode                                                                              |
| `posts`                          | `articles`                             | pakai nama kode                                                                              |
| `products`, `media`, `redirects` | tidak ada                              | tabel baru, bukan perubahan; brief menulis `media` sebagai "perubahan dari Fase 1"           |
| kategori dan tag artikel         | hanya `articles.cluster` (enum)        | tabel baru                                                                                   |
| `leads.retention_until`          | `leads.retain_until`                   | pakai nama kode                                                                              |
| `consent_at`                     | `testimonials.consent_recorded_at`     | pakai nama kode                                                                              |
| `client_display_consent`         | `publication_permission` dan catatan   | kolom baru; izin menampilkan nama klien berbeda dari izin menerbitkan proyek                 |
| status draf, terjadwal, terbit   | enum `draft`, `published`, `archived`  | tambah `scheduled`; `archived` dipertahankan sebagai hasil aksi Tarik                        |
| status lead lima nilai           | enam nilai, ada `quoted`               | pertahankan `quoted` dengan label Ditawari; menghapus nilai enum bersifat destruktif         |
| butir fitur dengan penanda       | `service_packages.includes` (maks 6)   | kolom `features` jsonb baru, isi ulang dari `includes`, lalu contract                        |
| isi artikel JSON Tiptap          | `articles.body_markdown` not null      | kolom JSON baru; tabel kosong, sehingga contract murah; ADR menutup pilihan terbuka ADR-013  |
| tambah layanan                   | satu layanan aktif per kategori (unik) | pemilik hanya dapat mempunyai empat layanan; pelonggaran adalah keputusan pemilik (bagian 7) |

## 4. Kontradiksi teknis dan penyelesaian

| No    | Temuan                                                                                                                                                                                                                                                                                                  | Penyelesaian yang diusulkan                                                                                                                                                                                                                                                                       |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| K3-01 | P3 mewajibkan `f_auto` di dalam tiap transformasi bernama. Cloudinary mengabaikan `f_auto` di sana karena pemilihan format terjadi di CDN dari URL. [Terverifikasi sebagian: https://cloudinary.com/documentation/named_transformations, https://cloudinary.com/documentation/transformation_reference] | Transformasi bernama memuat rasio, lebar, `c_fill`, `g_auto`; URL berbentuk `t_<nama>/f_auto/v<versi>/<public_id>`. Rangkaian `t_<nama>/f_auto` itulah yang diizinkan untuk strict, dan pencocokannya persis. Letak `q_auto` diputuskan lewat uji kontrak karena sumber Cloudinary saling berbeda |
| K3-02 | Constraint `status <> 'published' or (...)` pada `testimonials` dan `portfolio_projects` meloloskan `scheduled` tanpa izin. [Terverifikasi: verification-log langkah 11]                                                                                                                                | Ubah menjadi allow-list: `status in ('draft','archived') or (...)`. Terbukti menolak dan aman dijalankan satu transaksi dengan `ADD VALUE`                                                                                                                                                        |
| K3-03 | Migrator Drizzle membungkus semua migrasi tertunda dalam satu transaksi; nilai enum baru tidak boleh dipakai sebelum dikomit. [Terverifikasi: langkah 12]                                                                                                                                               | DDL tidak menyebut literal `scheduled`; indeks parsial untuk cron memakai predikat atas nilai lama atau tanpa predikat                                                                                                                                                                            |
| K3-04 | Batas 6000 piksel per sisi berarti sampai 36 megapiksel, melampaui batas 25 megapiksel paket Free. [Terverifikasi sebagian: https://cloudinary.com/pricing/compare-plans]                                                                                                                               | Tambah batas total 25 juta piksel di klien dan di registrasi                                                                                                                                                                                                                                      |
| K3-05 | Paket Free hanya memberi satu product environment. [Terverifikasi sebagian: https://cloudinary.com/documentation/solution_overview] Kunci API per lingkungan dapat dirotasi terpisah, tetapi tetap menjangkau semua awalan                                                                              | `assertPublicIdInEnv` tetap wajib, dicatat sebagai kontrol aplikasi, bukan isolasi vendor. Risiko residual R3-02                                                                                                                                                                                  |
| K3-06 | Daftar parameter bertanda tangan pada P3 tidak memuat `overwrite`, padahal nilainya harus false                                                                                                                                                                                                         | `overwrite=false` ikut dikirim dan ditandatangani                                                                                                                                                                                                                                                 |
| K3-07 | `create_transformation` pada SDK 2.11.0 tidak meneruskan `allowed_for_strict`; hanya `update_transformation` yang memakainya. [Terverifikasi: lib/api.js paket cloudinary 2.11.0]                                                                                                                       | Skrip sinkronisasi memakai dua panggilan. Apakah rangkaian `t_<nama>/f_auto` yang belum pernah dibuat dapat langsung diizinkan: [Belum diketahui], diuji di uji kontrak                                                                                                                           |
| K3-08 | `X-Frame-Options: DENY` berlaku global, sedangkan P13 meminta bingkai pratinjau seluler, tablet, dan desktop                                                                                                                                                                                            | Rute pratinjau admin memakai `SAMEORIGIN` dan `frame-ancestors 'self'`; rute lain tetap `DENY`. Butuh ADR                                                                                                                                                                                         |
| K3-09 | `@tiptap/extension-placeholder` dan `@tiptap/extension-character-count` 3.32.0 mensyaratkan peer `@tiptap/extensions` 3.32.0 yang tidak tercantum. StarterKit 3 juga sudah membawa Link. [Terverifikasi: registry npm]                                                                                  | Tambah `@tiptap/extensions` 3.32.0; Link dikonfigurasi lewat StarterKit atau dimatikan di sana agar tidak terdaftar dua kali                                                                                                                                                                      |
| K3-10 | Vercel menandai Cron Jobs sebagai fitur lama dan mengarahkan ke Schedules (beta publik). [Terverifikasi: https://vercel.com/docs/project-configuration/vercel-json]                                                                                                                                     | Tetap `crons` sesuai brief: sudah stabil, paling cepat tiap menit pada Pro, 100 per proyek. Penanganan rute tidak berubah bila kelak pindah                                                                                                                                                       |
| K3-11 | `file-type` diminta, tetapi berkas diunggah langsung ke Cloudinary dan formatnya dibaca lewat Admin API                                                                                                                                                                                                 | Dipasang hanya bila adaptor `fake` atau pengambilan blur memakainya; bila tidak, knip akan menggagalkan CI                                                                                                                                                                                        |
| K3-12 | Daftar P3 menghasilkan 27 transformasi. Dengan asumsi tiga format per varian, satu gambar dapat menghasilkan sampai 77 turunan (25 kali 3 ditambah 2)                                                                                                                                                   | OG cukup satu lebar (1200) dan rasio dibatasi per bidang. Sampul artikel menjadi 5 lebar 16:9 dan 1 OG: 20 turunan (6 kali 3 ditambah 2)                                                                                                                                                          |

Proyeksi kuota untuk C1 [Inferensi dari K3-12, belum memasukkan bandwidth dan penyimpanan]: bila seluruh 25 kredit dipakai untuk transformasi (25.000 per 30 hari), kapasitasnya sekitar 324 gambar baru dengan rancangan awal dan 1.250 gambar dengan rancangan yang dibatasi. Bandwidth kemungkinan menjadi pembatas lebih dulu.

## 5. Urutan modul setelah gerbang lulus

| Tahap | Modul                                       | Bergantung pada           | Risiko utama                                                       |
| ----- | ------------------------------------------- | ------------------------- | ------------------------------------------------------------------ |
| 1     | P1 env, migrasi, port, `routes.ts`          | F1-1, F1-2, F1-3          | K3-02, K3-03; path produk belum ada di peta URL                    |
| 2     | P2 `defineAction`, daftar, formulir, revisi | F1-1, F1-4                | jalur mutasi ganda bila FAQ tidak dipindahkan ke `defineAction`    |
| 3     | P3 lalu P4, media dan pustaka               | P1, P2, akun Cloudinary   | K3-01, K3-05, K3-07                                                |
| C1    | Uji kontrak langsung oleh pemilik           | owner-actions 5 sampai 11 | gerbang tidak dapat dibuktikan dari sandbox agen                   |
| 4     | P9 dan P10 sebelum P5 sampai P8             | P3                        | P5 sampai P8 memakai editor dan panel SEO, jadi editor lebih dulu  |
| 5     | P5, P6, P7, P8, P11                         | P9, P10                   | perubahan slug, tautan internal, dan redirect dalam satu transaksi |
| C2    | Skrip tugas pemilik                         | preview                   | hambatan kegunaan baru terlihat di sini                            |
| 6     | P12, P13, P14, P15, P16                     | semua                     | keandalan cron, PII pada ekspor                                    |
| C3    | Penutup                                     | semua gerbang             |                                                                    |

Penyimpangan urutan dari brief: P9 dan P10 dikerjakan sebelum P5 sampai P8 di dalam rentang C1 ke C2, karena formulir layanan, produk, dan artikel memakai editor serta panel SEO. Checkpoint tidak berubah.

## 6. Risiko

| No    | Risiko                                                                                                                                                                | Kemungkinan | Dampak | Mitigasi                                                                                                      |
| ----- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- | ------ | ------------------------------------------------------------------------------------------------------------- |
| R3-01 | Penutupan Fase 1 disusun tanpa brief aslinya lalu berbeda dari maksud pemilik                                                                                         | sedang      | tinggi | pemilik memilih jalur pada bagian 7 sebelum kode auth ditulis                                                 |
| R3-02 | Kunci Cloudinary preview yang bocor dapat menghapus aset produksi (satu product environment)                                                                          | rendah      | tinggi | guard awalan, rahasia terpisah, salinan asli disimpan pemilik; alternatif: product environment kedua berbayar |
| R3-03 | Kuota Free terlampaui; batasnya lunak, tetapi akun dapat dinonaktifkan bila berulang [Terverifikasi sebagian: https://cloudinary.com/documentation/billing_and_plans] | sedang      | tinggi | K3-12, meteran, peringatan 70 dan 90 persen                                                                   |
| R3-04 | Repositori bersifat publik, sedangkan docs memuat model ancaman dan register risiko                                                                                   | pasti       | sedang | owner-actions 2                                                                                               |
| R3-05 | Pemindahan domain mematikan URL situs lama yang sudah terindeks                                                                                                       | tinggi      | tinggi | peta redirect situs lama diimpor lewat P11 sebelum pemindahan                                                 |
| R3-06 | Kerentanan `next` 16.4.2 terbawa saat admin dibuka                                                                                                                    | sedang      | sedang | F1-0 lebih dulu                                                                                               |

## 7. Keputusan yang menunggu pemilik

1. **Jalur penutupan Fase 1:** (a) agen menyusunnya dari tabel F1-0 sampai F1-5; (b) pemilik mengirim brief M5 sampai M13; (c) pekerjaan itu sudah ada di tempat lain dan perlu didorong ke repositori ini. Rekomendasi: (c) bila memang ada, selain itu (a).
2. **Situs mana yang menjadi andikadev.com:** repositori ini menggantikan `andikaputradev/andikadev`, atau keduanya hidup terpisah. Menentukan peta redirect dan Fase 4.
3. **Path publik produk digital:** tidak ada di 04-ia-url.md. Agen tidak mengarang path.
4. **Jumlah layanan:** tetap empat (satu per kategori) atau dilonggarkan.

## 8. Asumsi

- [Asumsi] Ambang pada brief (5 menit per tugas, 60 unggahan per jam, 100 per hari, 200 kata per menit, cakupan 80 dan 90 persen) dipakai apa adanya.
- [Asumsi] Tiga format per varian gambar pada proyeksi kuota; cara Cloudinary menghitung AVIF belum diverifikasi.
- [Asumsi] Persetujuan C1 Fase 2 tidak memblokir Fase 3 karena admin memakai gaya netral.

## 9. Batasan

- Uji kontrak Cloudinary, preview Vercel, Neon, dan skrip tugas pemilik tidak dapat dijalankan dari sandbox ini; semuanya [Belum diketahui] sampai pemilik menjalankannya.
- Bagian 1 sampai 9 ditulis sebelum kode Fase 3 ada.

## 10. Keadaan akhir pelaksanaan

Pemilik menjawab bagian 7 pada 2026-12-22: repositori ini menggantikan situs lama, sisa Fase 1 disusun agen, dan Fase 3 dikerjakan sampai selesai.

| Modul       | Isi                                                  | Kode    | Yang masih menunggu                                              |
| ----------- | ---------------------------------------------------- | ------- | ---------------------------------------------------------------- |
| F1-0 s.d. 5 | sisa Fase 1                                          | selesai | F1-6: akun Vercel dan Neon                                       |
| P1          | env, migrasi, port, rute                             | selesai | migrasi di Neon                                                  |
| P2          | `defineAction`, daftar, formulir, revisi, konflik    | selesai |                                                                  |
| P3, P4      | media dan pustaka                                    | selesai | uji kontrak nyata, sinkronisasi transformasi, pengaturan Console |
| P5 s.d. P8  | layanan, produk, portofolio, artikel, testimoni, FAQ | selesai | isi nyata dari pemilik                                           |
| P9, P10     | editor teks kaya, panel SEO                          | selesai | peninjauan dengan pembaca layar                                  |
| P11         | redirect dan impor CSV                               | selesai | penerapan pada lalu lintas publik (Fase 4)                       |
| P12         | leads                                                | selesai | formulir masuk (Fase 4)                                          |
| P13         | pengaturan, audit, pratinjau, dasbor                 | selesai | rute `/api/pratinjau` (Fase 4)                                   |
| P14         | job terjadwal                                        | selesai | cron di Vercel                                                   |
| P15         | tes dan CI                                           | selesai |                                                                  |
| P16         | panduan, runbook, keamanan, privasi, ADR             | selesai |                                                                  |
| C1 s.d. C3  | persetujuan pemilik                                  |         | paket tinjauan pada `docs/phase3/tinjauan`                       |

### Risiko pada bagian 6 setelah pelaksanaan

| No    | Keadaan                                                                        |
| ----- | ------------------------------------------------------------------------------ |
| R3-01 | tetap terbuka sampai pemilik meninjau `docs/phase1/handoff.md`                 |
| R3-02 | terbuka; mitigasi kode ada, isolasi vendor tidak                               |
| R3-03 | terbuka; meteran, batas unggah, dan sakelar darurat ada                        |
| R3-04 | terbuka; repositori perlu dijadikan privat oleh pemilik                        |
| R3-05 | terbuka; peta redirect dan runbook peralihan siap, tiga URL menunggu keputusan |
| R3-06 | tertutup oleh `next` 16.4.6                                                    |
