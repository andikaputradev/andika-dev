# 08 Arah Desain dan Gerak

- Status: siap disetujui (keputusan gerbang 1: konsep desain)
- Tanggal: 2026-10-25
- Sumber: brief Fase 0 (WP9); kontras dihitung lokal dengan rumus kontras WCAG 2.x (2026-10-25); ukuran bundel dan berkas huruf diukur lokal (2026-10-25); registry npm https://registry.npmjs.org (diakses 2026-10-25)
- Alat: skill frontend-design (daftar ciri bawaan generator), skill ui-ux-pro-max (acuan dial), Python (kontras), esbuild 0.28.2 dan gzip (bundel)

## 1. Ringkasan temuan

- **Rekomendasi: konsep Rakit.** Situs berperilaku seperti bengkel komponen: modul website dan aplikasi dipasang satu per satu ke bingkai perangkat, dan pengunjung melihat hasil, kisaran biaya, serta tombol WhatsApp di layar pertama. [Inferensi: sesuai cara kerja pemilik yang merakit komponen modular]
- **Satu elemen yang paling diingat:** gerak "klik" saat modul terpasang (hero Perakit). Bagian lain tenang. [Keputusan desain]
- Bentuk khas: sudut dipotong 45 derajat (chamfer) dan takik penyambung. Tidak ada kartu bulat seragam.
- Skor: Rakit 21, Jalur Rilis 19, Tinjau 18 dari 25 (tabel di bagian 4). Skor aksesibilitas Rakit 3 karena risiko seret-lepas; mitigasi wajib di bagian 6.
- Anggaran JavaScript animasi awal: 12 KB gzip di jalur kritis, diukur dari pustaka (bagian 7). [Asumsi, dikunci setelah profiling Android kelas menengah di Fase 3]

## 2. Tafsir "full animasi"

Seluruh pengalaman terasa hidup, tetapi gerak disusun sebagai koreografi: (1) satu momen penanda, urutan pasang modul di hero; (2) narasi gulir pada lini perakitan (proses kerja); (3) umpan balik gerak untuk setiap aksi pengunjung (pilih modul, jawab penentu paket, kirim formulir). Gerak harus menunjukkan apa yang berubah. Tidak ada animasi masuk fade-and-slide-up pada setiap section dan tidak ada efek hover pada setiap kartu.

## 3. Proses dua tahap

### Tahap 1: rencana ringkas (draf awal)

- **Palet (nama dan hex):** Tinta Biru #0D1B3E, Semen #E6EAE7, Kertas Gambar #F8F9F7, Kobalt #2447E8, Kuning Takik #FFC800, Hijau Lulus #0B7A4F. Status: Merah Galat #B3261E.
- **Huruf:** satu keluarga variabel, Archivo (sumbu bobot dan lebar). Judul memakai lebar ekspansi, badan teks lebar normal, label pendek memakai lebar sempit.
- **Tata letak:** halaman disusun seperti rangkaian modul yang saling mengunci; kolom kiri rata kiri untuk teks, bingkai perangkat di kanan pada layar lebar, bertumpuk pada seluler.
- **Wireframe hero (ASCII):**

```
+----------------------------------------------------+
| Andika Putra Dev          Jasa Harga Contoh Blog [WA]|
|                                                    |
| Website dan aplikasi        +--------------------+ |
| Android, dirakit sesuai     |  bingkai perangkat | |
| kebutuhan Anda.             |  [Profil] terpasang| |
| Mulai Rp 750.000            |  [Katalog] terpasang |
| [Tanya harga lewat WA]      |  [Admin] menunggu  | |
|                             +--------------------+ |
|  Modul: Profil  Katalog  Admin  Formulir  Aplikasi |
+----------------------------------------------------+
```

- **Prinsip:** (1) setiap blok punya takik yang cocok dengan blok berikutnya; (2) harga selalu terlihat; (3) satu momen gerak, sisanya diam; (4) semua gerak punya padanan statis.

