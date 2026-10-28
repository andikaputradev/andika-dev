# Pertanyaan Terbuka

- Status: siap disetujui
- Tanggal: 2026-10-25
- Sumber: brief Fase 0 (WP1); https://support.google.com/googleplay/android-developer/answer/14151465 (diakses 2026-10-25); 02-kompetitor.md
- Alat: tinjauan meja

## Jawaban pemilik (2026-10-26)

1. Harga akhir mengikuti usulan 05-penawaran.md. **Disetujui.**
2. Jumlah proyek: pemilik menyatakan lebih dari 50; tiga dikirim lebih dulu (Media Pembelajaran Jarkom, Fake GPS, Akademi Crypto), sisanya ditambah manual oleh pemilik. Angka tetap dimatikan sampai terverifikasi.
3. Pemilik mengizinkan pembuatan studi kasus sekarang (untuk tiga proyek yang dikirim). Bentuk izin tertulis klien dan kepemilikan proyek belum diketahui.
4. Pemilik menyatakan testimoni sudah ada dan meminta testimoni dummy sebagai pengganti sementara. **Permintaan dummy tidak dijalankan** (larangan testimoni fiktif pada brief; ADR-009 di docs/phase1). Testimoni nyata dimasukkan saat dikirim beserta bukti persetujuan.
5. Logo memakai gambar monogram AP yang dikirim. Turunan vektor dan ikon dibuat (docs/phase1/adr/010).
6. Domisili utama: Wonosobo.
7. Aplikasi di akun pemilik dan dapat ditransfer. **Sesuai default.**
8. Kapasitas: 7 proyek per bulan, 19 proyek kecil, 5 artikel per minggu; pemilik bekerja dengan beberapa tim profesional. Catatan: lima artikel per minggu menuntut kontrol mutu agar tidak dinilai konten massal; kalender 24 judul tetap, percepatan hanya untuk cadangan.

## A. Delapan pertanyaan kritis untuk pemilik (asumsi default semula; sebagian sudah digantikan jawaban di atas)

1. **Harga akhir tiap paket?** Default: usulan 05-penawaran.md (semua [Asumsi]). Alasan: berbasis rentang pesaing bersumber, jangkar pemilik, dan beban kerja; situs hanya menampilkan "mulai dari" dan kisaran.
2. **Kategori dan jumlah proyek yang terverifikasi, dan definisi proyek versus klien?** Default: tidak ada angka tampil; hanya bukti. Alasan: aturan "lebih dari N" hanya dengan N terverifikasi; unit "proyek" dan "klien" belum selaras (09-bukti-sosial.md).
3. **Proyek mana yang boleh dipublikasikan dengan izin tertulis klien?** Default: tidak ada sampai izin tertulis; produk sendiri tampil berlabel "Demo atau produk sendiri". Alasan: dilarang membuat studi kasus fiktif dan menampilkan klien tanpa izin.
4. **Sumber testimoni nyata?** Default: tidak ada; /testimoni tidak terbit; bagian bukti memuat penjelasan cara bukti diberikan. Alasan: dilarang membuat testimoni.
5. **Logo dan warna merek yang sudah ada?** Default: logo monogram "AP" hitam di latar putih tetap dipakai, dengan varian untuk tema gelap; warna situs mengikuti palet Rakit. Alasan: konsistensi merek tanpa memaksa warna lama.
6. **Domisili utama: Wonosobo atau Semarang?** Default: copy menulis "Jawa Tengah" saja; nama kota disebut setelah dipastikan. Alasan: konsistensi nama, alamat, dan nomor pada profil publik.
7. **Model kepemilikan aplikasi pada layanan Play Store?** Default: aplikasi di akun pemilik, dapat ditransfer setelah pelunasan atas permintaan klien. Alasan: menyeimbangkan hak klien dan risiko akun bersama (R-03).
8. **Kapasitas pengerjaan per bulan?** Default: dua proyek besar atau empat proyek kecil bersamaan; balasan awal 1 hari kerja; dua artikel per minggu. Alasan: batas realistis untuk satu orang; dapat diubah.

## B. Hal yang belum diverifikasi (jalur penyelesaian)

