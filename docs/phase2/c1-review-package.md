# Paket Tinjauan C1: identitas visual

- Status: siap ditinjau pemilik; checkpoint C1 belum disetujui (docs/phase2/decision-log.md bagian 2)
- Tanggal: 2026-11-08
- Sumber: docs/design/00-identitas.md; papan identitas pada `/design`; docs/phase2/verification-log.md; docs/phase2/decision-log.md; docs/phase2/plan.md; docs/phase1/adr/016-anggaran-js-awal-berdasarkan-baseline.md
- Alat: lihat bagian Alat pada verification-log.md (Node 24.22.2, pnpm 12.15.0, Chromium 141.0.7390.37, Lighthouse 13.6.0, axe-core 4.14.0)

Pekerjaan berhenti di checkpoint ini. Tidak ada komponen situs (tombol aksi, formulir, hero, navigasi) yang dibangun sebelum Anda menyetujui C1. Yang ada: token, huruf, bentuk, papan identitas, dan fondasi tema (tombol tema tiga keadaan dan sinkronisasi theme-color) yang diwajibkan N3.

## 1. Ringkasan

**Yang dibangun (N1 sampai N4 dan papan C1)**

- Gerbang tahap situs: `SITE_STAGE` (coming-soon, preview, live) dan rute internal `/design` yang gagal-tertutup: 404 di produksi, noindex, tidak masuk robots atau peta situs (ADR-015).
- Konsep dan identitas: Rakit, dengan sudut tanda tangan dari logo (kaki A 57,4 derajat, palang A 57,1 derajat), bahasa bentuk tertulis, palet dua tema sebagai dua komposisi, tipografi Archivo satu keluarga, prinsip gerak (docs/design/00-identitas.md).
- Token tiga lapis (primitif OKLCH, semantik, komponen) dengan tes kontras dua tema, tes kelengkapan, dan tes nilai mentah.
- Huruf: Archivo turunan 39.788 byte (anggaran 90 KB) lewat next/font/local dengan fallback kustom; pemformat harga rupiah dengan spasi tak terputus dan kata sampai.
- Papan identitas pada `/design`: logo dan sudut, palet dan matriks kontras terhitung, tipografi, bentuk, gerak (demo klik CSS murni, kurva easing, token), ikon, dan harga sebagai garis dimensi.

**Hasil kunci (semua terukur; sumber pada verification-log.md)**

- Gerbang akhir pada HEAD bersih b4effd2 lulus: typecheck, lint, format, tipografi (241 berkas), knip, depcruise (153 modul), 180 tes unit dan komponen, 22 tes integrasi, db:check, build, 25 tes e2e, dan audit dependensi produksi. [Terverifikasi]
- Axe: nol pelanggaran pada dua tema dan lebar 390 serta 1440; 81 node per tema tidak dapat dinilai axe (latar pseudo-elemen) dan diukur terpisah dengan hasil minimum 4,99 (terang) dan 9,31 (gelap) terhadap ambang 4,5. [Terverifikasi]
- Lighthouse seluler pada `/design`: performa 0,95 (0,98 pada lari 2026-11-06), aksesibilitas 1,00, praktik terbaik 1,00, LCP 1,1 detik, CLS 0. [Terverifikasi]
- CLS saat huruf berganti pada emulasi seluler Slow 4G dan CPU 4x: 0,145 dengan konfigurasi awal menjadi 0,0177 setelah perbaikan fallback (D2-15). [Terverifikasi]
- Temuan yang butuh keputusan Anda: JS awal rute `/` sudah 190,7 KB gzip pada baseline Fase 1, melampaui asumsi anggaran 170 KB (ADR-016, D2-16). [Terverifikasi]

**Yang belum terbukti** (tidak dilaporkan lulus)

