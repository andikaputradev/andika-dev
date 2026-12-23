# Inventaris Data Pribadi Panel Admin dan Media

- Status: berlaku untuk kode Fase 3
- Tanggal: 2026-12-22
- Sumber: `src/server/db/schema`, `src/server/services`; docs/phase1/data-inventory.md
- Alat: tinjauan skema dan kode

Melengkapi `docs/phase1/data-inventory.md`. Kewajiban menurut UU Nomor 27 Tahun 2022 perlu diverifikasi ahli hukum; ini bukan nasihat hukum.

## Tabel dan kolom

| Data                                                        | Data pribadi                                                                       | Tujuan                       | Retensi dan mekanisme                                                                        | Akses                                   |
| ----------------------------------------------------------- | ---------------------------------------------------------------------------------- | ---------------------------- | -------------------------------------------------------------------------------------------- | --------------------------------------- |
| `leads`                                                     | nama, WhatsApp, email, pesan, UTM, hash IP                                         | membalas dan menindaklanjuti | `retain_until`, 12 bulan [Asumsi]; dihapus job `retention-leads` tiap hari                   | pemilik                                 |
| `lead_notes`                                                | dapat memuat data pribadi yang diketik pemilik                                     | riwayat tindak lanjut        | terhapus bersama lead                                                                        | pemilik                                 |
| `testimonials`                                              | nama, peran, organisasi, kutipan                                                   | testimoni berizin            | sampai izin ditarik atau dihapus permanen                                                    | publik bila terbit                      |
| `testimonials`: tanggal, cakupan, catatan izin, arsip bukti | dapat memuat identitas                                                             | pembuktian persetujuan       | sama dengan testimoninya                                                                     | pemilik saja                            |
| `portfolio_projects`: nama klien, izin, catatan izin        | nama klien                                                                         | portofolio berizin           | sampai izin ditarik                                                                          | nama hanya tampil bila izinnya tercatat |
| `media`: berkas, keterangan, kredit                         | wajah, nama, atau percakapan pada gambar                                           | konten situs dan bukti       | 30 hari di Sampah, lalu dihapus dari basis data dan Cloudinary                               | **alamat gambar publik**                |
| `media_upload_intents`                                      | id pengguna dan sesi pemilik                                                       | mengikat izin unggah         | 1 hari bila gagal, 30 hari bila selesai                                                      | sistem                                  |
| `users`, `sessions`, `accounts`, `two_factors`              | email, hash kata sandi, rahasia TOTP terenkripsi, alamat IP dan agen peramban sesi | masuk pemilik                | sesi 12 jam; akun selama dipakai                                                             | sistem                                  |
| `audit_logs`                                                | id pelaku, hash IP                                                                 | jejak perubahan              | tidak dihapus otomatis; angka 24 bulan pada Fase 1 [Asumsi] belum diterapkan                 | pemilik, hanya baca                     |
| `content_revisions`                                         | sama dengan isi layanan, proyek, artikel, pengaturan                               | memulihkan versi             | 20 versi terakhir; terhapus bersama kontennya                                                | pemilik                                 |
| `rate_limits`                                               | hash pelaku atau alamat                                                            | batas laju                   | 2 hari                                                                                       | sistem                                  |
| Penyimpanan lokal peramban                                  | isi draf konten; pada proyek dapat memuat nama klien                               | cadangan saat sesi habis     | dihapus setelah tersimpan, diabaikan setelah 7 hari; tidak dipakai untuk testimoni dan leads | perangkat pemilik                       |

## Aturan yang ditegakkan kode

- Log audit memuat nama kolom, jumlah baris, dan id. Isi leads dan testimoni tidak disalin ke sana.
- Log aplikasi meredaksi kolom sensitif; job yang gagal hanya menyimpan nama galat.
- Fungsi baca publik membuang catatan izin, bukti, dan nama klien tanpa izin.
- Penghapusan lead bersifat permanen dan tidak melewati Sampah.

## Penerima

| Penerima   | Data yang diterima                                  | Lokasi                                             |
| ---------- | --------------------------------------------------- | -------------------------------------------------- |
| Vercel     | seluruh lalu lintas aplikasi, log                   | fungsi di Singapura (`sin1`); jaringan tepi global |
| Neon       | seluruh basis data                                  | Singapura [Asumsi, ditetapkan saat proyek dibuat]  |
| Cloudinary | berkas media, nama berkas; **tidak** menerima leads | [Belum diketahui, periksa pengaturan akun]         |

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