### Tahap 2: tinjauan terhadap brief dan revisi

| Bagian draf awal                                     | Temuan                                              | Revisi dan alasan                                                                                                                               |
| ---------------------------------------------------- | --------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| Hero dengan angka besar "proyek selesai" dan gradien | Pola bawaan; angka belum terverifikasi              | Dihapus. Hero memuat demo Perakit dan kisaran harga resmi.                                                                                      |
| Empat layanan sebagai empat kartu sama besar         | Akan identik dengan situs jasa web lain             | Papan perkakas asimetris: satu panel besar, tiga panel berbeda ukuran, tiap layanan punya bentuk penyambung sendiri.                            |
| Huruf monospace untuk label dan harga                | Ciri bawaan generator                               | Dibuang. Angka memakai Archivo dengan angka tabular.                                                                                            |
| Hitam kebiruan sebagai pengganti hitam               | Ciri bawaan generator                               | Diganti Tinta Biru #0D1B3E yang jelas berwarna.                                                                                                 |
| Animasi fade-and-slide-up per section                | Ciri bawaan generator                               | Dihapus. Gerak hanya pada hero, lini perakitan, dan respons aksi.                                                                               |
| Tombol bertanda panah                                | Ciri bawaan generator                               | Diganti ikon aksi khas (balon percakapan untuk WhatsApp).                                                                                       |
| Label huruf kapital berspasi di atas judul           | Ciri bawaan generator                               | Dibuang. Judul berdiri sendiri.                                                                                                                 |
| Radius 16 px seragam                                 | Kartu SaaS seragam                                  | Chamfer 45 derajat berukuran 8, 16, atau 24 px menurut hierarki, ditambah takik.                                                                |
| Seret-lepas sebagai satu-satunya cara memasang modul | Gagal bagi pengguna papan ketik dan sentuh terbatas | Tambahkan tombol Pasang dan Lepas pada tiap modul; seret-lepas hanya pemanis (WCAG 2.2 SC 2.5.7, tingkat AA) [Inferensi, verifikasi di w3.org]. |
| Penomoran 01, 02, 03 pada layanan                    | Konten layanan bukan urutan                         | Penomoran hanya pada lini perakitan (urutan nyata).                                                                                             |

## 4. Tiga konsep dan penilaian

### Konsep A: Rakit (bengkel komponen)

- **Ide besar:** layanan digital sebagai perakitan modul yang terlihat. **Metafora:** papan perkakas berlubang, bingkai perangkat, modul bertakik. **Suasana:** tenang, tangkas, bisa dipercaya.
- **Palet:** Tinta Biru #0D1B3E, Semen #E6EAE7, Kertas #F8F9F7, Kobalt #2447E8, Kuning Takik #FFC800, Hijau #0B7A4F.
- **Huruf:** Archivo variabel (bobot dan lebar). **Bentuk:** chamfer dan takik. **Gerak:** snap dengan overshoot kecil, lini perakitan bergulir.
- **Hero:** demo Perakit. **Dua section lain:** papan perkakas (empat kebutuhan), lini perakitan (proses).

```
Papan perkakas (kebutuhan)          Lini perakitan (proses)
+-----------------+ +-------+      [1 Kirim]==[2 Estimasi]==[3 DP]
| Website  (heks) | |Aplikasi|      ==[4 Kerja]==[5 Serah terima]
|                 | +-------+      unit proyek bergerak sepanjang jalur
+-------+ +-------+ +-------+
|Play   | |Koding | (konektor berbeda tiap layanan)
```

### Konsep B: Jalur Rilis (peta jalur)

