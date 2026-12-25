# Paket Tinjauan C2: seluruh templat situs publik

- Status: menunggu persetujuan tertulis pemilik
- Tanggal: 2026-12-23
- Sumber: build lokal cabang `claude/jolly-newton-42gf7z`, varian live terindeks dengan basis data uji
- Alat: docs/phase4/verification-log.md bagian 7

URL preview terlindungi belum ada karena repositori ini belum punya proyek Vercel; langkahnya ada di [menyiapkan-preview.md](../menyiapkan-preview.md). Brief meminta pemilik menelusuri situs di perangkat nyata sebelum menyetujui C2; langkah itu baru dapat dilakukan setelah preview ada.

Semua proyek, testimoni, artikel bernomor, dan angka analitik pada gambar adalah data uji, bukan konten atau trafik nyata. Alamat `127.0.0.1:3103` pada kartu berbagi akan menjadi `andikadev.com` di produksi.

## 1. Yang dibangun sejak C1

| Modul        | Isi                                                                                             |
| ------------ | ----------------------------------------------------------------------------------------------- |
| H6           | `/portofolio`, saringan layanan, dan studi kasus; hanya tampil bila ambang tiga proyek tercapai |
| H7           | daftar blog berhalaman, kategori, tag, artikel terkait, RSS                                     |
| H8           | `/testimoni` (ambang lima), `/faq`, `/tentang`, dan halaman kebijakan                           |
| H9           | `/kontak`, Turnstile, leads dengan versi persetujuan, notifikasi lewat antrean                  |
| H10          | pengukuran tanpa kuki, Core Web Vitals, panel `/admin/analitik`                                 |
| H11          | redirect dan 410 dari admin, robots, sitemap bergambar, manifest, IndexNow                      |
| H13 sebagian | kartu berbagi per halaman, ditarik maju karena termasuk syarat C2                               |

## 2. Tangkapan layar

| Halaman                   | 1440 terang                                       | 1440 gelap                                       | 390 terang                                       | 390 gelap                                       |
| ------------------------- | ------------------------------------------------- | ------------------------------------------------ | ------------------------------------------------ | ----------------------------------------------- |
| Portofolio                | [buka](gambar/portofolio-1440-terang.webp)        | [buka](gambar/portofolio-1440-gelap.webp)        | [buka](gambar/portofolio-390-terang.webp)        | [buka](gambar/portofolio-390-gelap.webp)        |
| Studi kasus               | [buka](gambar/studi-kasus-1440-terang.webp)       | [buka](gambar/studi-kasus-1440-gelap.webp)       | [buka](gambar/studi-kasus-390-terang.webp)       | [buka](gambar/studi-kasus-390-gelap.webp)       |
| Daftar blog               | [buka](gambar/blog-1440-terang.webp)              | [buka](gambar/blog-1440-gelap.webp)              | [buka](gambar/blog-390-terang.webp)              | [buka](gambar/blog-390-gelap.webp)              |
| Kategori blog             | [buka](gambar/kategori-1440-terang.webp)          | [buka](gambar/kategori-1440-gelap.webp)          | [buka](gambar/kategori-390-terang.webp)          | [buka](gambar/kategori-390-gelap.webp)          |
| Artikel                   | [buka](gambar/artikel-1440-terang.webp)           | [buka](gambar/artikel-1440-gelap.webp)           | [buka](gambar/artikel-390-terang.webp)           | [buka](gambar/artikel-390-gelap.webp)           |
| Testimoni                 | [buka](gambar/testimoni-1440-terang.webp)         | [buka](gambar/testimoni-1440-gelap.webp)         | [buka](gambar/testimoni-390-terang.webp)         | [buka](gambar/testimoni-390-gelap.webp)         |
| FAQ                       | [buka](gambar/faq-1440-terang.webp)               | [buka](gambar/faq-1440-gelap.webp)               | [buka](gambar/faq-390-terang.webp)               | [buka](gambar/faq-390-gelap.webp)               |
| Tentang                   | [buka](gambar/tentang-1440-terang.webp)           | [buka](gambar/tentang-1440-gelap.webp)           | [buka](gambar/tentang-390-terang.webp)           | [buka](gambar/tentang-390-gelap.webp)           |
| Kebijakan privasi         | [buka](gambar/kebijakan-privasi-1440-terang.webp) | [buka](gambar/kebijakan-privasi-1440-gelap.webp) | [buka](gambar/kebijakan-privasi-390-terang.webp) | [buka](gambar/kebijakan-privasi-390-gelap.webp) |
| Kontak                    | [buka](gambar/kontak-1440-terang.webp)            | [buka](gambar/kontak-1440-gelap.webp)            | [buka](gambar/kontak-390-terang.webp)            | [buka](gambar/kontak-390-gelap.webp)            |
| Terima kasih              | [buka](gambar/terima-kasih-1440-terang.webp)      | [buka](gambar/terima-kasih-1440-gelap.webp)      | [buka](gambar/terima-kasih-390-terang.webp)      | [buka](gambar/terima-kasih-390-gelap.webp)      |
| Alamat yang dihapus (410) | [buka](gambar/sudah-dihapus-1440-terang.webp)     | [buka](gambar/sudah-dihapus-1440-gelap.webp)     | [buka](gambar/sudah-dihapus-390-terang.webp)     | [buka](gambar/sudah-dihapus-390-gelap.webp)     |