| Butir                                                                                                                                                             | Status                                          | Jalur penyelesaian                                                                                                                                                                         |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Tanggal pembuatan akun Play Console pemilik                                                                                                                       | [Belum diketahui]                               | pemilik memeriksa di Play Console; kemudian cocokkan dengan syarat uji tertutup (berlaku untuk akun personal yang dibuat setelah 13 November 2023; Terverifikasi di halaman bantuan resmi) |
| Kebijakan Spam dan Fungsi Minimum Google Play terhadap model unggah atas nama klien                                                                               | [Belum diketahui]                               | baca Kebijakan Program Pengembang pada hari keputusan layanan dibuka                                                                                                                       |
| Aturan verifikasi pengembang Android dan dampaknya pada pengiriman APK (pengetahuan penyusun menyebut mulai September 2026 di beberapa negara termasuk Indonesia) | [Belum diketahui]                               | baca dokumentasi resmi developer.android.com                                                                                                                                               |
| Spesifikasi aset Play Console dan batas panjang nama aplikasi                                                                                                     | [Belum diketahui]                               | baca Play Console Help topik aset toko                                                                                                                                                     |
| Kelayakan Business Profile untuk bisnis daring                                                                                                                    | [Belum diketahui]                               | baca pedoman Business Profile                                                                                                                                                              |
| Markup FAQ, HowTo, Review di Search Central                                                                                                                       | [Belum diketahui]                               | baca galeri data terstruktur dan kebijakan ulasan                                                                                                                                          |
| Ambang Core Web Vitals, WCAG 2.2 SC 2.5.7 dan 2.5.8                                                                                                               | [Inferensi] dari brief dan pengetahuan penyusun | baca web.dev dan w3.org                                                                                                                                                                    |
| Ketentuan penggunaan komersial Vercel dan paket hosting untuk klien                                                                                               | [Belum diketahui]                               | baca syarat dan kebijakan penggunaan wajar Vercel                                                                                                                                          |
| Lisensi shadcn/ui, Radix, teks penuh lisensi GSAP                                                                                                                 | [Belum diketahui]                               | baca teks lisensi dan catat pada asset-register.csv                                                                                                                                        |
| Pasal dan pembaruan UU PDP, perlindungan konsumen, UU ITE; regulasi SPMB                                                                                          | [Belum diketahui]                               | ahli hukum dan sumber resmi                                                                                                                                                                |
| Status izin usaha, pajak, dan kecakapan hukum penandatangan kontrak                                                                                               | [Belum diketahui]                               | pemilik dan ahli hukum                                                                                                                                                                     |
| Lokasi basis data dan penyedianya                                                                                                                                 | [Belum diketahui]                               | putuskan penyedia dan wilayah dekat Singapura; catat dampak pelindungan data                                                                                                               |
| SERP Google, PageSpeed Insights pesaing, fitur SERP                                                                                                               | [Belum diketahui]                               | prosedur manual di 02-kompetitor.md bagian 5                                                                                                                                               |
| Uji tanpa logo, uji 5 detik, uji keterbacaan                                                                                                                      | belum dijalankan                                | rekrut lima responden saat prototipe Fase 2 siap                                                                                                                                           |

## C. Kontradiksi dan celah yang ditemukan pada brief

1. "Lebih dari 50 proyek" dan "ratusan klien" tidak selaras bila satu proyek satu klien; unit harus didefinisikan.
2. Layanan bernama "joki koding" tetapi dilarang dipasarkan untuk karya akademik, padahal istilah itu dalam pencarian cenderung berasosiasi akademik (lihat D-07).
3. Akun Play Console 2018 dianggap bebas syarat uji tertutup; syarat itu bergantung pada tanggal pembuatan akun, yang belum dipastikan.
4. Brief meminta enam situs dari sepuluh hasil teratas; alat yang tersedia bukan SERP Google (D-16).
5. Beberapa kriteria lulus membutuhkan responden manusia, yang tidak dapat dikerjakan oleh penyusun.
6. /testimoni ada pada peta awal, tetapi testimoni tidak boleh dikarang; halaman dibuat bersyarat.
7. Basis data (Postgres) tidak ditentukan penyedia dan wilayahnya; relevan bagi latensi dan pelindungan data.
8. Layanan Play Store lewat akun pemilik tidak menyebut perlakuan terhadap risiko akun bersama; ditambahkan sebagai R-03.
