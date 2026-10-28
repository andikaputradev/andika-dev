# 03b Klaster Konten

- Status: draf
- Tanggal: 2026-10-25
- Sumber: 03-keyword-map.csv (188 baris, dihasilkan 2026-10-25); skill seo-content-strategy (metodologi ekspansi, klasifikasi intent); brief Fase 0 (WP4)
- Alat: skrip Python (pemeriksaan duplikat dan satu kata kunci utama per halaman)

## 1. Ringkasan temuan

- Empat pilar, 40 artikel pendukung terencana (10 per pilar), 24 di antaranya dijadwalkan dalam 12 minggu (termasuk empat pilar). Tidak ada dua halaman yang menargetkan kata kunci utama yang sama: 37 halaman memiliki tepat satu kata kunci utama (diperiksa oleh skrip).
- **Keterbatasan:** ekspansi menghasilkan 179 kata kunci sasaran dan 9 kata kunci yang dikecualikan. Target brief (20 sampai 50 variasi per seed) belum tercapai karena tidak ada alat autocomplete, People Also Ask, penelusuran abjad, atau data forum, dan tidak ada alat volume. Volume dan kesulitan hanya berupa tingkat relatif berlabel [Inferensi]. Jalur penyelesaian: bagian 5.
- Kata kunci akademik dikecualikan (lihat bagian 4).

## 2. Asumsi

- [Asumsi] Pilar berada di /blog sebagai artikel bertipe pilar (lihat 04-ia-url.md).
- [Asumsi] Kanibalisasi antara /harga (transaksional) dan artikel biaya (informasional) dikendalikan lewat perbedaan intent, judul, dan anchor.

## 3. Pilar dan artikel pendukung

### Pilar 1: Website (/blog/panduan-pembuatan-website-usaha)

Intent: informasional luas. Pendukung: biaya-pembuatan-website (minggu 1), cara-memilih-jasa-pembuatan-website (2), website-sekolah-ppdb-spmb (3), isi-harga-website (7), domain-hosting-penjelasan (7), katalog-online-whatsapp (8), kepemilikan-kode-dan-akun (9), lama-pembuatan-website (9), keamanan-dasar-website-usaha (11), website-sekolah-uu-pdp (12). Cadangan: landing page atau profil usaha, toko online sendiri atau marketplace.

### Pilar 2: Aplikasi Android (/blog/panduan-aplikasi-android-bisnis)

Pendukung: aplikasi-android-dari-website (2), website-atau-aplikasi-android (4), integrasi-api-aplikasi-bisnis (10), media-pembelajaran-android-guru (12). Cadangan: aplikasi absensi sekolah, biaya aplikasi Android, notifikasi push untuk bisnis, aplikasi yang tetap berguna saat kuota terbatas, PWA atau aplikasi Android, memilih Flutter atau native.

### Pilar 3: Play Store (/blog/panduan-publikasi-play-store)

Pendukung: syarat-upload-aplikasi-play-store (1), data-safety-play-console (5), aset-toko-play-store (5), pembaruan-aplikasi-play-store (11), pindah-kepemilikan-aplikasi-play-console (cadangan). Cadangan lain: penyebab penolakan umum, target API level, peringkat konten, kebijakan privasi untuk aplikasi, akun developer personal dan organisasi.

### Pilar 4: Bantuan koding untuk proyek bisnis (/blog/panduan-programmer-freelance-proyek-bisnis)

Pendukung: cara-melaporkan-bug-ke-developer (6), deploy-nextjs-vercel (10). Cadangan: menulis brief fitur, pairing programming dan cara memanfaatkannya, kapan refactor perlu, code review untuk proyek kecil, manajemen repositori untuk klien, estimasi waktu fitur, dokumentasi serah terima.

## 4. Kata kunci yang dikecualikan

Joki skripsi, joki tugas coding, joki tugas pemrograman mahasiswa, joki ujian pemrograman, jasa kerjakan tugas informatika, joki tugas kuliah informatika, bayar orang kerjakan tugas koding, joki coding tugas kuliah (semua alasan: karya akademik); jasa daftar akun developer Play Store (bukan layanan). Tidak muncul di judul, copy, meta, maupun iklan. Dicatat pada CSV dengan prioritas DIKECUALIKAN.

## 5. Aturan format menurut intent dan tautan internal

- **Transaksional (halaman layanan, harga, lokal):** halaman layanan dengan paket, bukti, dan CTA; tanpa artikel panjang.
- **Investigasi komersial:** daftar periksa dan perbandingan (cara memilih, website atau aplikasi).
- **Informasional:** panduan langkah dengan sumber primer; jawaban ringkas di awal.
- **Navigasional:** beranda, tentang, kontak.
- **Tautan:** (1) tiap artikel pendukung menaut ke pilarnya dengan anchor deskriptif; (2) pilar menaut ke semua pendukung; (3) 2 sampai 3 tautan silang per artikel (satu klaster atau klaster sebelah); (4) satu tautan ke halaman layanan terkait; (5) halaman layanan menaut ke dua artikel pendukung dan satu pilar; (6) tanpa anchor "klik di sini".
- **Kontrol kanibalisasi:** satu kata kunci utama per halaman; pantau di Search Console bila dua halaman muncul untuk kueri yang sama; gabung atau bedakan bila terjadi.
- **Menutup selisih ekspansi:** (a) ketik tiap seed di Google dan catat saran; (b) catat People Also Ask dari tiga SERP pertama; (c) abjad a sampai z; (d) cari frasa pengguna di forum; (e) setelah situs terbit, ekspor kueri dari Search Console tiap bulan.

## 6. Risiko dan batasan

Seluruh tingkat volume dan kesulitan adalah heuristik. Prioritas awal didasarkan pada nilai bisnis dan kebutuhan bukti, bukan permintaan terukur.
