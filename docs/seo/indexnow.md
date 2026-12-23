# IndexNow

- Status: berlaku untuk kode Fase 4 sampai C2; belum pernah dipanggil sungguhan [Belum diketahui]
- Tanggal: 2026-12-23
- Sumber: https://www.indexnow.org/documentation, https://www.indexnow.org/faq (diakses 2026-12-23), ADR-036
- Alat: job `search-notify`

**Google tidak memakai IndexNow.** Google menemukan perubahan lewat sitemap, tautan, dan perayapan biasa. IndexNow membantu mesin pencari peserta seperti Bing dan Yandex.

## 1. Cara kerja

1. Tiap 15 menit, job membandingkan sitemap dengan tabel `search_submissions`.
2. Alamat baru, berubah, atau hilang dikirim dalam satu kiriman, paling banyak 10.000 alamat.
3. Draf dan halaman `noindex` tidak ada di sitemap, sehingga tidak terkirim.

## 2. Syarat aktif

Ketiganya harus terpenuhi: lingkungan produksi, `SITE_INDEXING=enabled`, dan `INDEXNOW_KEY` terisi (OA4-09). Pada Fase 4 pengindeksan produksi tetap ditutup, jadi tidak ada kiriman.

## 3. Pemeriksaan setelah peluncuran

1. Buka `https://andikadev.com/<INDEXNOW_KEY>.txt`. Isinya harus sama dengan kuncinya, dengan status 200 tanpa pengalihan.
2. Terbitkan atau ubah satu halaman, lalu tunggu paling lama 15 menit.
3. Periksa laporan IndexNow di Bing Webmaster Tools (OA4-12).

Kode 200 atau 202 berarti kiriman diterima, bukan jaminan halaman diindeks. Penanganan kode galat ada pada docs/runbooks/06-kegagalan-cron.md.