- Kartu berbagi: [empat contoh](gambar/kartu-berbagi.webp)
- Admin: [panel analitik](gambar/admin-analitik-1440-terang.webp), [dasbor dengan status notifikasi](gambar/admin-dasbor-1440-terang.webp)
- Beranda, layanan, dan harga ada pada [paket C1](../tinjauan-c1/README.md).

## 3. Rekaman

- [Formulir kontak: galat, perbaikan, lalu terkirim](rekaman/formulir-kontak.webm) (390 piksel, pemeriksaan bot tiruan)
- [Portofolio disaring sampai studi kasus](rekaman/portofolio-saring-studi-kasus.webm)
- [Blog: kategori, halaman 2, artikel](rekaman/blog-kategori-artikel.webm) (390 piksel)
- [Slug diganti di admin, alamat lama dialihkan 301](rekaman/ganti-slug-redirect-301.webm)

## 4. Hasil

| Pemeriksaan                      | Hasil                                                                          |
| -------------------------------- | ------------------------------------------------------------------------------ |
| Tes unit, komponen, integrasi    | 1.001 lulus                                                                    |
| Tes ujung ke ujung               | 130 lulus: 80 publik, 50 admin                                                 |
| Audit SEO terindeks dan nonaktif | 0 masalah pada keduanya                                                        |
| axe dua tema dan pelanggaran CSP | 0                                                                              |
| Tautan internal pada 19 halaman  | 393 diklik, semuanya menuju halaman yang benar                                 |
| Lighthouse seluler, 11 templat   | performa 0,94 sampai 1,00; aksesibilitas, praktik terbaik, dan SEO 1,00        |
| LCP                              | sembilan templat di bawah 1 detik; **dua templat bergambar di atas 2,5 detik** |
| JavaScript awal                  | 163,1 sampai 167,8 KB dari batas 170 KB                                        |

Dua cacat baru ketahuan saat rekaman ditinjau, lalu diperbaiki: saringan portofolio yang tidak mengganti daftar, dan alamat lama yang memberi 404 pada kunjungan pertama.

## 5. Yang belum lulus atau belum terbukti

- **LCP dua templat bergambar melewati 2,5 detik di lab:** artikel 2,71 sampai 3,11 dan portofolio 2,85 sampai 3,00 detik pada simulasi, sekitar 2,6 detik pada pembatasan terapan.
- **Koreksi laporan C1:** angka 1,7 detik untuk artikel pada C1 mencatat gambar buram pengganti. Gambar aslinya sama lambatnya saat itu.
- **Belum pernah dipanggil sungguhan:** Resend, Telegram, IndexNow, dan Cloudinary. Turnstile diuji di CI hanya dengan kunci uji resmi Cloudflare.
- **Belum diperiksa:** Firefox, Safari, ponsel nyata, dan pembaca layar.

## 6. Keputusan yang perlu ditinjau

| Keputusan                         | Pilihan sekarang                                                       | Alternatif                                                                             |
| --------------------------------- | ---------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| Formulir dan notifikasi (ADR-033) | lead disimpan dulu, email dikirim lewat antrean dan diulang bila gagal | kirim langsung; lead tetap ada, tetapi email yang gagal hilang                         |
| Isi email notifikasi (ADR-033)    | hanya jenis layanan dan tautan admin                                   | sertakan nama dan nomor; lebih praktis, tetapi data pribadi tersalin ke penyedia email |
| Pengukuran (ADR-034)              | hitungan harian tanpa kuki dan tanpa pengenal                          | GA4; memerlukan spanduk persetujuan                                                    |
| Redirect (ADR-035)                | berlaku paling lama sekitar 10 detik setelah disimpan                  | aturan pada konfigurasi; setiap perubahan perlu deploy                                 |
| IndexNow (ADR-036)                | dicocokkan dengan sitemap tiap 15 menit                                | kirim saat menyimpan; suntingan beruntun mengirim berkali-kali                         |
| Kartu berbagi (ADR-037)           | dibuat otomatis dari judul                                             | gambar manual untuk setiap halaman                                                     |
| Masa simpan (D4-48)               | lead 12 bulan, digest jaringan 30 hari, angka pengukuran 25 bulan      | angka lain sesuai kebutuhan pemilik                                                    |

## 7. Penyimpangan dari brief

- IndexNow dikirim berkala, bukan tepat saat terbit.
- Kartu berbagi dilayani satu rute, bukan berkas `opengraph-image.tsx` per halaman.
- Staging tidak diisi artikel contoh, karena brief melarang artikel fiktif.
- Seluruh modul berada pada satu cabang dan satu PR.
- Dua cron berjalan tiap 5 dan 15 menit, sehingga memerlukan paket Vercel Pro (OA4-18).

## 8. Pertanyaan untuk pemilik

1. Apakah tampilan dan naskah pada gambar disetujui, atau bagian mana yang diubah?
2. Apakah ADR-033 sampai ADR-037 disetujui?
3. Apakah masa simpan lead 12 bulan sesuai kebutuhan usaha?
4. Kapan proyek Vercel dan basis data preview dapat dibuat (OA4-04), supaya penelusuran di ponsel bisa dilakukan?
