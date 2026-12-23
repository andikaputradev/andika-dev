# Paket Tinjauan C1, C2, dan C3

- Status: siap ditinjau. **Tidak satu pun checkpoint disetujui**; semuanya memerlukan preview dan tindakan pemilik
- Tanggal: 2026-12-22
- Sumber: build lokal cabang `claude/nifty-gauss-m1wbqa`, penyimpanan media palsu, basis data uji lokal
- Alat: Playwright 1.64.1, Chromium; daftar bukti pada docs/phase3/verification-log.md

Isian tanggal pada gambar memakai format bawaan peramban uji (mm/dd/yyyy); di peramban berbahasa Indonesia formatnya mengikuti peramban.

Semua nama, leads, dan testimoni pada gambar adalah data uji lokal, bukan data nyata dan tidak pernah masuk ke preview atau produksi. Gambar kotak berwarna adalah berkas uji.

URL preview terlindungi belum ada, karena repositori ini belum punya proyek Vercel (owner-actions 3).

## C1: media

**Yang diminta dari pemilik:** owner-actions 3 sampai 11 dan 18 sampai 21, lalu persetujuan atas pengaturan Cloudinary dan proyeksi biaya pada plan.md K3-12.

Rekaman: [unggah tiga gambar](rekaman/unggah-media.webm)

| Halaman         | 1440 terang                               | 1440 gelap                               | 390 terang                               | 390 gelap                               |
| --------------- | ----------------------------------------- | ---------------------------------------- | ---------------------------------------- | --------------------------------------- |
| Pustaka media   | [buka](gambar/media-1440-terang.webp)     | [buka](gambar/media-1440-gelap.webp)     | [buka](gambar/media-390-terang.webp)     | [buka](gambar/media-390-gelap.webp)     |
| Kesehatan media | [buka](gambar/kesehatan-1440-terang.webp) | [buka](gambar/kesehatan-1440-gelap.webp) | [buka](gambar/kesehatan-390-terang.webp) | [buka](gambar/kesehatan-390-gelap.webp) |

| Bukti                                                                 | Keadaan                                          |
| --------------------------------------------------------------------- | ------------------------------------------------ |
| Alur unggah, registrasi, penolakan manipulasi, penghapusan            | lulus terhadap penyimpanan palsu dan tiruan HTTP |
| Alur yang sama pada Cloudinary nyata                                  | [Belum diketahui]                                |
| Strict Transformations, Restricted media types, peringatan kuota, 2FA | [Belum diketahui]                                |

## C2: konten

**Yang diminta dari pemilik:** skrip tugas pada owner-actions bagian F.

Rekaman: [artikel bersampul dan bertautan, lalu dijadwalkan](rekaman/artikel-terjadwal.webm)

| Halaman               | 1440 terang                                     | 1440 gelap                                     | 390 terang                                     | 390 gelap                                     |
| --------------------- | ----------------------------------------------- | ---------------------------------------------- | ---------------------------------------------- | --------------------------------------------- |
| Layanan dan paket     | [buka](gambar/layanan-sunting-1440-terang.webp) | [buka](gambar/layanan-sunting-1440-gelap.webp) | [buka](gambar/layanan-sunting-390-terang.webp) | [buka](gambar/layanan-sunting-390-gelap.webp) |
| Artikel dan panel SEO | [buka](gambar/artikel-sunting-1440-terang.webp) | [buka](gambar/artikel-sunting-1440-gelap.webp) | [buka](gambar/artikel-sunting-390-terang.webp) | [buka](gambar/artikel-sunting-390-gelap.webp) |
| Testimoni             | [buka](gambar/testimoni-1440-terang.webp)       | [buka](gambar/testimoni-1440-gelap.webp)       | [buka](gambar/testimoni-390-terang.webp)       | [buka](gambar/testimoni-390-gelap.webp)       |
| Redirect              | [buka](gambar/redirect-1440-terang.webp)        | [buka](gambar/redirect-1440-gelap.webp)        | [buka](gambar/redirect-390-terang.webp)        | [buka](gambar/redirect-390-gelap.webp)        |
| Pratinjau             | [buka](gambar/pratinjau-1440-terang.webp)       | [buka](gambar/pratinjau-1440-gelap.webp)       | [buka](gambar/pratinjau-390-terang.webp)       | [buka](gambar/pratinjau-390-gelap.webp)       |

