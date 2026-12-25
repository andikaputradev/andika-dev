# Kegagalan Cron

## Jadwal (`vercel.json`, waktu UTC)

| Job               | Jadwal UTC    | WIB         | Akibat bila tidak berjalan                                                                                          |
| ----------------- | ------------- | ----------- | ------------------------------------------------------------------------------------------------------------------- |
| `publish-due`     | 17.05 harian  | 00.05       | konten terjadwal **tetap terbaca tepat waktu**; status di panel dan cache daftar terlambat                          |
| `purge-media`     | 18.10 harian  | 01.10       | Sampah menumpuk; tidak ada kehilangan data                                                                          |
| `prune-intents`   | 18.40 harian  | 01.40       | unggahan gagal dan catatan lama menumpuk                                                                            |
| `retention-leads` | 19.10 harian  | 02.10       | data pribadi, antrean terkirim, dan angka pengukuran tersimpan melewati masa simpan; tangani dalam 1 hari           |
| `reconcile-media` | 19.40 Minggu  | 02.40 Senin | laporan kesehatan media usang                                                                                       |
| `lead-outbox`     | tiap 5 menit  | sama        | lead tetap tersimpan, tetapi notifikasi yang gagal pada percobaan pertama tidak diulang; periksa **Leads** langsung |
| `search-notify`   | tiap 15 menit | sama        | IndexNow tidak menerima alamat baru; sitemap tetap benar                                                            |

Vercel hanya menjalankan cron pada deployment produksi. Di preview, pakai tombol pada panel.

## Mendeteksi

- Dasbor menampilkan hasil terakhir tiap job.
- `status: failed` pada log fungsi Vercel, atau respons 500 dari `/api/cron/<job>`.

## Langkah

1. Dasbor, tekan tombol jalankan pada job yang gagal. Aman diulang: setiap job idempoten dan dijaga sewa, jadi dua proses tidak berjalan bersamaan.
2. Hasil **dilewati** berarti ada proses lain yang masih memegang sewa, paling lama 280 detik. Tunggu lima menit.
3. Tidak ada catatan sama sekali: Vercel, Settings, Cron Jobs. Pastikan ketujuh job terdaftar dan aktif.
4. Respons 401: `CRON_SECRET` di Vercel berubah tanpa deploy ulang. Deploy ulang.
5. Gagal berulang: baca log fungsi berdasarkan nama job. Panel hanya menyimpan nama galat tanpa rinciannya, supaya data pribadi tidak masuk ke basis data.

Tidak ada percobaan ulang otomatis dari Vercel. Job berikutnya memungut sisa pekerjaan, paling banyak 50 butir per jenis untuk pembersihan dan 100 untuk penerbitan setiap kali berjalan.

## Khusus `lead-outbox` dan `search-notify`

- Keduanya memerlukan paket Vercel Pro karena berjalan lebih sering daripada sekali sehari.
- `lead-outbox`: dasbor menampilkan kiriman yang gagal beserta kode penyedia. Kode 401 atau 403 berarti kunci atau domain pengirim salah (OA4-06). Setelah diperbaiki, tekan **Kirim ulang yang gagal** di dasbor.
- `search-notify` dengan 403: berkas `/<INDEXNOW_KEY>.txt` tidak terbaca atau isinya berbeda. Dengan 422: alamat tidak sesuai host. Dengan 429: terlalu sering; biarkan putaran berikutnya mencoba lagi.

## Mempercepat penerbitan terjadwal

Ubah jadwal `publish-due` menjadi `*/5 * * * *` pada `vercel.json` setelah proyek memakai paket Vercel Pro. Paket Hobby hanya mengizinkan sekali sehari dan menolak deploy dengan jadwal lebih rapat. [Terverifikasi sebagian]
