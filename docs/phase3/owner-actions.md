# Daftar Tindakan Pemilik Fase 3

- Status: siap dijalankan; seluruh kode Fase 3 selesai dan menunggu tindakan di bawah untuk dibuktikan pada layanan nyata
- Tanggal: 2026-12-22
- Sumber: brief Fase 3 (bagian 2, 3, P1, P3); plan.md; docs/phase1/owner-actions.md
- Alat: tinjauan meja; Vercel API dan GitHub API (hanya baca)

**Rahasia tidak pernah dikirim lewat percakapan, berkas, atau tangkapan layar.** Masukkan langsung ke Vercel. Bila sebuah rahasia terlanjur tersalin ke tempat lain, anggap bocor dan ganti.

Letak menu Console Cloudinary berasal dari kutipan dokumentasi, bukan dari Console langsung; namanya dapat sedikit berbeda. [Terverifikasi sebagian]

## Urutan ringkas

1. Bagian A: repositori privat, Vercel, Neon.
2. Bagian B dan C: Cloudinary dan variabel lingkungan.
3. Bagian E: deploy preview, akun pemilik, sinkronisasi gambar, uji kontrak. Hasilnya membuka **C1**.
4. Bagian F: skrip tugas pemilik. Hasilnya membuka **C2**.
5. Bagian D dan G: keputusan konten dan peninjauan akhir. Hasilnya membuka **C3**.

## A. Akun dan infrastruktur

| No  | Tindakan                                                                                                                                                                            | Alasan                                                                                                 | Cara memverifikasi                                                      |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------- |
| 1   | Tinjau `docs/phase1/handoff.md`: sisa Fase 1 disusun agen tanpa brief aslinya                                                                                                       | isinya diturunkan dari kriteria keberhasilan, jadi dapat berbeda dari maksud Anda                      | setuju atau sebutkan yang berbeda; dicatat pada decision-log.md         |
| 2   | Ubah repositori `andikaputradev/andika-dev` menjadi privat, lalu aktifkan branch protection pada `main` (wajib pull request, status check `verify` dan `secrets`, tanpa force push) | repositori bersifat publik saat diperiksa 2026-12-22, padahal memuat model ancaman dan register risiko | halaman repositori menampilkan Private; push langsung ke `main` ditolak |
| 3   | Buat proyek Vercel baru untuk repositori ini pada paket Pro, **tanpa** memasang domain andikadev.com                                                                                | situs lama tetap berjalan sampai Fase 4 selesai (runbook 08)                                           | URL preview meminta login Vercel                                        |
| 4   | Buat dua basis data Neon di Singapura: staging dan produksi. Isi `DATABASE_URL` (pooled) dan `DATABASE_URL_UNPOOLED` untuk masing-masing lingkungan                                 | data produksi tidak boleh dapat dijangkau preview                                                      | `/api/health/ready` mengembalikan 200 pada preview                      |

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

Bangkitkan rahasia acak di komputer Anda dengan perintah berikut, **satu kali untuk tiap sel** supaya nilainya berbeda:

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
| `MEDIA_UPLOADS_ENABLED`             | `true`           | `true`          | biasa                               | sakelar darurat (runbook 03)                        |
| `BETTER_AUTH_SECRET`                | acak, unik       | acak, unik      | **rahasia**, tandai Sensitive       | mengenkripsi TOTP dan menandatangani sesi           |
| `BETTER_AUTH_URL`, `SITE_URL`       | alamat produksi  | alamat preview  | biasa                               | asal yang diizinkan dan alamat kanonik              |
| `CRON_SECRET`                       | acak, unik       | acak, unik      | **rahasia**, tandai Sensitive       | rute cron menolak pemanggil lain                    |
| `PREVIEW_TOKEN_SECRET`              | acak, unik       | acak, unik      | **rahasia**, tandai Sensitive       | menandatangani tautan pratinjau                     |

| No  | Verifikasi                                                  | Hasil yang diharapkan                                                                     |
| --- | ----------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| 12  | Buka Settings, Environment Variables; saring per lingkungan | setiap rahasia bernilai berbeda antara Production dan Preview, dan berbeda satu sama lain |
| 13  | Deploy ulang Preview setelah semua variabel terisi          | build sukses; bila ada yang kurang, build gagal dan menyebut nama variabelnya             |
| 14  | Cari `MEDIA_DRIVER` pada daftar variabel                    | tidak ada nilai `fake` di Production maupun Preview                                       |