- Uji lima detik, uji tanpa logo, dan uji tukar nama oleh responden manusia. [Belum diketahui]
- Tinjauan manual pembaca layar, zoom 200 persen, dan forced-colors; kesan pada Android kelas menengah dan iPhone. [Belum diketahui]
- URL preview terlindungi (butuh repositori GitHub dan proyek Vercel; tindakan pemilik 3 dan 4). [Belum diketahui]
- Rekaman video gerak utama: perekaman Playwright tidak menghasilkan berkas di sandbox ini; kuadro animasi pada waktu tetap menggantikannya. [Belum diketahui]
- Pengukuran pada peramban rilis resmi Playwright 1.64.1 dan pada CI GitHub (sandbox memakai Chromium 141). [Belum diketahui]

## 2. Cara meninjau

1. Baca `docs/design/00-identitas.md` (konsep, bahasa bentuk, palet, tipografi, prinsip gerak, wireframe per momen, protokol uji).
2. Jalankan papan secara lokal: `pnpm install --frozen-lockfile`; salin `.env.example` menjadi `.env` dan isi nilai lokal; set `SITE_STAGE=preview`; `pnpm dev`; buka `http://localhost:3000/design`.
3. Coba di papan: tombol tema tiga keadaan (terang, gelap, sistem), demo klik (klik atau tombol spasi), pengaturan kurangi gerak pada sistem operasi, dan gulir pada ponsel.
4. Jawab pertanyaan pada bagian 8 dan isi tabel kesan pada bagian 6.

URL preview terlindungi belum tersedia sampai tindakan pemilik 3 dan 4 selesai (docs/phase2/owner-actions.md).

## 3. Bukti

### 3.1 Tangkapan layar dan gerak

Halaman penuh `/design`, JPEG kualitas 52, diambil dengan Chromium 141 tanpa animasi tambahan.

| Tema   | 360 piksel                            | 768 piksel                            | 1440 piksel                            |
| ------ | ------------------------------------- | ------------------------------------- | -------------------------------------- |
| Terang | `docs/phase2/c1/papan-terang-360.jpg` | `docs/phase2/c1/papan-terang-768.jpg` | `docs/phase2/c1/papan-terang-1440.jpg` |
| Gelap  | `docs/phase2/c1/papan-gelap-360.jpg`  | `docs/phase2/c1/papan-gelap-768.jpg`  | `docs/phase2/c1/papan-gelap-1440.jpg`  |

Gerak penanda "klik": `docs/phase2/c1/klik-filmstrip.png` memuat delapan kuadro: keadaan awal serta 0, 60, 120, 180, 240, 360, dan 600 ms setelah klik (animasi dijeda pada waktu tetap lewat Web Animations API). Modul meluncur sepanjang kemiringan logo, melampaui slot sedikit pada sekitar 120 ms (overshoot), lalu mengunci dan isinya berubah menjadi kuning sinyal pada sekitar 360 ms. [Terverifikasi: langkah c1-filmstrip]

### 3.2 Aksesibilitas

| Pemeriksaan                                                          | Hasil                                                                                                                                          | Sumber                                                                                                |
| -------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| axe 4.14.0 (wcag2a, wcag2aa, wcag21a, wcag21aa, wcag22aa), `/design` | nol pelanggaran pada terang dan gelap, lebar 390 dan 1440                                                                                      | e2e `design-board.spec.ts` (c1f-e2e)                                                                  |
| axe: node berstatus perlu tinjauan                                   | 1 aturan (color-contrast), 81 node per tema, satu alasan: latar pseudo-elemen (pseudoContent)                                                  | c1-axe-probe, c1-axe-probe2                                                                           |
| Pengukuran kontras node tersebut dari gaya terhitung                 | terang: minimum 4,99 (teks modul hantu), median 13,90; gelap: minimum 9,31, median 14,08; di bawah 4,5: 0                                      | c1-contrast-probe; e2e membatasi alasan hanya pseudoContent dan menegaskan semua rasio 4,5 atau lebih |
| Uji kepekaan                                                         | axe menandai teks kontras rendah yang disuntikkan (serius); pengukuran tambahan menandai pelat kontras rendah (rasio 1,17) yang luput dari axe | c1-axe-probe, c1-contrast-probe                                                                       |
| Matriks kontras token                                                | 32 pasangan pada dua tema; pasangan di bawah ambang: 0                                                                                         | `docs/design/01-token.md`; papan `/design` bagian Palet                                               |
| Papan ketik                                                          | demo klik dioperasikan dengan tombol spasi; tombol tema dan tautan skip diuji                                                                  | e2e `design-board.spec.ts`, `theme.spec.ts`                                                           |
| Gerak dikurangi                                                      | durasi transisi modul sampai 1 ms                                                                                                              | e2e                                                                                                   |
| Reflow 320 piksel                                                    | tanpa gulir datar halaman                                                                                                                      | e2e                                                                                                   |