- **Ide besar:** perjalanan dari ide ke terbit sebagai peta jalur. **Metafora:** peta KRL atau MRT dan grafik commit. **Suasana:** terarah, informatif.
- **Palet:** Biru Malam #0C1B33, Kertas Peta #F2F5FA, Rel Biru #0B6BCB, Rel Hijau #12803A, Rel Jingga #C2540A, Rel Ungu #6A3AA8. Jingga hanya untuk grafik (kontras 4,21 belum cukup untuk teks).
- **Huruf:** Plus Jakarta Sans variabel. **Bentuk:** simpul bulat dan garis 45 derajat. **Gerak:** garis jalur tergambar saat gulir.
- **Hero:** empat jalur yang bertemu di stasiun "Terbit". **Section lain:** peta proses, peta Play Store (kirim, tinjau, terbit).

```
Hero: Web ----o----o----\
      Aplikasi --o--o----+--- [Terbit]
      Play ------o-------/
      Koding ----o------/
```

### Konsep C: Tinjau (diff dan tinjauan perubahan)

- **Ide besar:** masalah usaha sebagai baris dihapus, solusi sebagai baris ditambah. **Metafora:** tampilan diff dan tombol gabung. **Suasana:** teknis, lugas.
- **Palet:** Tinta #0B1426, Papan #F8FAFC, Tambah #D8F0E2 dengan teks #0F5132, Hapus #FADADA dengan teks #8A1C1C, Biru Tinjau #1D5FD1.
- **Huruf:** Instrument Sans variabel. **Bentuk:** baris bernomor dan saluran penanda plus dan minus. **Gerak:** baris berganti dari minus ke plus.
- **Hero:** diff usaha sebelum dan sesudah. **Section lain:** portofolio sebagai tinjauan sebelum dan sesudah, harga sebagai ringkasan perubahan.

```
- Pesanan masuk lewat chat, berantakan
+ Katalog online, pesan lewat WhatsApp
[ Gabungkan ]
```

### Penilaian (1 sampai 5)

| Konsep                                                                                                                                                                                       | Keunikan | Keterbacaan | Performa | Aksesibilitas | Cocok klien Indonesia | Total |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- | ----------- | -------- | ------------- | --------------------- | ----- |
| A Rakit                                                                                                                                                                                      | 4        | 5           | 4        | 3             | 5                     | 21    |
| B Jalur Rilis                                                                                                                                                                                | 3        | 4           | 4        | 4             | 4                     | 19    |
| C Tinjau                                                                                                                                                                                     | 5        | 2           | 5        | 3             | 3                     | 18    |
| Dasar skor: [Inferensi] penilaian desain oleh penyusun; keterbacaan C rendah karena istilah diff tidak dikenal awam. **Rekomendasi: A.** Unsur B dipakai hanya pada proses (lini perakitan). |

## 5. Benih dari brief

- Bengkel kode modular: **diterima** (jadi konsep A).
- Peta jalur sampai Play Store: **diterima sebagian** (konsep B; hanya sebagai narasi proses).
- Ruang kendali status proyek: **ditolak** sebagai konsep utama (dasbor SaaS seragam, rendah keterbacaan bagi awam); status proyek tetap tampil sebagai komponen kecil pada halaman proses.

## 6. Spesifikasi hero Perakit

- **Menjawab dalam 5 detik:** apa (website dan aplikasi Android), untuk siapa (usaha, sekolah, bisnis kecil), cara mulai (tombol "Tanya harga lewat WhatsApp"). Kisaran harga "mulai Rp 750.000" tampil tanpa gulir.
- **Urutan:** bingkai perangkat tampil statis dari server (menjadi elemen LCP); setelah hidrasi, tiga modul terpasang berurutan dalam 900 ms total; pengunjung dapat memasang atau melepas modul dengan tombol atau seret.
- **Hasil:** teks pendek yang menyebut paket yang cocok dan kisaran harga dari 05-penawaran.md; tautan WhatsApp terisi sesuai modul terpilih.
- **Padanan statis:** dengan prefers-reduced-motion, semua modul tampil terpasang tanpa gerak; label tetap sama.
- **Aksesibilitas:** setiap modul adalah tombol dengan status pasang atau lepas yang diumumkan; urutan fokus mengikuti urutan baca; fokus terlihat dengan cincin dua lapis (Kuning Takik di luar, Tinta Biru di dalam).

