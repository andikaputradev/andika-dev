# Model Ancaman Situs, Panel Admin, dan Media

- Status: berlaku untuk kode Fase 3; bagian Cloudinary nyata [Belum diketahui] sampai uji kontrak dijalankan pemilik
- Tanggal: 2026-12-23
- Sumber: kode pada `src/server`, `src/proxy.ts`, `src/lib/media`; ADR 017 sampai 027; brief Fase 3
- Alat: STRIDE; LINDDUN untuk data leads

Dokumen ini melanjutkan `docs/phase1/threat-model.md`. Ancaman rantai pasok dan akun penyedia tetap dibahas di sana.

## Ruang lingkup dan aset

| Aset                                  | Mengapa bernilai                                         |
| ------------------------------------- | -------------------------------------------------------- |
| Sesi pemilik, rahasia TOTP            | memberi kendali penuh atas isi situs                     |
| `CLOUDINARY_API_SECRET`               | menandatangani, menimpa, dan menghapus seluruh aset akun |
| `CRON_SECRET`, `PREVIEW_TOKEN_SECRET` | memicu job; membuka konten draf; mengunduh ekspor leads  |
| Data leads                            | data pribadi calon klien                                 |
| Bukti testimoni                       | data pribadi pihak ketiga pada tangkapan layar           |
| Integritas konten                     | harga, klaim, dan testimoni yang salah merugikan usaha   |
| Kuota Cloudinary                      | habisnya kuota menghentikan gambar di seluruh situs      |

## Alur unggah dan batas kepercayaan

```
Peramban pemilik            Next.js (Vercel)                 Cloudinary
  | 1 minta niat (sesi) --->|  requireOwner, batas laju        |
  |                         |  simpan niat: public_id, sesi    |
  |<-- 2 tanda tangan ------|  SHA-256, berlaku singkat        |
  | 3 berkas + tanda tangan ----------------------------------->|
  |<-- 4 hasil unggah ------------------------------------------|
  | 5 daftarkan niat ------>|  6 baca ulang aset (Admin API) ->|
  |                         |<- metadata otoritatif -----------|
  |<-- 7 media ------------ |  simpan, audit, niat habis       |
```

Batas kepercayaan: peramban ke Vercel, peramban ke Cloudinary, Vercel ke Cloudinary, Vercel ke Neon. Semua data dari peramban pada langkah 5 dianggap tidak tepercaya; hanya `intentId` dan teks deskriptif yang dipakai.

## STRIDE jalur unggah