## D. Keputusan konten

| No  | Keputusan                                                                                                                                                                                                                         | Alasan                                                                                                                                                                               |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 15  | Path publik produk digital, atau produk tidak punya halaman publik                                                                                                                                                                | tidak ada di peta URL Fase 0; agen dilarang mengarang path                                                                                                                           |
| 16  | Setuju bahwa jumlah layanan dapat ditambah                                                                                                                                                                                        | batas satu layanan per kategori sudah dilonggarkan (D3-19)                                                                                                                           |
| 17  | Selesai: `/hwpos` dipertahankan pada alamat yang sama (D3-35)                                                                                                                                                                     | jawaban pemilik 2026-12-23                                                                                                                                                           |
| 35  | Isi paket, harga, dan SEO untuk **Keamanan Siber** dan **Web3**, lalu terbitkan                                                                                                                                                   | keduanya masih draf; tanpa ini redirect dari situs lama berakhir pada 404                                                                                                            |
| 36  | Pastikan kesanggupan yang tertulis di situs lama: tingkat OWASP ASVS yang dapat dikerjakan, dan alat uji smart contract yang benar-benar dipakai                                                                                  | situs lama menandai keduanya belum diverifikasi                                                                                                                                      |
| 37  | HW POS berbayar (D3-36): tentukan model harga (sekali bayar atau langganan; per toko atau per perangkat), angkanya, lisensi, syarat pemakaian, dan apakah pemasangan server termasuk. Isi harga di Produk, HW POS, lalu terbitkan | kolom harga hanya menampung satu angka sekali bayar; model langganan memerlukan migrasi kecil                                                                                        |
| 38  | Periksa nama **HolyWings POS** dan **HW POS** di pangkalan data merek DJKI (PDKI) sebelum menjual, atau pilih nama lain                                                                                                           | Holywings adalah merek hiburan milik HW Group, yang juga memakai singkatan HW dan HWG (hasil pencarian 2026-12-23). Status dan kelas mereknya [Belum diketahui]. Bukan nasihat hukum |
| 39  | Situs lama: tulis di dekat tombol unduh bahwa HW POS berbayar, atau hentikan unduhan sampai syaratnya ada                                                                                                                         | halaman itu menawarkan unduhan tanpa menyebut harga maupun syarat                                                                                                                    |
| 40  | Buang source map dari paket server HW POS sebelum diserahkan ke pembeli                                                                                                                                                           | catatan situs lama: source map di paket itu memuat kode sumber API                                                                                                                   |

Rute situs lama dibaca dari kode repositori `andikaputradev/andikadev` SHA 1618ca1. Kolom padanan adalah usulan. [Inferensi]

| URL lama                                                     | Usulan tujuan                                              |
| ------------------------------------------------------------ | ---------------------------------------------------------- |
| `/layanan`                                                   | `/jasa`                                                    |
| `/layanan/pembuatan-website`                                 | `/jasa/pembuatan-website`                                  |
| `/layanan/pembuatan-aplikasi`                                | `/jasa/pembuatan-aplikasi-android`                         |
| `/layanan/upload-play-store`                                 | `/jasa/upload-play-store`                                  |
| `/layanan/keamanan-siber`                                    | `/jasa/keamanan-siber` (diputuskan, D3-34)                 |
| `/layanan/web3-blockchain`                                   | `/jasa/web3-blockchain` (diputuskan, D3-34)                |
| `/hwpos`                                                     | path sama (diputuskan, D3-35)                              |
| `/hwpos/unduhan/HWPOS-Setup-1.0.0.exe` dan gambar `/hwpos/*` | path sama, berkas identik                                  |
| `/blog/<slug>` (empat artikel)                               | path sama bila artikel dipindahkan                         |
| `/`, `/blog`, `/tentang`, `/kontak`, `/kebijakan-privasi`    | path sama                                                  |
| `/feed.xml`, `/llms.txt`, `/llms-full.txt`                   | belum direncanakan; dibuat ulang atau dihentikan di Fase 4 |
| berkas kunci IndexNow                                        | ikut rencana IndexNow pada docs/phase0/07-seo-teknis.md    |