## 7. Momen beranda (9 momen, tiap momen berbentuk berbeda)

1. Hero Perakit (bingkai perangkat dan modul bertakik).
2. Papan perkakas: empat kebutuhan sebagai panel asimetris dengan konektor berbeda.
3. Lini perakitan: proses lima langkah, narasi gulir horizontal pada layar lebar dan vertikal pada seluler.
4. Rak contoh: portofolio sebagai galeri geser menyamping dengan pratinjau (scroll-snap); hanya proyek berizin.
5. Penentu paket: tiga pertanyaan yang menghasilkan "nota estimasi" tercetak.
6. Buku bukti: bukti nyata (testimoni dan arsip) dalam format buku kas; kosong jika belum ada, diganti penjelasan cara bukti diberikan.
7. Tanya jawab awam: akordeon asli (details), takik pada label.
8. Bilah penutup tetap pada seluler dengan satu tombol WhatsApp.
9. Kaki halaman: peta situs dan kontak.

## 8. Dial awal untuk disepakati

Variasi 8, gerak 8, kepadatan 3. Per halaman: Harga (variasi 4, gerak 4, kepadatan 5); Blog (variasi 3, gerak 2, kepadatan 4); halaman hukum (variasi 1, gerak 1, kepadatan 4). [Asumsi]

## 9. Pustaka, anggaran gerak, dan alasan (terukur)

| Opsi                                                                                                                                                                                                   | Ukuran gzip terukur | Keputusan                                                                                                                                                 |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| motion/mini animate                                                                                                                                                                                    | 3,4 KB              | Dipakai untuk snap dan umpan balik aksi                                                                                                                   |
| motion/react (LazyMotion, domAnimation, m)                                                                                                                                                             | 31,3 KB             | Ditunda; dipakai hanya bila transisi tata letak diperlukan                                                                                                |
| gsap inti dan ScrollTrigger                                                                                                                                                                            | 45,1 KB             | Tidak dipakai awal; narasi gulir memakai animasi CSS berbasis gulir dengan cadangan statis [Inferensi: dukungan perambah perlu dicek di MDN atau caniuse] |
| lenis                                                                                                                                                                                                  | 5,4 KB              | Ditolak awal; gulir halus berisiko pada aksesibilitas dan performa                                                                                        |
| Pengukuran: esbuild 0.28.2 dengan minify, gzip -9, react dieksternalkan, 2026-10-25. Versi paket (registry npm, 2026-10-25): next 16.4.3, tailwindcss 4.3.3, motion 14.6.0, gsap 3.15.0, lenis 1.3.27. |

## 10. Uji tanpa logo dan uji pemahaman

- **Uji tanpa logo (tinjauan meja):** tutup logo dan nama; pasangkan tangkapan hero dan komponen dengan lima situs jasa web acak. Lulus bila tiga dari tiga peninjau independen tidak dapat memasangkannya. Hasil: **belum dijalankan** (perlu peninjau manusia). Tanda khas yang harus tampak: chamfer dan takik, hero Perakit, lini perakitan, nota estimasi, papan perkakas asimetris.
- **Uji 5 detik dan uji tugas:** 5 responden mewakili segmen. Tugas: sebut apa yang ditawarkan, kisaran biaya, dan cara memulai. Lulus bila 4 dari 5 benar (80 persen). Hasil: **belum dijalankan** [Belum diketahui]. Jalur penyelesaian: pemilik merekrut responden saat prototipe Fase 2 tersedia.

## 11. Risiko dan batasan

- Hero interaktif dapat menambah INP dan JS; kendali: anggaran 12 KB gzip, shell statis dari server, uji pada Android kelas menengah.
- Prototipe HTML opsional untuk gerak hero tidak dibuat pada keluaran ini (opsional menurut brief; dapat disiapkan terpisah).
- Skor desain adalah penilaian penyusun, bukan hasil uji pengguna.