| Ancaman                           | Skenario                                                            | Kontrol dan letaknya                                                                                                                                                 | Bukti                                                       | Residual                             |
| --------------------------------- | ------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- | ------------------------------------ |
| **S** Penipuan niat               | pihak lain meminta tanda tangan, atau memakai niat milik sesi lain  | `requireOwner` pada `defineAction`; niat terikat pada pengguna, sesi, dan `public_id`; berlaku 15 menit; sekali pakai lewat pembaruan bersyarat                      | `tests/integration/media.test.ts`                           | rendah                               |
| **T** Manipulasi registrasi       | peramban mengirim ukuran, format, atau `public_id` palsu            | metadata dibaca ulang dari Admin API; ketidakcocokan menghapus aset dan menandai niat gagal; seluruh parameter unggah termasuk `overwrite=false` ikut ditandatangani | `tests/integration/media.test.ts`, `media-storage.test.ts`  | rendah                               |
| **T** Menimpa aset lain           | memakai `public_id` aset yang ada                                   | `public_id` dibuat server dengan nanoid 6; `overwrite=false`; `assertPublicIdInEnv` menolak awalan lingkungan lain                                                   | `src/lib/media/media.test.ts`                               | rendah                               |
| **R** Penyangkalan                | pemilik atau penyusup menyangkal unggahan, penghapusan, atau ekspor | entri audit ditulis dalam transaksi yang sama; mutasi tanpa audit dibatalkan; pemicu basis data menolak ubah, hapus, dan truncate pada `audit_logs`                  | `tests/integration/schema.test.ts`, `define-action.test.ts` | rendah                               |
| **I** Kebocoran lewat URL         | alamat gambar draf atau bukti testimoni ditebak                     | nama berkas memuat nanoid; daftar aset tidak publik; bukti testimoni tidak pernah masuk keluaran `toPublicContent`; daftar periksa redaksi mengunci tombol unggah    | `tests/integration/content.test.ts`, `uploader.test.tsx`    | **sedang**                           |
| **I** Rahasia di klien atau log   | API secret masuk bundel atau log                                    | modul `server-only`; `check:bundle` memindai bundel; aturan gitleaks khusus; redaksi pino                                                                            | `pnpm check:bundle`, `security.yml`                         | rendah                               |
| **D** Penyalahgunaan transformasi | permintaan `w_1`, `w_2`, dan seterusnya menghabiskan kredit         | hanya 32 transformasi bernama; Strict Transformations menolak sisanya                                                                                                | kode teruji; **pengaturan akun [Belum diketahui]**          | **tinggi sampai diaktifkan pemilik** |
| **D** Biaya unggahan              | sesi curian mengunggah ribuan berkas                                | 60 per jam dan 100 per hari; 10 MB; 25 megapiksel; video nonaktif; sakelar `MEDIA_UPLOADS_ENABLED`; meteran 70 dan 90 persen                                         | `tests/integration/media.test.ts`                           | sedang                               |
| **E** XSS dari editor             | dokumen Tiptap memuat `javascript:` atau atribut peristiwa          | tidak ada HTML yang disimpan; skema zod memvalidasi ulang dokumen di server; renderer membangun elemen React dan memeriksa `href` sekali lagi; CSP nonce di admin    | korpus XSS dan tes properti pada `src/features/content`     | rendah                               |
| **E** Berkas berbahaya            | SVG atau HTML menyamar sebagai gambar                               | SVG ditolak; `allowed_formats` ditandatangani; format otoritatif dibaca dari Cloudinary; aset dikirim dari domain Cloudinary, bukan domain situs                     | `media-storage.test.ts`                                     | rendah                               |

## Permukaan admin lain

| Ancaman                             | Kontrol                                                                                                                                      | Residual                                                           |
| ----------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| Tebakan kata sandi atau kode TOTP   | 10 percobaan per 15 menit per alamat; kunci setelah 5 kode salah selama 15 menit; pesan galat seragam; kata sandi minimal 14 karakter        | alamat jaringan berganti-ganti dapat melewati batas per alamat     |
| Sesi curian                         | cookie HttpOnly, Secure pada https, SameSite=Lax; berakhir 12 jam tanpa perpanjangan; ganti kata sandi mencabut sesi lain                    | perangkat pemilik yang terinfeksi tetap di luar jangkauan aplikasi |
| CSRF                                | Server Action memeriksa Origin; cookie SameSite=Lax; ekspor memakai token HMAC berumur pendek                                                | rendah                                                             |
| Clickjacking                        | `frame-ancestors 'none'` kecuali rute pratinjau yang mengizinkan `'self'`                                                                    | rendah                                                             |
| Melewati lapisan layanan            | `dependency-cruiser` melarang UI admin dan handler menyentuh repository atau basis data; tipe `WriteTx` hanya tersedia di dalam `uow.mutate` | rendah                                                             |
| Menimpa perubahan orang lain        | kunci optimistis kolom `version` diperiksa di dalam klausa `where`                                                                           | rendah                                                             |
| Redirect terbuka                    | daftar host tujuan; awalan terlarang; penolakan putaran                                                                                      | rendah                                                             |
| Rumus pada CSV ekspor               | sel yang diawali karakter rumus diberi tanda kutip                                                                                           | rendah                                                             |
| Pemicu cron palsu                   | token bearer dibandingkan dalam waktu tetap; job idempoten                                                                                   | rendah                                                             |
| Tautan pratinjau tersebar           | token HMAC, 15 menit, terikat pada satu path                                                                                                 | siapa pun yang memegang tautan dapat membukanya selama 15 menit    |
| Penyimpanan palsu aktif di produksi | validasi env menolak `MEDIA_DRIVER=fake` pada preview dan produksi; rute uji mengembalikan 404                                               | rendah                                                             |