Batasan: axe tidak dapat melihat isian bentuk pada pseudo-elemen; kekurangan itu ditutup oleh pengukuran tambahan dan matriks token (D2-17). Pembaca layar, zoom 200 persen, jarak teks WCAG 1.4.12, forced-colors, dan target sentuh pada perangkat nyata belum ditinjau manual. [Belum diketahui]

### 3.3 Performa

Lighthouse 13.6.0, mode seluler (simulasi Slow 4G: RTT 150 ms, 1.638 Kbps; CPU 4x).

| Halaman                 | Lari       | Performa | Aksesibilitas | Praktik terbaik | LCP   | CLS | TBT    |
| ----------------------- | ---------- | -------- | ------------- | --------------- | ----- | --- | ------ |
| `/design`               | 2026-11-08 | 0,95     | 1,00          | 1,00            | 1,1 s | 0   | 250 ms |
| `/design`               | 2026-11-06 | 0,98     | 1,00          | 1,00            | 1,2 s | 0   | 180 ms |
| `/` (halaman sementara) | 2026-11-08 | 0,98     | 1,00          | 1,00            | 0,8 s | 0   | 150 ms |
| `/` (halaman sementara) | 2026-11-06 | 0,97     | 1,00          | 1,00            | 0,8 s | 0   | 180 ms |

Ambang N11 (performa 0,90 atau lebih, aksesibilitas 1,0, praktik terbaik 0,95 atau lebih) berlaku untuk beranda baru pada C2 dan C3; angka di atas adalah pembanding. Lari berbeda memberi selisih sampai 0,03, sehingga gerbang CI memakai median beberapa lari.

CLS dan huruf (`/design`, 390x844, Slow 4G 1,6 Mbps RTT 150 ms, CPU 4x, 5 lari per konfigurasi, Chromium 141):

| Konfigurasi                                                      | CLS median | LCP median |
| ---------------------------------------------------------------- | ---------- | ---------- |
| Fallback Arial otomatis next/font, instans bawaan font bobot 600 | 0,1450     | 996 ms     |
| Fallback kustom (size-adjust 98,67 persen), instans bawaan 400   | 0,0177     | 1.000 ms   |

Berkas huruf 39.788 byte (44 persen dari anggaran 90 KB), satu permintaan, satu asal, cache permanen; tidak ada permintaan ke host eksternal (e2e). Nilai size-adjust sensitif terhadap korpus teks (korpus tabel harga memberi 95,41 persen), sehingga diukur ulang pada beranda C2. [Terverifikasi untuk papan; Inferensi untuk beranda]

Ukuran bundel (gzip tingkat 9 dari hasil build; brotli di CDN biasanya lebih kecil):

| Rute      | JS awal              | CSS awal | HTML            |
| --------- | -------------------- | -------- | --------------- |
| `/`       | 190,7 KB (11 berkas) | 8,3 KB   | 21,0 KB         |
| `/design` | 191,8 KB (11 berkas) | 9,1 KB   | 170,0 KB mentah |

