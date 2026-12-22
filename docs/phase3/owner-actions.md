# Daftar Tindakan Pemilik Fase 3

- Status: siap dijalankan; tindakan 1 sampai 4 menahan dimulainya P1, sisanya menahan C1
- Tanggal: 2026-12-22
- Sumber: brief Fase 3 (bagian 2, 3, P1, P3); plan.md; docs/phase1/owner-actions.md
- Alat: tinjauan meja; Vercel API dan GitHub API (hanya baca)

**Rahasia tidak pernah dikirim lewat percakapan, berkas, atau tangkapan layar.** Masukkan langsung ke Vercel. Bila sebuah rahasia terlanjur tersalin ke tempat lain, anggap bocor dan ganti.

Letak menu Console Cloudinary berasal dari kutipan dokumentasi, bukan dari Console langsung; namanya dapat sedikit berbeda. [Terverifikasi sebagian]

## A. Menahan dimulainya P1

| No  | Tindakan                                                                                                                                                                            | Alasan                                                                                                                      | Cara memverifikasi                                                      |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| 1   | Pilih jalur penutupan Fase 1: agen menyusun dari plan.md bagian 2 (F1-0 sampai F1-5), kirim brief M5 sampai M13, atau dorong hasil Fase 1 yang sudah ada di tempat lain             | login TOTP, `requireOwner`, CSP, dan UI FAQ belum ada; semua mutasi Fase 3 bergantung padanya                               | jawaban di percakapan, dicatat pada decision-log.md                     |
| 2   | Ubah repositori `andikaputradev/andika-dev` menjadi privat, lalu aktifkan branch protection pada `main` (wajib pull request, status check `verify` dan `secrets`, tanpa force push) | saat ini publik dan tanpa perlindungan, padahal memuat model ancaman dan register risiko; tindakan 2 Fase 1 belum dilakukan | halaman repositori menampilkan Private; push langsung ke `main` ditolak |
| 3   | Tentukan hubungan dengan situs lama: andikadev.com kini dilayani proyek Vercel `andikadev` dari repositori `andikaputradev/andikadev`                                               | peta URL berbeda; pemindahan tanpa redirect mematikan halaman yang sudah terindeks                                          | keputusan tercatat; peta redirect (bagian D) diisi                      |
| 4   | Selesaikan tindakan 4 sampai 6 Fase 1: proyek Vercel Pro untuk repositori ini, Neon staging dan produksi, variabel dasar                                                            | repositori ini belum punya proyek Vercel; checkpoint memerlukan preview terlindungi                                         | URL preview meminta login Vercel; `/api/health/ready` mengembalikan 200 |

## B. Cloudinary (menahan C1)

| No  | Tindakan                                                                                                                                                    | Alasan                                                                                                                                          | Cara memverifikasi                                                                                               |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| 5   | Buat akun Cloudinary paket Free atas nama usaha, lalu aktifkan 2FA                                                                                          | akun ini menguasai seluruh gambar situs                                                                                                         | keluar lalu masuk kembali: kode kedua diminta                                                                    |
| 6   | Periksa Settings, Account, Usage limits: catat batas ukuran gambar, megapiksel, dan kredit                                                                  | brief memakai 10 MB; rencana memakai 25 megapiksel; keduanya dari sumber yang belum dibuka langsung                                             | kirim ketiga angka (bukan rahasia) ke percakapan                                                                 |
| 7   | Pastikan mode folder adalah dynamic folder                                                                                                                  | kode memakai `asset_folder` dan `display_name`                                                                                                  | unggah satu gambar uji lewat Console; folder dapat dipindah tanpa mengubah `public_id`. Hapus gambar uji itu     |
| 8   | Buat dua kunci API di Settings, API Keys: satu untuk preview dan staging, satu untuk produksi; beri nama jelas; nonaktifkan kunci bawaan bila tidak dipakai | rotasi satu lingkungan tidak menghentikan yang lain. Kunci tetap menjangkau seluruh aset karena paket Free hanya punya satu product environment | daftar kunci menampilkan dua kunci aktif dengan nama berbeda                                                     |
| 9   | Hapus atau nonaktifkan semua upload preset bermode Unsigned                                                                                                 | siapa pun yang tahu cloud name dapat mengunggah lewat preset tersebut                                                                           | daftar upload preset tidak memuat mode Unsigned                                                                  |
| 10  | Aktifkan Strict Transformations dan Restricted media types di Settings, Security, **setelah** skrip sinkronisasi transformasi dijalankan di staging         | mencegah pihak lain membuat varian yang menghabiskan kuota; bila diaktifkan sebelum sinkronisasi, semua gambar gagal tampil                     | URL dengan transformasi bebas (misalnya `w_123`) ditolak dengan galat, bukan gambar; URL dari situs tetap tampil |
| 11  | Aktifkan peringatan kuota lewat email bila tersedia                                                                                                         | batas Free bersifat lunak, tetapi akun dapat dinonaktifkan bila terus terlampaui                                                                | pengaturan notifikasi menampilkan peringatan aktif                                                               |