## Halaman publik (Fase 4, sampai C2)

Penilaian memakai matriks kemungkinan dikali dampak: rendah, sedang, tinggi. Formulir, pengukuran, dan pengalihan dinilai pada bagian berikutnya.

| Ancaman                                     | Risiko awal | Kontrol dan bukti                                                                                                                      | Residual                                                                        |
| ------------------------------------------- | ----------- | -------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| Draf masuk ke cache bersama                 | tinggi      | `draftMode` melewati cache; respons `private, no-store`; e2e mengirim tiga permintaan anonim setelah pratinjau dibuka dan semuanya 404 | rendah                                                                          |
| Tautan pratinjau dipakai untuk halaman lain | sedang      | token terikat jalur dan diperiksa ulang pada setiap pembacaan; token diubah 401, kedaluwarsa 410                                       | pemegang tautan dapat membuka satu halaman selama 15 menit                      |
| Pengalihan terbuka lewat `/api/draft`       | sedang      | tujuan hanya dari jalur di dalam token; parameter lain diabaikan                                                                       | rendah                                                                          |
| Skrip tersisip lewat JSON-LD                | sedang      | `<`, `>`, `&`, U+2028, dan U+2029 diloloskan sebelum disisipkan                                                                        | rendah                                                                          |
| Tautan berbahaya pada isi                   | sedang      | skema tautan diperiksa server dan perender; tautan luar memakai `noopener noreferrer`                                                  | rendah                                                                          |
| Banjir alamat asing menulis hasil ISR       | sedang      | hanya jalur huruf, angka, dan tanda hubung yang diproses proxy; tiap 404 di-cache 300 detik                                            | biaya tulis naik saat dipindai; perlu aturan laju pada firewall Vercel (Fase 6) |
| Halaman staging terindeks                   | sedang      | robots menutup semua, setiap halaman `noindex`, diuji audit mode nonaktif                                                              | rendah; preview tetap perlu Deployment Protection                               |

## Formulir kontak, pengukuran, dan pengalihan (Fase 4, H9 sampai H11)

Batas kepercayaan: peramban pengunjung (tidak dipercaya), fungsi Vercel, Neon, Cloudflare siteverify, Resend, Telegram, dan endpoint IndexNow.