JS awal sebagian besar adalah kerangka kerja (potongan react-dom 71,6 KB dan runtime Next 44,0 KB serta 38,6 KB; atribusi memakai penanda string [Inferensi]). Asumsi anggaran brief (170 KB) tidak dapat dicapai oleh baseline Fase 1; usulan penggantinya ada pada ADR-016.

### 3.4 Gerbang akhir pada HEAD bersih b4effd2

| Gerbang                                            | Hasil                                         |
| -------------------------------------------------- | --------------------------------------------- |
| `pnpm install --frozen-lockfile`                   | lulus                                         |
| `pnpm typecheck`, `pnpm lint`, `pnpm format:check` | lulus                                         |
| `pnpm check:typography`                            | lulus (241 berkas, tanpa em dash dan en dash) |
| `pnpm knip`, `pnpm depcruise`                      | lulus (153 modul, 291 dependensi)             |
| `pnpm test`                                        | 180 tes lulus (27 berkas)                     |
| `pnpm test:integration` (PostgreSQL 16)            | 22 tes lulus (5 berkas)                       |
| `pnpm db:check`                                    | lulus (1 berkas migrasi)                      |
| `pnpm build`                                       | lulus                                         |
| `pnpm exec playwright test` (3 server)             | 25 tes lulus                                  |
| `pnpm audit --prod --audit-level=high`             | tidak ada kerentanan                          |

Catatan jujur: satu eksekusi tes integrasi pada gerbang N4 gagal karena klaster PostgreSQL mati setelah sandbox dihidupkan ulang, lalu diulang dan lulus; keduanya tercatat pada verification-log.md.

## 4. Keputusan dan alternatif

Alasan dan alternatif lengkap pada docs/phase2/decision-log.md.