## E. Pembuktian pada layanan nyata (membuka C1)

Dijalankan **pemilik** dari komputernya: agen tidak boleh memegang rahasia dan sandbox-nya tidak dapat menjangkau Cloudinary. Kirim hanya keluaran teksnya; skrip menyamarkan kunci dan tanda tangan.

18\. Deploy preview, lalu buat akun pemilik mengikuti `docs/runbooks/07-akun-pemilik.md`. Diharapkan: masuk berhasil hanya dengan kata sandi dan kode autentikator.

19\. Cetak rencana transformasi, lalu terapkan. Diharapkan: baris `Siap untuk Strict Transformations: 32` dan kode keluar 0. Bila ada yang tertunda, kirim keluarannya dan **jangan** lanjut ke tindakan 10.

```bash
pnpm media:sync
```

```bash
pnpm media:sync --terapkan
```

20\. Uji kontrak dengan kunci staging. Skrip mengunggah satu gambar uji ke folder `staging`, memeriksanya, lalu menghapusnya.

```bash
CLOUDINARY_LIVE=1 pnpm test:cloudinary-live
```

21\. Aktifkan Strict Transformations (tindakan 10), lalu ulangi tindakan 20 dan buka beberapa gambar di panel.

22\. Setelah deploy produksi: buka Vercel, Settings, Cron Jobs. Diharapkan: lima job terdaftar. Keesokan harinya dasbor menampilkan hasil **berhasil**. Bila paketnya Pro, pertimbangkan `publish-due` tiap lima menit (runbook 06).

23\. Uji pemulihan Neon: buat cabang dari titik waktu satu jam lalu dan bandingkan jumlah baris. Catat lama riwayat yang tersedia pada paket Anda.

## F. Skrip tugas pemilik (membuka C2)

Kerjakan di preview tanpa bantuan dan catat waktunya. Pakai bahan nyata milik Anda; testimoni dan leads rekaan tidak boleh masuk ke basis data preview. Tugas 29 memerlukan lead nyata, jadi baru dapat diuji setelah formulir publik Fase 4 dibuka. Sasaran: tiap tugas selesai paling lama 5 menit. [Asumsi]

| No  | Tugas                                                                       | Panduan                              | Waktu | Hambatan |
| --- | --------------------------------------------------------------------------- | ------------------------------------ | ----- | -------- |
| 24  | Unggah tiga gambar beserta teks alternatif                                  | `docs/admin/01-media.md`             |       |          |
| 25  | Tulis artikel dengan sampul dan satu tautan internal, lalu jadwalkan besok  | `docs/admin/02-artikel.md`           |       |          |
| 26  | Tambah satu paket pada layanan yang ada                                     |                                      |       |          |
| 27  | Tambah testimoni yang izinnya sudah Anda miliki                             | `docs/admin/04-testimoni.md`         |       |          |
| 28  | Ganti slug artikel yang sudah terbit, lalu periksa barisnya di **Redirect** | `docs/admin/03-slug-dan-redirect.md` |       |          |
| 29  | Ekspor leads dengan tiga kolom                                              | `docs/admin/05-leads.md`             |       |          |

Ulangi tugas 25 hanya dengan papan ketik, dan sekali lagi dengan pembaca layar (NVDA di Windows atau TalkBack di Android).

## G. Peninjauan akhir (membuka C3)

| No  | Tindakan                                                                | Alasan                                              |
| --- | ----------------------------------------------------------------------- | --------------------------------------------------- |
| 30  | Baca `docs/security/threat-model.md`, bagian risiko residual            | lima risiko diterima atas nama Anda                 |
| 31  | Putuskan masa simpan leads dan log audit                                | 12 bulan dan 24 bulan masih [Asumsi]                |
| 32  | Putuskan pemantauan galat (Sentry atau log Vercel saja)                 | memengaruhi penerima data dan CSP                   |
| 33  | Impor `docs/phase3/redirect-situs-lama.csv` setelah tindakan 35 selesai | redirect tersimpan sekarang, bekerja setelah Fase 4 |
| 34  | Setujui atau tolak paket tinjauan pada `docs/phase3/tinjauan`           | persetujuan dicatat pada decision-log.md            |
