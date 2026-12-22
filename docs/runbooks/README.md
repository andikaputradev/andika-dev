# Runbook

- Status: siap dipakai; langkah yang belum pernah dijalankan pada layanan nyata ditandai [Belum diketahui]
- Tanggal: 2026-12-22
- Pembaca: pemilik atau pengembang yang memegang akun Vercel, Neon, dan Cloudinary

| Kejadian                                            | Runbook                                                |
| --------------------------------------------------- | ------------------------------------------------------ |
| Mengganti kunci API Cloudinary dan rahasia aplikasi | [01-rotasi-kunci.md](01-rotasi-kunci.md)               |
| Gambar tidak tampil atau unggahan gagal             | [02-gangguan-cloudinary.md](02-gangguan-cloudinary.md) |
| Pemakaian atau transformasi melonjak                | [03-lonjakan-pemakaian.md](03-lonjakan-pemakaian.md)   |
| Konten atau media terhapus                          | [04-pemulihan-sampah.md](04-pemulihan-sampah.md)       |
| Aset tanpa catatan, atau catatan tanpa aset         | [05-aset-yatim.md](05-aset-yatim.md)                   |
| Job terjadwal tidak berjalan                        | [06-kegagalan-cron.md](06-kegagalan-cron.md)           |
| Akun pemilik terkunci, ponsel hilang, akun pertama  | [07-akun-pemilik.md](07-akun-pemilik.md)               |
| Mengganti situs lama di andikadev.com               | [08-peralihan-domain.md](08-peralihan-domain.md)       |

Migrasi, pemulihan basis data, dan insiden umum tetap pada `docs/phase1/runbook.md`.

Aturan tetap: rahasia dimasukkan langsung ke Vercel atau konsol penyedia, tidak pernah ke percakapan, tiket, atau berkas repositori.