## C. Variabel lingkungan di Vercel

Isi setelah P1 digabung; sebelum itu variabel belum dibaca kode. Bangkitkan rahasia acak di komputer Anda dengan perintah berikut, **satu kali untuk tiap sel** supaya nilainya berbeda:

```bash
openssl rand -base64 48
```

| Variabel                            | Production       | Preview         | Sifat                               | Alasan                                              |
| ----------------------------------- | ---------------- | --------------- | ----------------------------------- | --------------------------------------------------- |
| `CLOUDINARY_CLOUD_NAME`             | cloud name       | sama            | publik                              | alamat akun                                         |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | cloud name       | sama            | publik, masuk bundel klien          | pembangun URL gambar                                |
| `CLOUDINARY_API_KEY`                | kunci produksi   | kunci staging   | bukan rahasia, tetap jangan disebar | dikirim ke peramban saat unggah bertanda tangan     |
| `CLOUDINARY_API_SECRET`             | rahasia produksi | rahasia staging | **rahasia**, tandai Sensitive       | menandatangani unggahan dan menghapus aset          |
| `CLOUDINARY_ROOT_FOLDER`            | `andikadev`      | `andikadev`     | biasa                               | awalan `public_id`                                  |
| `MEDIA_DRIVER`                      | `cloudinary`     | `cloudinary`    | biasa                               | `fake` ditolak validasi env di preview dan produksi |
| `MEDIA_VIDEO_ENABLED`               | `false`          | `false`         | biasa                               | video cepat menghabiskan kuota                      |
| `CRON_SECRET`                       | acak, unik       | acak, unik      | **rahasia**, tandai Sensitive       | rute cron menolak pemanggil lain                    |
| `PREVIEW_TOKEN_SECRET`              | acak, unik       | acak, unik      | **rahasia**, tandai Sensitive       | menandatangani tautan pratinjau                     |

| No  | Verifikasi                                                  | Hasil yang diharapkan                                                         |
| --- | ----------------------------------------------------------- | ----------------------------------------------------------------------------- |
| 12  | Buka Settings, Environment Variables; saring per lingkungan | tiga rahasia bernilai berbeda antara Production dan Preview                   |
| 13  | Deploy ulang Preview setelah semua variabel terisi          | build sukses; bila ada yang kurang, build gagal dan menyebut nama variabelnya |
| 14  | Cari `MEDIA_DRIVER` pada daftar variabel                    | tidak ada nilai `fake` di Production maupun Preview                           |

## D. Keputusan konten

| No  | Keputusan                                                          | Alasan                                                     |
| --- | ------------------------------------------------------------------ | ---------------------------------------------------------- |
| 15  | Path publik produk digital, atau produk tidak punya halaman publik | tidak ada di peta URL Fase 0; agen dilarang mengarang path |
| 16  | Jumlah layanan tetap empat atau dapat ditambah                     | database kini membatasi satu layanan aktif per kategori    |
| 17  | Tujuan redirect untuk URL situs lama yang tidak punya padanan      | lihat tabel berikut                                        |

Rute situs lama dibaca dari kode repositori `andikaputradev/andikadev` SHA 1618ca1. Kolom padanan adalah usulan. [Inferensi]

| URL lama                                                  | Usulan tujuan                      |
| --------------------------------------------------------- | ---------------------------------- |
| `/layanan`                                                | `/jasa`                            |
| `/layanan/pembuatan-website`                              | `/jasa/pembuatan-website`          |
| `/layanan/pembuatan-aplikasi`                             | `/jasa/pembuatan-aplikasi-android` |
| `/layanan/upload-play-store`                              | `/jasa/upload-play-store`          |
| `/layanan/keamanan-siber`                                 | belum ada padanan, putuskan        |
| `/layanan/web3-blockchain`                                | belum ada padanan, putuskan        |
| `/hwpos`                                                  | belum ada padanan, putuskan        |
| `/blog/<slug>` (empat artikel)                            | path sama bila artikel dipindahkan |
| `/`, `/blog`, `/tentang`, `/kontak`, `/kebijakan-privasi` | path sama                          |

## E. Yang akan diminta saat C1

Uji kontrak langsung (`pnpm test:cloudinary-live`) dijalankan **pemilik** dari komputernya dengan kunci staging, karena agen tidak boleh memegang rahasia dan tidak dapat menjangkau Cloudinary. Yang dikirim ke percakapan hanya keluaran teksnya; skrip akan menyamarkan kunci dan tanda tangan.
