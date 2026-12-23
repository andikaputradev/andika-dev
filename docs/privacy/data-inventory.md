# Inventaris Data Pribadi

- Status: berlaku untuk kode Fase 4 sampai C2
- Tanggal: 2026-12-23
- Sumber: `src/server/db/schema`, `src/server/services`; docs/phase1/data-inventory.md
- Alat: tinjauan skema dan kode

Melengkapi `docs/phase1/data-inventory.md`. Kewajiban menurut UU Nomor 27 Tahun 2022 perlu diverifikasi ahli hukum; ini bukan nasihat hukum.

## Tabel dan kolom

| Data                                                        | Data pribadi                                                                                         | Tujuan                       | Retensi dan mekanisme                                                                        | Akses                                   |
| ----------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- | ---------------------------- | -------------------------------------------------------------------------------------------- | --------------------------------------- |
| `leads`                                                     | nama, WhatsApp atau email, pesan, tujuan pekerjaan (khusus koding), UTM, waktu dan versi persetujuan | membalas dan menindaklanjuti | `retain_until`, 12 bulan [Asumsi]; dihapus job `retention-leads` tiap hari                   | pemilik                                 |
| `leads.ip_hash`                                             | HMAC harian atas jaringan pengirim; pseudonim, bukan anonim                                          | menyelidiki spam             | dikosongkan setelah 30 hari [Asumsi]                                                         | pemilik                                 |
| `lead_outbox`                                               | id lead dan status kirim; tanpa nama, kontak, atau pesan                                             | menjamin notifikasi          | baris terkirim 30 hari; terhapus bersama lead                                                | pemilik                                 |
| `analytics_events_daily`, `web_vitals_daily`                | tidak ada; hanya jumlah harian                                                                       | melihat halaman yang berguna | 25 bulan [Asumsi], job `retention-leads`                                                     | pemilik                                 |
| `search_submissions`                                        | tidak ada; alamat halaman                                                                            | IndexNow                     | selama halaman terdaftar                                                                     | sistem                                  |
| `sessionStorage` pengunjung, kunci `asal-kunjungan`         | sumber kunjungan (UTM atau host perujuk)                                                             | mengetahui asal lead         | hilang saat tab ditutup; tidak ditulis bila DNT atau GPC aktif                               | perangkat pengunjung                    |
| `lead_notes`                                                | dapat memuat data pribadi yang diketik pemilik                                                       | riwayat tindak lanjut        | terhapus bersama lead                                                                        | pemilik                                 |
| `testimonials`                                              | nama, peran, organisasi, kutipan                                                                     | testimoni berizin            | sampai izin ditarik atau dihapus permanen                                                    | publik bila terbit                      |
| `testimonials`: tanggal, cakupan, catatan izin, arsip bukti | dapat memuat identitas                                                                               | pembuktian persetujuan       | sama dengan testimoninya                                                                     | pemilik saja                            |
| `portfolio_projects`: nama klien, izin, catatan izin        | nama klien                                                                                           | portofolio berizin           | sampai izin ditarik                                                                          | nama hanya tampil bila izinnya tercatat |
| `media`: berkas, keterangan, kredit                         | wajah, nama, atau percakapan pada gambar                                                             | konten situs dan bukti       | 30 hari di Sampah, lalu dihapus dari basis data dan Cloudinary                               | **alamat gambar publik**                |
| `media_upload_intents`                                      | id pengguna dan sesi pemilik                                                                         | mengikat izin unggah         | 1 hari bila gagal, 30 hari bila selesai                                                      | sistem                                  |
| `users`, `sessions`, `accounts`, `two_factors`              | email, hash kata sandi, rahasia TOTP terenkripsi, alamat IP dan agen peramban sesi                   | masuk pemilik                | sesi 12 jam; akun selama dipakai                                                             | sistem                                  |
| `audit_logs`                                                | id pelaku, hash IP                                                                                   | jejak perubahan              | tidak dihapus otomatis; angka 24 bulan pada Fase 1 [Asumsi] belum diterapkan                 | pemilik, hanya baca                     |
| `content_revisions`                                         | sama dengan isi layanan, proyek, artikel, pengaturan                                                 | memulihkan versi             | 20 versi terakhir; terhapus bersama kontennya                                                | pemilik                                 |
| `rate_limits`                                               | digest jaringan, kontak, atau pelaku                                                                 | batas laju                   | 2 hari                                                                                       | sistem                                  |
| Penyimpanan lokal peramban                                  | isi draf konten; pada proyek dapat memuat nama klien                                                 | cadangan saat sesi habis     | dihapus setelah tersimpan, diabaikan setelah 7 hari; tidak dipakai untuk testimoni dan leads | perangkat pemilik                       |

## Aturan yang ditegakkan kode

- Log audit memuat nama kolom, jumlah baris, dan id. Isi leads dan testimoni tidak disalin ke sana.
- Log aplikasi meredaksi kolom sensitif; job yang gagal hanya menyimpan nama galat.
- Fungsi baca publik membuang catatan izin, bukti, dan nama klien tanpa izin.
- Penghapusan lead bersifat permanen dan tidak melewati Sampah.

## Penerima

| Penerima             | Data yang diterima                                                                    | Lokasi                                                   |
| -------------------- | ------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| Vercel               | seluruh lalu lintas aplikasi, log                                                     | fungsi di Singapura (`sin1`); jaringan tepi global       |
| Neon                 | seluruh basis data                                                                    | Singapura [Asumsi, ditetapkan saat proyek dibuat]        |
| Cloudinary           | berkas media, nama berkas; **tidak** menerima leads                                   | [Belum diketahui, periksa pengaturan akun]               |
| Cloudflare Turnstile | sinyal peramban dan alamat IP pengunjung, diambil langsung oleh widget pada `/kontak` | global [Belum diketahui, periksa dokumentasi Cloudflare] |
| Resend               | alamat email pemilik, jenis layanan, tautan admin; **tidak** menerima isi lead        | [Belum diketahui, periksa pengaturan akun]               |
| Telegram (opsional)  | jenis layanan dan tautan admin                                                        | [Belum diketahui]                                        |

Seluruhnya berada di luar Indonesia. Pernyataan transfer lintas batas harus tercantum pada kebijakan privasi sebelum situs dibuka.

## Permintaan subjek data

| Permintaan                 | Cara memenuhinya                                                                                  |
| -------------------------- | ------------------------------------------------------------------------------------------------- |
| Melihat atau menyalin data | cari di **Leads**, ekspor dengan saringan nama itu saja                                           |
| Menghapus lead             | tombol **Hapus permanen** pada halaman lead; hapus juga berkas CSV yang pernah diunduh            |
| Menarik izin testimoni     | `docs/admin/04-testimoni.md`                                                                      |
| Menghapus dari cadangan    | cadangan Neon berakhir sesuai masa riwayat paketnya [Belum diketahui]; jangan memulihkan barisnya |

## Celah yang diketahui

1. Kata kunci pencarian leads masuk ke query string (lihat threat model).
2. Retensi `audit_logs` belum otomatis, karena tabelnya sengaja tidak dapat dihapus. Perlu keputusan pemilik dan prosedur basis data tersendiri.
3. Masa simpan leads 12 bulan masih asumsi Fase 0.
4. Kebijakan privasi masih draf. Naskahnya sudah menyebut Turnstile, Resend, masa simpan, dan pengukuran tanpa kuki, tetapi belum ditinjau ahli hukum (OA4-14).
