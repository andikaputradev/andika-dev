# 04 Arsitektur Informasi dan Peta URL

- Status: siap disetujui (keputusan gerbang 2: peta URL); jumlah halaman layanan diubah menjadi enam oleh ADR-028 (docs/phase3/adr), dan `/hwpos` ditambahkan oleh D3-35 (docs/phase3/decision-log.md)
- Tanggal: 2026-10-25
- Sumber: brief Fase 0 (WP5); registry npm untuk versi Next.js 16.4.3 (https://registry.npmjs.org, diakses 2026-10-25); analisis struktur naz-media.com (https://naz-media.com, diakses 2026-10-25, hanya struktur)
- Alat: web_fetch, tinjauan meja

## 1. Ringkasan temuan

- 17 URL awal dipertahankan. Empat penyempurnaan dengan alasan tertulis (bagian 5).
- Setiap halaman punya satu tujuan dan satu CTA primer. CTA primer utama situs: **Tanya harga lewat WhatsApp**; CTA kedua: formulir brief di /kontak.
- Navigasi: lima tautan dan satu tombol (total enam item). Harga tidak disembunyikan di jangkar beranda; /harga adalah halaman sendiri (kompetitor rujukan menaruh harga pada jangkar beranda, lihat 02-kompetitor.md).
- Penerbitan bersyarat: /testimoni dan halaman lokal tidak terbit sebelum syarat bukti terpenuhi (tidak ada konten tipis dan tidak ada testimoni karangan). [Keputusan]

## 2. Asumsi

- [Asumsi] Artikel blog disimpan sebagai MDX di repositori (riwayat git sebagai revisi); admin mengelola lead, portofolio, testimoni, bukti, dan paket harga. Alasan: mengurangi beban basis data dan permukaan serangan. Dapat diubah lewat ADR.
- [Asumsi] Satu bahasa (id-ID). hreflang tidak dipakai pada fase awal (sesuai brief).

## 3. Peta URL

| URL                              | Template           | Tujuan satu halaman                                               | CTA primer                         | Indeks                                                                               |
| -------------------------------- | ------------------ | ----------------------------------------------------------------- | ---------------------------------- | ------------------------------------------------------------------------------------ |
| /                                | Beranda            | Pengunjung paham apa, berapa, dan cara mulai                      | Tanya harga lewat WhatsApp         | ya                                                                                   |
| /jasa                            | Hub layanan        | Mengarahkan ke satu dari empat layanan                            | Buka penentu paket                 | ya                                                                                   |
| /jasa/pembuatan-website          | Layanan            | Menjual layanan website                                           | Tanya harga lewat WhatsApp         | ya                                                                                   |
| /jasa/pembuatan-aplikasi-android | Layanan            | Menjual aplikasi Android                                          | Tanya harga lewat WhatsApp         | ya                                                                                   |
| /jasa/upload-play-store          | Layanan            | Menjual publikasi Play Store                                      | Tanya paket lewat WhatsApp         | ya                                                                                   |
| /jasa/joki-koding                | Layanan            | Menjual bantuan koding proyek pribadi dan bisnis                  | Tanya lewat WhatsApp               | ya                                                                                   |
| /jasa/website-jawa-tengah        | Lokal (bersyarat)  | Satu halaman lokal bermakna untuk Wonosobo, Semarang, Jawa Tengah | Tanya jadwal temu lewat WhatsApp   | ya, bila terbit                                                                      |
| /harga                           | Harga              | Memperlihatkan kisaran biaya seluruh layanan                      | Tanya harga lewat WhatsApp         | ya                                                                                   |
| /portofolio                      | Hub contoh         | Menunjukkan contoh pekerjaan berizin                              | Minta contoh serupa lewat WhatsApp | ya                                                                                   |
| /portofolio/[slug]               | Studi kasus        | Menjelaskan satu proyek                                           | Minta yang serupa lewat WhatsApp   | ya                                                                                   |
| /blog                            | Hub artikel        | Menampilkan empat pilar dan artikel terbaru                       | Baca panduan lengkap               | ya                                                                                   |
| /blog/[slug]                     | Artikel atau pilar | Menjawab satu pertanyaan                                          | Tanya topik ini lewat WhatsApp     | ya                                                                                   |
| /testimoni                       | Bukti (bersyarat)  | Menampilkan testimoni berizin                                     | Minta contoh serupa lewat WhatsApp | ya, bila terbit                                                                      |
| /tentang                         | Profil             | Memperkenalkan pemilik dan cara kerja                             | Kenalan lewat WhatsApp             | ya                                                                                   |
| /faq                             | Tanya jawab        | Menjawab keberatan umum                                           | Tanya lewat WhatsApp               | ya                                                                                   |
| /kontak                          | Kontak             | Memulai percakapan                                                | Chat WhatsApp                      | ya                                                                                   |
| /kontak/terima-kasih             | Konfirmasi         | Mengonfirmasi formulir terkirim (untuk pengukuran)                | Kembali ke beranda                 | tidak                                                                                |
| /kebijakan-privasi               | Hukum              | Menjelaskan pemrosesan data                                       | Tanya lewat email                  | ya                                                                                   |
| /syarat-layanan                  | Hukum              | Menjelaskan syarat kerja                                          | Tanya lewat email                  | ya                                                                                   |
| /404                             | Galat              | Memulihkan pengunjung                                             | Kembali ke beranda                 | tidak                                                                                |
| /admin                           | Admin              | Pengelolaan internal                                              | Masuk                              | tidak (noindex, robots disallow tidak cukup; gunakan header noindex dan autentikasi) |

## 4. Template: pertanyaan, urutan blok, tautan, slug, breadcrumb

Format: Pertanyaan yang dijawab | urutan blok | tautan internal wajib | breadcrumb.

- **Beranda**: Apa yang ditawarkan, berapa kisarannya, bagaimana mulai? | hero Perakit, papan perkakas, lini perakitan, rak contoh, penentu paket, buku bukti, tanya jawab, penutup | ke empat layanan, /harga, /portofolio, /faq | tanpa breadcrumb.
- **Hub layanan (/jasa)**: Layanan mana yang cocok? | ringkasan empat layanan, penentu paket, perbandingan singkat | ke empat layanan dan /harga | Beranda > Jasa.
- **Layanan (empat halaman)**: Untuk siapa, apa yang didapat, berapa, bagaimana prosesnya? | hasil dan untuk siapa, yang termasuk dan tidak, paket dan harga, proses lima langkah, contoh pekerjaan berizin, tanya jawab tiga butir, CTA | ke /harga (jangkar paket), ke pilar terkait, ke dua artikel pendukung, ke layanan sebelah | Beranda > Jasa > nama layanan.
- **Harga**: Berapa biaya tiap paket dan apa yang termasuk? | penentu paket, tabel per layanan, biaya pihak ketiga, add-on, kebijakan revisi dan pembatalan ringkas | ke empat layanan, /syarat-layanan, /faq | Beranda > Harga.
- **Portofolio dan studi kasus**: Apakah pekerjaan nyata dan serupa dengan kebutuhan saya? | galeri, filter layanan, detail: konteks, masalah, solusi, teknologi, hasil, izin | ke layanan terkait | Beranda > Portofolio > judul.
- **Blog hub**: Panduan apa yang tersedia? | empat pilar, artikel terbaru, pencarian | ke pilar dan layanan | Beranda > Blog.
- **Artikel dan pilar**: Jawaban atas satu pertanyaan | ringkasan jawaban, isi, sumber primer, penulis, tautan terkait, CTA | 2 sampai 3 tautan silang, satu ke layanan, satu ke pilar | Beranda > Blog > judul.
- **Tentang**: Siapa yang mengerjakan dan bagaimana? | profil pemilik, cara kerja, alat, tautan profil publik, kontak | ke /portofolio dan /kontak | Beranda > Tentang.
- **FAQ**: Keberatan apa yang sering muncul? | pertanyaan per tema, CTA | ke /harga dan /syarat-layanan | Beranda > FAQ.
- **Kontak**: Cara menghubungi dan kapan dibalas? | tombol WhatsApp, formulir brief, email, jam balas | ke /faq dan /kebijakan-privasi | Beranda > Kontak.
- **Hukum**: Apa ketentuannya? | tanggal berlaku, isi, kontak | saling menaut | Beranda > nama halaman.
- **Lokal (bersyarat)**: Apakah bisa bertemu atau bekerja dengan usaha di sekitar saya? | wilayah layanan, cara temu, contoh lokal berizin, tanya jawab | ke layanan dan /kontak | Beranda > Jasa > Website di Jawa Tengah.
- **404**: Halaman ini tidak ada; ke mana saya pergi? | pesan sebab dan solusi, tautan empat layanan, WhatsApp | tanpa breadcrumb.

## 5. Perubahan dari peta awal (dengan alasan)

1. **Tambah /jasa/website-jawa-tengah (bersyarat).** Alasan: brief meminta satu halaman lokal bermakna. Syarat terbit: minimal dua bukti lokal nyata (proyek berizin atau alamat temu nyata). Tanpa itu, jangan terbit (risiko doorway page). Keyakinan: sedang.
2. **/testimoni bersyarat.** Terbit hanya bila minimal lima testimoni berizin tertulis ada. Sebelum itu rute tidak ada dalam sitemap dan navigasi.
3. **Pilar sebagai artikel di /blog** (tanpa /panduan). Alasan: satu template lebih sedikit, tautan internal tetap dua arah. Keyakinan: sedang.
4. **Tambah /kontak/terima-kasih** (noindex) untuk pengukuran konversi formulir.

## 6. Navigasi (maksimal 6 item)

Header: Jasa, Harga, Contoh (portofolio), Blog, Tentang, dan tombol WhatsApp. Kaki halaman: Testimoni (bila terbit), FAQ, Kontak, Kebijakan Privasi, Syarat Layanan, tautan profil sosial.

## 7. Diagram teks alur pengunjung

```
Google atau tautan sosial
        |
   Beranda ----------------------------------+
   | hero Perakit (lihat modul dan harga)     |
   +--> papan perkakas --> halaman layanan ---+--> /harga --> WhatsApp
   +--> penentu paket ------------------------+
   +--> rak contoh --> studi kasus -----------+
Artikel blog --> halaman layanan terkait --> WhatsApp
/kontak --> formulir brief --> /kontak/terima-kasih
```

## 8. Modul admin (ruang lingkup untuk Fase 1)

Lead dan brief, portofolio, testimoni dan izin, daftar bukti, paket dan harga (agar harga tunggal sumbernya), pengaturan. Tanpa pendaftaran publik. Autentikasi Better Auth dengan faktor kedua [Inferensi: verifikasi fitur di dokumentasi Better Auth, versi 1.7.12 per registry npm 2026-10-25].

## 9. Risiko dan batasan

- Nama slug berubah pasca terbit menimbulkan redirect; aturan ada di 07-seo-teknis.md.
- Kriteria lulus "satu tujuan dan satu CTA" lulus pada tinjauan meja; uji pengguna belum dijalankan.
