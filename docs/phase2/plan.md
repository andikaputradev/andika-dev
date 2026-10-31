# Rencana Fase 2

- Status: draf, berlaku sampai C1 (menunggu persetujuan pemilik)
- Tanggal: 2026-10-30
- Sumber: brief Fase 2 (teks dari pemilik, 2026-10-30); docs/HANDOFF.md; docs/phase0 (04, 05, 06, 08, 08b, 08c, 08d, 09, 10, asset-register.csv); docs/phase1 (plan, verification-log, ADR 001 sampai 014, dependency-register); registry npm (https://registry.npmjs.org, diakses 2026-10-30); keluaran perintah pada docs/phase2/verification-log.md
- Alat: git 2.43.0, Node 24.22.2, pnpm 12.15.0, PostgreSQL 16.15, Playwright 1.64.1 dengan Chromium 141.0.7390.37 (sandbox), skill frontend-design dan ui-ux-pro-max

## 1. Ringkasan temuan

- **Baseline Fase 1 diverifikasi ulang dan hijau** pada SHA b8f8018: instalasi beku, typecheck, lint, format, tipografi, depcruise, knip, 44 tes unit dan komponen, 22 tes integrasi (PostgreSQL 16 nyata), db:check, build, dan 5 tes e2e semuanya berkode keluar 0. [Terverifikasi: verification-log.md, langkah 1 sampai 14]
- **Gerbang masuk Fase 2 tidak terpenuhi secara harfiah.** Brief mensyaratkan "Gerbang Fase 1 lulus dan CI hijau", sedangkan Fase 1 baru mencapai M1 sampai M4. Pemilik memerintahkan lanjut ke Fase 2. N1 sampai N4 tidak bergantung pada bagian Fase 1 yang belum ada (autentikasi, admin, Sentry, CSP, CI di GitHub), sehingga dikerjakan sebagai pengecualian tertulis (D2-01). Gerbang yang menuntut Fase 1 lengkap tidak dilaporkan lulus.
- **Konsep desain belum disetujui pemilik** (Fase 0 mencatatnya sebagai [Asumsi]). Sesuai brief, putaran ini berhenti di **C1**: N1 sampai N4, papan identitas pada /design, dan paket tinjauan. Primitif UI, sistem gerak, momen beranda, galeri komponen penuh, dan aset (N5 sampai N13) tidak dibangun.

## 2. Kontradiksi dan celah yang ditemukan

| ID   | Temuan                                                                                                                                                                                           | Dampak                                                    | Penanganan                                                                                                                                     |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| K-01 | Gerbang masuk "Fase 1 lulus dan CI hijau" tidak terpenuhi. HANDOFF bagian 7: kriteria 1 belum terbukti, kriteria 2 belum dikerjakan (M5), kriteria 3 sampai 5 sebagian                           | brief melarang mulai tanpa gerbang ini                    | perintah pemilik dicatat sebagai pengecualian untuk N1 sampai C1 (D2-01); gerbang yang bergantung pada Fase 1 penuh ditandai [Belum diketahui] |
| K-02 | Brief merujuk `docs/phase1/handoff.md`, "strategi CSP publik", dan "model caching". Berkas serah terima ada di `docs/HANDOFF.md`; ADR-012 menyatakan CSP belum diterapkan; tidak ada ADR caching | pengujian pustaka terhadap CSP publik tidak punya acuan   | Fase 2 memakai aturan dasar tanpa `unsafe-eval`; pengujian CSP ketat disiapkan pada N6; ADR baru bila perlu                                    |
| K-03 | lucide-react: brief menetapkan minimum 1.61.0, terpasang 1.59.0 (ADR-001 menolak rilis berumur kurang dari 7 hari)                                                                               | selisih terhadap versi minimum                            | 1.61.0 kini berumur 9,2 hari (memenuhi aturan 7 hari); dinaikkan pada N1 (D2-08)                                                               |
| K-04 | Butir N1 "(public)/page.tsx merender beranda baru bila SITE_STAGE bukan coming-soon": beranda baru belum ada, komponen tidak boleh dibangun sebelum C1, dan placeholder dilarang                 | butir ini tidak dapat dipenuhi secara jujur pada N1       | pemilihan varian beranda dikerjakan bersama hero pada C2 (D2-02); N1 menyiapkan SITE_STAGE dan gerbang /design                                 |
| K-05 | Dial gerak: Fase 0 memutuskan gerak ringan tanpa GSAP; brief Fase 2 meminta gerak tinggi dan "full animasi"                                                                                      | arah teknis gerak berbeda                                 | tafsir koreografi (brief bagian 3); pustaka diputuskan lewat matriks N6 setelah C1                                                             |
| K-06 | Anggaran font: Archivo subset latin dengan sumbu wdth dan wght berukuran 90.104 byte, sudah melebihi 90 KB (90.000 byte) tanpa font lain                                                         | anggaran N4 tidak terpenuhi bila dipakai apa adanya       | subset glif dan pangkas rentang sumbu sendiri (D2-06); ukuran akhir diukur pada N4                                                             |
| K-07 | Playwright 1.64.1 meminta Chromium revisi 1248; sandbox hanya memiliki Chromium 141 dan CDN unduhan tidak terjangkau                                                                             | e2e lokal berjalan di peramban lebih tua dari yang dituju | konfigurasi lokal (tidak dikomit) mengarah ke Chromium 141; CI memakai peramban resmi; semua hasil diberi label                                |
| K-08 | "URL preview terlindungi" membutuhkan repositori GitHub dan proyek Vercel yang belum ada                                                                                                         | paket C1 tanpa URL preview                                | owner-actions; paket C1 memuat tangkapan layar dan cara menjalankan secara lokal                                                               |
| K-09 | Teks brief Fase 1 untuk M5 sampai M13 belum diterima                                                                                                                                             | Fase 1 belum selesai                                      | tetap menjadi tindakan pemilik; tidak dikerjakan pada putaran ini                                                                              |
| K-10 | Fase 0 mencatat konsep, peta URL, dan naskah beranda belum disetujui eksplisit                                                                                                                   | N2 tidak boleh dilanjutkan melewati C1                    | berhenti di C1 menunggu persetujuan tertulis                                                                                                   |

## 3. Asumsi

- [Asumsi] A2-01: perintah pemilik "lanjutkan ke fase2 eksekusi sesuai perintah" meniadakan gerbang masuk hanya untuk N1 sampai C1. Persetujuan C1 tetap dibutuhkan untuk melangkah ke N5.
- [Asumsi] A2-02: tanpa remote GitHub, "satu cabang dan satu pull request per modul" diwujudkan sebagai cabang lokal per modul yang digabung dengan `--no-ff` ke cabang integrasi `phase2/c1`. Cabang `main` tidak diubah.
- [Asumsi] A2-03: Chromium 141 mewakili perilaku Chromium stabil untuk uji lokal. Verifikasi pada Chrome stabil terbaru, Safari, dan Firefox tetap harus dijalankan di CI atau oleh pemilik.
- [Asumsi] A2-04: "90 KB" untuk total woff2 dibaca sebagai 90.000 byte (pembacaan paling ketat).
- [Asumsi] A2-05: pemilik tidak memiliki warna merek yang mengikat selain monogram hitam AP. Dikonfirmasi di owner-actions.
- [Asumsi] A2-06: angka performa dari sandbox (1 CPU, tanpa jaringan nyata) hanya indikasi relatif, bukan data lapangan.

## 4. Urutan modul dan cabang

| Modul              | Cabang                       | Keluaran                                                                                            | Gerbang                                               | Putaran ini |
| ------------------ | ---------------------------- | --------------------------------------------------------------------------------------------------- | ----------------------------------------------------- | ----------- |
| Rencana            | `docs/p2-rencana`            | plan, owner-actions, decision-log, verification-log, perluasan register dependensi                  | check:typography, format                              | dikerjakan  |
| N1 penyiapan       | `feat/p2-n1-penyiapan`       | SITE_STAGE, gerbang /design (noindex, 404 di produksi), aturan depcruise, lucide-react 1.61.0       | seluruh gerbang bagian 7 yang relevan, e2e dua server | dikerjakan  |
| N2 konsep          | `docs/p2-n2-identitas`       | `docs/design/00-identitas.md` (proses dua tahap, bahasa bentuk, palet, tipografi, gerak, wireframe) | check:typography, format                              | dikerjakan  |
| N3 token           | `feat/p2-n3-token`           | tokens.css, motion.css, base.css, tema tiga keadaan, tes kontras dan kelengkapan, tes nilai mentah  | seluruh gerbang                                       | dikerjakan  |
| N4 tipografi       | `feat/p2-n4-tipografi`       | font Archivo turunan, next/font lokal, pemformat harga, tes tanpa permintaan font eksternal         | seluruh gerbang                                       | dikerjakan  |
| C1 papan identitas | `feat/p2-c1-papan-identitas` | bagian identitas pada /design, tangkapan layar, axe, Lighthouse, paket tinjauan                     | seluruh gerbang, axe, Lighthouse                      | dikerjakan  |
| N5 sampai N13      | belum dibuat                 | primitif UI, sistem gerak, momen beranda, konten tertipe, galeri penuh, aset, uji, CI, serah terima | bagian 7 brief                                        | menunggu C1 |

## 5. Strategi cabang dan commit

- `main` tetap pada keadaan serah terima Fase 1 (SHA b8f8018).
- `phase2/c1` adalah cabang integrasi. Setiap modul bercabang dari sana, dijalankan gerbangnya, lalu digabung dengan `git merge --no-ff` (setara satu pull request).
- Conventional Commits, satu perubahan logis per commit, tanpa em dash atau en dash. Hook husky dipulihkan bit eksekusinya di lingkungan ini dan menjalankan lint-staged serta commitlint.
- Autor: `Agen Fase 2 <agen-fase2@andikadev.invalid>`. Ubah autor bila diperlukan (lihat owner-actions Fase 1).
- Setiap hasil gerbang dicatat otomatis dengan perintah, kode keluar, tanggal, SHA (dengan tanda "kotor" bila pohon kerja belum dikomit), dan ringkasan keluaran di `verification-log.md`.

## 6. Risiko

| ID    | Risiko                                                                                             | Kemungkinan | Dampak | Mitigasi                                                                                                             |
| ----- | -------------------------------------------------------------------------------------------------- | ----------- | ------ | -------------------------------------------------------------------------------------------------------------------- |
| R2-01 | Konsep ditolak atau diminta berubah besar setelah token dan font dibangun                          | sedang      | sedang | palet hanya di lapisan primitif; komponen membaca token semantik; bentuk dipusatkan pada beberapa utilitas           |
| R2-02 | Gerak berat di perangkat Android kelas menengah (belum ada hero untuk diukur)                      | sedang      | tinggi | anggaran dari brief; reduced dan minimal wajib; pengukuran nyata oleh pemilik pada C2                                |
| R2-03 | Firefox stabil belum mendukung animasi berbasis gulir CSS (klaim brief, belum diverifikasi di MDN) | tinggi      | rendah | peningkatan progresif dengan tampilan akhir statis yang benar; verifikasi MDN dan caniuse pada N6                    |
| R2-04 | Bukti sosial dan proyek berizin kosong                                                             | tinggi      | sedang | modul tidak dirender tanpa data terverifikasi; tata letak tetap seimbang                                             |
| R2-05 | Verifikasi hanya di Chromium 141 dan satu CPU sandbox                                              | tinggi      | sedang | label hasil; CI dan perangkat pemilik wajib menguatkan                                                               |
| R2-06 | Fondasi Fase 1 (CSP, CI GitHub, Vercel, Neon) belum terbukti                                       | tinggi      | sedang | pengecualian D2-01 dicatat; gerbang terkait [Belum diketahui]; tidak ada klaim lulus tanpa bukti                     |
| R2-07 | Font turunan melanggar ketentuan OFL bila lisensi atau nama keluarga salah ditangani               | rendah      | sedang | teks lisensi disertakan, proses subset dicatat dan dapat diulang, registri aset diisi                                |
| R2-08 | Bentuk sudut miring (clip-path) memotong garis, bayangan, dan fokus                                | sedang      | sedang | teknik lapis ganda dan `drop-shadow` pada pembungkus; cincin fokus dibuat di luar bentuk; diuji pada papan identitas |

## 7. Batas cakupan putaran ini

Dikerjakan: rencana, N1, N2, N3, N4, papan identitas /design, paket tinjauan C1. Tidak dikerjakan dan tidak boleh diklaim: Button, Input, Dialog, Accordion, Toast, Tabs bermerek; Motion, GSAP, Lenis; hero Perakit; momen beranda; penentu paket; galeri komponen penuh; modul konten tertipe; pengambilan data publik dari database; CI Fase 2 penuh; uji lima detik dengan responden; uji perangkat nyata.

## 8. Gerbang yang dicatat

Instalasi beku, typecheck, lint tanpa peringatan, format:check, check:typography, knip, depcruise, tes unit dan komponen, tes integrasi, db:check, build, e2e (termasuk dua server untuk pembuktian gerbang /design), audit dependensi produksi, axe pada /design (terang dan gelap, lebar 390 dan 1440), dan Lighthouse seluler bila peramban sandbox mengizinkan. Gerbang yang tidak dapat dijalankan ditandai [Belum diketahui] pada paket tinjauan.