| ID    | Keputusan                                                                                                                                               | Status                                                       |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| D2-01 | Mengerjakan N1 sampai C1 walau gerbang masuk Fase 2 (Fase 1 lulus dan CI hijau) belum terpenuhi                                                         | berlaku                                                      |
| D2-02 | Pemilihan beranda berdasarkan SITE_STAGE ditunda ke C2, saat hero ada                                                                                   | berlaku                                                      |
| D2-03 | Mempertahankan konsep Rakit dengan sudut tanda tangan logo (57 derajat), garis dimensi untuk harga, tema gelap sebagai cetak biru, dan peran kuning...  | menunggu C1                                                  |
| D2-04 | Cabang per modul dari `phase2/c1`, digabung `--no-ff`; `main` tidak diubah                                                                              | berlaku                                                      |
| D2-05 | culori 4.0.2 sebagai dependensi produksi (bukan dev)                                                                                                    | berlaku                                                      |
| D2-06 | Membuat subset Archivo sendiri: sumbu wght 400 sampai 800 dan wdth 85 sampai 112, 119 glif, fitur kern, tnum, pnum, ccmp, locl; dibangun...             | berlaku                                                      |
| D2-07 | Rute /design digerbang gagal-tertutup lewat SITE_STAGE dan dirender dinamis (ADR-015)                                                                   | berlaku                                                      |
| D2-08 | Menaikkan lucide-react 1.59.0 ke 1.61.0                                                                                                                 | berlaku                                                      |
| D2-09 | Cincin fokus dua lapis berurutan dari komponen ke luar: kuning 2 px lalu lapisan kontras tinggi 3 px, kebalikan Fase 0                                  | berlaku                                                      |
| D2-10 | Token: primitif bernama merek, semantik bernama peran (bahasa Inggris), komponen berawalan c-; palet bawaan Tailwind dan breakpoint sm dinonaktifkan... | berlaku                                                      |
| D2-11 | Bentuk dibuat pada pseudo-elemen dengan clip-path; outline dan cincin fokus tetap pada elemen sehingga tidak terpotong; bayangan tinta lewat...         | berlaku (diuji visual pada papan identitas)                  |
| D2-12 | Primitif diturunkan oleh modul dan skrip, dipastikan dalam gamut sRGB setelah pembulatan, dan dicek tes anti-drift terhadap tokens.css...               | berlaku                                                      |
| D2-13 | Memuat font dengan next/font/local: display swap, preload, fallback Arial dengan metrik disesuaikan (size-adjust 102,8 persen, ascent 85,41 persen...   | direvisi oleh D2-15 (fallback)                               |
| D2-14 | Pemformat harga memakai Intl.NumberFormat id-ID IDR tanpa desimal, menormalkan spasi setelah Rp menjadi U+00A0, menulis rentang dengan kata sampai...   | berlaku                                                      |
| D2-15 | Mengganti fallback otomatis next/font dengan fallback kustom Archivo Fallback pada src/styles/fonts.css (local Arial, Liberation Sans, atau Arimo...    | berlaku; diukur ulang pada beranda C2                        |
| D2-16 | Mengusulkan anggaran JS awal rute / sebesar 200 KB gzip (ADR-016) menggantikan asumsi 170 KB                                                            | diusulkan, menunggu persetujuan pemilik                      |
| D2-17 | Axe tidak dapat membaca latar pseudo-elemen (81 node per tema berstatus perlu tinjauan, alasan pseudoContent); ditambah pengukuran kontras dari gaya... | berlaku; komponen N5 wajib diuji dengan pengukuran yang sama |
| D2-18 | Demo klik pada papan dibuat CSS murni (kotak centang dan label) tanpa JavaScript, dan harga digambar sebagai garis dimensi pada skala logaritmik...     | berlaku sampai pemilik menilai pada C1                       |

## 5. Penyimpangan dan temuan

| ID   | Temuan                                                                                                                                                                     | Penanganan                                                                                                                                     |
| ---- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| K-01 | Gerbang masuk "Fase 1 lulus dan CI hijau" tidak terpenuhi. HANDOFF bagian 7: kriteria 1 belum terbukti, kriteria 2 belum dikerjakan (M5), kriteria 3 sampai 5 sebagian     | perintah pemilik dicatat sebagai pengecualian untuk N1 sampai C1 (D2-01); gerbang yang bergantung pada Fase 1 penuh ditandai [Belum diketahui] |
| K-02 | Brief merujuk `docs/phase1/handoff.md`, "strategi CSP publik", dan "model caching". Berkas serah terima ada di `docs/HANDOFF.md`; ADR-012 menyatakan CSP belum...          | Fase 2 memakai aturan dasar tanpa `unsafe-eval`; pengujian CSP ketat disiapkan pada N6; ADR baru bila perlu                                    |
| K-03 | lucide-react: brief menetapkan minimum 1.61.0, terpasang 1.59.0 (ADR-001 menolak rilis berumur kurang dari 7 hari)                                                         | 1.61.0 kini berumur 9,2 hari (memenuhi aturan 7 hari); dinaikkan pada N1 (D2-08)                                                               |
| K-04 | Butir N1 "(public)/page.tsx merender beranda baru bila SITE_STAGE bukan coming-soon": beranda baru belum ada, komponen tidak boleh dibangun sebelum C1, dan placeholder... | pemilihan varian beranda dikerjakan bersama hero pada C2 (D2-02); N1 menyiapkan SITE_STAGE dan gerbang /design                                 |
| K-05 | Dial gerak: Fase 0 memutuskan gerak ringan tanpa GSAP; brief Fase 2 meminta gerak tinggi dan "full animasi"                                                                | tafsir koreografi (brief bagian 3); pustaka diputuskan lewat matriks N6 setelah C1                                                             |
| K-06 | Anggaran font: Archivo subset latin dengan sumbu wdth dan wght berukuran 90.104 byte, sudah melebihi 90 KB (90.000 byte) tanpa font lain                                   | subset glif dan pangkas rentang sumbu sendiri (D2-06); ukuran akhir diukur pada N4                                                             |
| K-07 | Playwright 1.64.1 meminta Chromium revisi 1248; sandbox hanya memiliki Chromium 141 dan CDN unduhan tidak terjangkau                                                       | konfigurasi lokal (tidak dikomit) mengarah ke Chromium 141; CI memakai peramban resmi; semua hasil diberi label                                |
| K-08 | "URL preview terlindungi" membutuhkan repositori GitHub dan proyek Vercel yang belum ada                                                                                   | owner-actions; paket C1 memuat tangkapan layar dan cara menjalankan secara lokal                                                               |
| K-09 | Teks brief Fase 1 untuk M5 sampai M13 belum diterima                                                                                                                       | tetap menjadi tindakan pemilik; tidak dikerjakan pada putaran ini                                                                              |
| K-10 | Fase 0 mencatat konsep, peta URL, dan naskah beranda belum disetujui eksplisit                                                                                             | berhenti di C1 menunggu persetujuan tertulis                                                                                                   |

Temuan tambahan pada putaran ini: (a) konfigurasi huruf N4 awal tidak memenuhi batas CLS seluler (0,145) dan diperbaiki (D2-15); (b) axe tidak melihat latar pseudo-elemen (D2-17); (c) JS awal baseline melampaui asumsi anggaran (D2-16, ADR-016); (d) ditemukan perubahan yang belum dikomit dan langkah log dari sesi kerja lain di sandbox yang sama, yang diverifikasi ulang sebelum diterima (verification-log.md bagian Batasan).

## 6. Uji pemahaman dan kesan perangkat nyata

Protokol uji lima detik, uji tanpa logo, dan uji tukar nama ada pada `docs/design/00-identitas.md` bagian 10; hasil dicatat pada `docs/phase2/decision-log.md` bagian 3. Papan identitas bukan beranda, sehingga uji lima detik penuh baru bermakna pada C2.

| Kesan                        | Android kelas menengah | iPhone        |
| ---------------------------- | ---------------------- | ------------- |
| Kelancaran gulir             | diisi pemilik          | diisi pemilik |
| Jeda ketukan                 | diisi pemilik          | diisi pemilik |
| Keterbacaan                  | diisi pemilik          | diisi pemilik |
| Kenyamanan gerak (demo klik) | diisi pemilik          | diisi pemilik |

## 7. Risiko residual

1. Pergeseran tata letak akibat lebar 112 persen pada judul tampilan tidak dapat dihapus oleh fallback; terukur kecil pada papan (0,0177) dan wajib diukur pada hero C2.
2. Isian bentuk pada pseudo-elemen tidak terlihat axe; setiap komponen N5 wajib diuji dengan pengukuran yang sama (D2-17).
3. JS awal berada di sekitar 191 KB sebelum pustaka animasi; anggaran animasi pasca-LCP (60 KB) harus dipatuhi (ADR-016).
4. Palet biru dan kuning dapat terbaca generik bila bentuk khas tidak dipertahankan; pembatasan peran kuning dan sudut logo adalah pembedanya.
5. Verifikasi hanya pada Chromium 141, satu CPU, dan tanpa perangkat nyata; Firefox dan Safari belum diuji.
6. Fondasi Fase 1 (CSP, CI GitHub, Vercel, Neon) belum terbukti; gerbang masuk Fase 2 diberi pengecualian tertulis (D2-01).

## 8. Keputusan yang diminta dari pemilik

1. Arah Rakit dengan sudut logo, garis dimensi untuk harga, dan tema gelap sebagai cetak biru: disetujui, direvisi, atau ditolak.
2. Palet dua komposisi beserta pembatasan peran kuning.
3. Satu keluarga huruf Archivo (lebar mengembang untuk judul, menyempit untuk label).
4. Apakah "klik" dipertahankan sebagai satu-satunya momen gerak penanda.
5. ADR-016: anggaran JS awal rute `/` sebesar 200 KB gzip atau alternatif lain.
6. Hasil uji lima detik, uji tanpa logo, dan uji tukar nama bila sudah dijalankan.
