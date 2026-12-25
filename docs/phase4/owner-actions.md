# Tindakan Pemilik Fase 4

- Tanggal: 2026-12-23
- Aturan: jangan mengirim kata sandi, token, atau kunci lewat percakapan. Masukkan langsung ke Vercel (Settings, Environment Variables) dan tandai sebagai Sensitive.

## 1. Menghambat C1

| Nomor  | Tindakan                                                                                                         | Mengapa                                                            | Cara memeriksa                               |
| ------ | ---------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ | -------------------------------------------- |
| OA4-01 | **Selesai 2026-12-23.** Tinjau paket C1 dan beri persetujuan tertulis atau catatan revisi                        | Checkpoint tidak boleh dilewati                                    | Balasan pada percakapan atau PR              |
| OA4-02 | Setujui checkpoint yang tertunda: Fase 2 C1 dan Fase 3 C1 sampai C3                                              | Fase 4 berdiri di atasnya                                          | Tercatat pada decision-log.md                |
| OA4-03 | **Selesai 2026-12-23.** Setujui ADR-032: anggaran JavaScript awal tetap 170 KB, dihitung untuk peramban modern   | ADR-016 semula meminta pelonggaran ke 200 KB; ternyata tidak perlu | ADR-032 berstatus diterima atau ditolak      |
| OA4-04 | Ikuti `docs/phase4/menyiapkan-preview.md`: pilih paket Vercel, pasang Neon untuk preview, dan isi tujuh variabel | URL preview terlindungi belum dapat disediakan                     | `/api/health/ready` pada preview memberi 200 |

## 2. Menghambat C2

| Nomor  | Tindakan                                                                                                                       | Mengapa                                                                                        | Cara memeriksa                            |
| ------ | ------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------- | ----------------------------------------- |
| OA4-17 | Tinjau `docs/phase4/tinjauan-c2/README.md`, telusuri situs di ponsel nyata, lalu beri persetujuan tertulis atau catatan revisi | Syarat C2 pada brief. Penelusuran di perangkat memerlukan URL preview, jadi OA4-04 didahulukan | Balasan pada percakapan atau PR           |
| OA4-18 | Pilih paket Vercel: Pro, atau tetap Hobby dengan dua cron diturunkan menjadi harian                                            | Tim Anda memakai Hobby, yang menolak deploy dengan jadwal 5 dan 15 menit                       | Deploy preview berhasil                   |
| OA4-19 | Setelah OA4-05 sampai OA4-07: kirim satu formulir di preview, periksa lead di admin dan email masuk, lalu catat tanggalnya     | Pengujian agen memakai Turnstile dan Resend tiruan                                             | Baris uji manual pada verification-log.md |

## 3. Menghambat integrasi nyata H9 sampai H11

| Nomor  | Tindakan                                                                                     | Variabel                                                           | Catatan                                                             |
| ------ | -------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ | ------------------------------------------------------------------- |
| OA4-05 | Buat widget Turnstile per lingkungan (preview dan produksi terpisah), batasi hostname        | `TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`                       | Kunci situs bersifat publik; kunci rahasia hanya di server          |
| OA4-06 | Verifikasi domain pengirim di Resend: rekaman SPF dan DKIM, ditambah DMARC                   | `RESEND_API_KEY`, `LEAD_NOTIFY_EMAIL_FROM`, `LEAD_NOTIFY_EMAIL_TO` | Mulai DMARC dengan `p=none`, naikkan setelah laporan bersih         |
| OA4-07 | Buat rahasia hash alamat IP: `openssl rand -base64 48`                                       | `IP_HASH_SECRET`                                                   | Harus berbeda dari rahasia lain                                     |
| OA4-08 | Opsional: bot Telegram dan ID percakapan                                                     | `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`                           | Isi keduanya atau kosongkan keduanya                                |
| OA4-09 | Buat kunci IndexNow (8 sampai 128 karakter: huruf, angka, tanda hubung)                      | `INDEXNOW_KEY`                                                     | Bukan rahasia, tetapi jangan dipakai ulang; Google tidak ikut serta |
| OA4-10 | Putuskan analitik: `first-party` (bawaan, tanpa kuki) atau GA4 dengan persetujuan pengunjung | `ANALYTICS_MODE`, `GA4_MEASUREMENT_ID`                             | GA4 memerlukan ADR dan spanduk persetujuan                          |

## 4. Menghambat peluncuran (Fase 6), dapat disiapkan sekarang

| Nomor  | Tindakan                                                                                                                          | Catatan                                                                                             |
| ------ | --------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| OA4-11 | Search Console: properti Domain untuk `andikadev.com` lewat rekaman TXT DNS                                                       | Jangan mengirim sitemap sebelum peluncuran                                                          |
| OA4-12 | Bing Webmaster Tools: tambah situs atau impor dari Search Console                                                                 | Dibutuhkan untuk memantau IndexNow                                                                  |
| OA4-13 | Google Business Profile, hanya bila memenuhi syarat                                                                               | Bisnis yang sepenuhnya daring mungkin tidak memenuhi syarat [Belum diketahui]; baca pedoman terbaru |
| OA4-14 | Tinjauan ahli hukum atas Kebijakan Privasi dan Syarat Layanan                                                                     | Naskah Fase 0 berstatus draf; pasal UU PDP perlu diverifikasi. Ini bukan nasihat hukum              |
| OA4-15 | Siapkan konten nyata: minimal tiga proyek berizin, lima testimoni berizin tertulis, dan bahan pengalaman untuk lima brief artikel | Modul bukti tidak tampil sebelum ambang tercapai                                                    |
| OA4-16 | Konfirmasi seed produksi                                                                                                          | Seed produksi tidak akan dijalankan tanpa kalimat persetujuan eksplisit                             |

## 5. Keputusan naskah yang diminta

Naskah berikut diambil dari docs/phase0/06-pesan-dan-naskah.md dan dipakai pada staging. Pemilik cukup menyebut bagian yang ingin diubah.

- Beranda bagian 2 (hero, papan perkakas, lima langkah, tanya jawab, penutup).
- Empat halaman layanan bagian 3.
- Halaman harga bagian 4.
- Judul dan deskripsi SEO bagian 5, dengan penyesuaian panjang yang dicatat pada decision-log.md.
- Pesan WhatsApp bagian 6.