## C3: penutup

**Yang diminta dari pemilik:** owner-actions bagian G.

Rekaman: [ekspor leads](rekaman/ekspor-leads.webm)

| Halaman    | 1440 terang                                | 1440 gelap                                | 390 terang                                | 390 gelap                                |
| ---------- | ------------------------------------------ | ----------------------------------------- | ----------------------------------------- | ---------------------------------------- |
| Dasbor     | [buka](gambar/dasbor-1440-terang.webp)     | [buka](gambar/dasbor-1440-gelap.webp)     | [buka](gambar/dasbor-390-terang.webp)     | [buka](gambar/dasbor-390-gelap.webp)     |
| Leads      | [buka](gambar/leads-1440-terang.webp)      | [buka](gambar/leads-1440-gelap.webp)      | [buka](gambar/leads-390-terang.webp)      | [buka](gambar/leads-390-gelap.webp)      |
| Pengaturan | [buka](gambar/pengaturan-1440-terang.webp) | [buka](gambar/pengaturan-1440-gelap.webp) | [buka](gambar/pengaturan-390-terang.webp) | [buka](gambar/pengaturan-390-gelap.webp) |
| Log audit  | [buka](gambar/log-1440-terang.webp)        | [buka](gambar/log-1440-gelap.webp)        | [buka](gambar/log-390-terang.webp)        | [buka](gambar/log-390-gelap.webp)        |

## Penyimpangan dari brief

| Penyimpangan                                                    | Alasan                                                                             | Rujukan                |
| --------------------------------------------------------------- | ---------------------------------------------------------------------------------- | ---------------------- |
| Satu cabang dan satu pull request untuk seluruh fase            | aturan lingkungan kerja agen                                                       | D3-13                  |
| P9 dan P10 dikerjakan sebelum P5 sampai P8                      | formulir konten memakai editor                                                     | D3-09                  |
| Ketiga paket diajukan sekaligus, bukan berurutan                | pemilik meminta fase diselesaikan penuh; checkpoint memerlukan akun yang belum ada | D3-11                  |
| `f_auto` berada di luar transformasi bernama                    | diabaikan bila berada di dalamnya                                                  | ADR-020                |
| `publish-due` harian, bukan tiap beberapa menit                 | paket Hobby menolak jadwal lebih rapat                                             | ADR-022                |
| `file-type`, `date-fns`, dan dua ekstensi Tiptap tidak dipasang | tidak ada pemakainya                                                               | dependency-register.md |
| Tautan pratinjau belum dapat dibuka                             | rutenya termasuk halaman publik, dilarang pada fase ini                            | D3-25                  |

Daftar keputusan lengkap beserta alternatifnya: docs/phase3/decision-log.md dan docs/phase3/adr.

## Pertanyaan untuk pemilik

1. Apakah produk digital memerlukan halaman detail sendiri? Bila ya, apa alamatnya? (owner-actions 15)
2. Tidak ada pertanyaan HW POS untuk fase ini: sekali bayar sudah diputuskan (D3-36) dan sisanya ditunda (owner-actions 37 sampai 40). Keamanan Siber, Web3, dan `/hwpos` dipertahankan (D3-34, D3-35).
3. Berapa lama data leads dan log audit disimpan? (owner-actions 31)
4. Apakah potongan gambar otomatis dapat diterima? (ADR-026)
5. Apakah pemantauan galat memakai Sentry? (owner-actions 32)