| Ancaman                                          | Risiko awal | Kontrol dan bukti                                                                                                                                                      | Residual                                                                               |
| ------------------------------------------------ | ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| **S** Kiriman otomatis                           | tinggi      | token formulir bertanda tangan, jeda minimal 3 detik, isian jebakan, Turnstile, 5 kiriman per jaringan per jam; diuji dengan penyedia tiruan dan kunci uji resmi di CI | layanan pengisi manual tetap lolos; efektivitas Turnstile nyata [Belum diketahui]      |
| **S** Token Turnstile dipakai ulang              | sedang      | siteverify menolak token kedua; kunci idempoten hanya untuk percobaan ulang yang sama                                                                                  | rendah                                                                                 |
| **T** Isian berbahaya tampil di admin atau email | sedang      | validasi server; React meloloskan teks; email hanya memuat jenis layanan dan tautan admin                                                                              | rendah                                                                                 |
| **R** Pengirim menyangkal persetujuan            | sedang      | waktu dan versi persetujuan disimpan; riwayat kebijakan tidak dipangkas                                                                                                | tidak membuktikan identitas pengirim                                                   |
| **I** Data lead bocor lewat notifikasi atau log  | tinggi      | notifikasi tanpa nama, nomor, atau pesan; alasan gagal tanpa isi kiriman; log diredaksi                                                                                | pemilik membuka tautan admin di perangkat bersama                                      |
| **I** Mencari tahu apakah nomor pernah mengirim  | rendah      | batas laju dan gangguan memberi pesan yang sama                                                                                                                        | rendah                                                                                 |
| **I** Alamat jaringan dipulihkan dari digest     | sedang      | HMAC dengan rahasia dan tanggal; dikosongkan setelah 30 hari                                                                                                           | tergolong pseudonim, bukan anonim; kebocoran rahasia membuka kemungkinan menebak ulang |
| **D** Pengiriman email menghabiskan kuota        | sedang      | antrean dibatasi 10 per putaran, jeda sampai 6 jam, berhenti setelah 8 percobaan                                                                                       | kuota Resend tetap perlu dipantau                                                      |
| **D** Banjir `/api/events`                       | sedang      | kiriman asal sama, 2 KB, daftar kejadian tertutup, 60 per menit per jaringan, baris hanya untuk halaman terdaftar                                                      | angka dapat dinaikkan sengaja dari banyak jaringan                                     |
| **D** Basis data lambat menahan semua halaman    | sedang      | proxy menunggu paling lama 1,5 detik pada pemuatan pertama dan 0,3 detik pada pembaruan, lalu meneruskan                                                               | alamat lama memberi 404 selama gangguan                                                |
| **E** Pengalihan terbuka                         | sedang      | tujuan hanya dari basis data; daftar host tujuan; parameter hanya dibawa ke tujuan internal                                                                            | akun admin yang diambil alih                                                           |
| **E** Skrip pihak ketiga pada `/kontak`          | sedang      | CSP nonce hanya pada rute ini; `challenges.cloudflare.com` satu-satunya host tambahan                                                                                  | kepercayaan pada Cloudflare                                                            |
| **I** Draf terkirim ke IndexNow                  | sedang      | sumbernya hanya sitemap; diuji dengan draf dan halaman `noindex`                                                                                                       | rendah                                                                                 |
| **T** Gambar bermerek palsu                      | rendah      | rute kartu tidak menerima teks dari alamat; jalur asing 404                                                                                                            | rendah                                                                                 |

Belum ada uji penetrasi, dan tidak satu pun layanan luar di atas pernah dipanggil sungguhan dari repositori ini.

## Privasi (LINDDUN, data leads)

| Kategori            | Temuan                                                                                                                        | Penanganan                                                                                                                                        |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Keteridentifikasian | alamat IP hanya disimpan sebagai hash                                                                                         | hash bergaram rahasia aplikasi                                                                                                                    |
| Kebocoran           | **pencarian leads menaruh nama atau nomor pada query string**, sehingga dapat muncul di riwayat peramban dan log akses Vercel | diterima untuk saat ini: rute admin memakai `Referrer-Policy` dan `noindex`; rekomendasi pindah ke pencarian lewat POST sebelum data nyata banyak |
| Kebocoran           | berkas ekspor berada di luar kendali sistem                                                                                   | dialog mengingatkan; kolom bawaan dibatasi; jumlah baris dan kolom dicatat                                                                        |
| Ketidaksadaran      | isi kebijakan privasi                                                                                                         | Fase 4                                                                                                                                            |
| Ketidakpatuhan      | retensi 12 bulan masih [Asumsi]                                                                                               | keputusan pemilik; verifikasi ahli hukum                                                                                                          |

## Risiko residual menurut urutan

1. **Strict Transformations belum terbukti aktif.** Sampai pemilik mengaktifkannya, siapa pun yang tahu cloud name dapat menghabiskan kuota.
2. **Satu product environment pada paket Free.** Kunci preview yang bocor dapat menghapus aset produksi. Pemisahan awalan hanya dijaga kode.
3. **Alamat gambar bersifat publik dan permanen.** Gambar bukti yang tidak diredaksi tetap dapat dibuka oleh siapa pun yang punya alamatnya.
4. **Satu akun pemilik.** Tidak ada pemisahan tugas; kompromi perangkat pemilik berarti kompromi panel.
5. **Pemantauan galat (Sentry) belum dipasang**; deteksi bergantung pada log Vercel dan dasbor.

Tidak ada klaim aman penuh. Uji penetrasi independen belum dilakukan.
