# 08b Design Tokens (konsep Rakit)

- Status: siap disetujui bersama konsep desain
- Tanggal: 2026-10-25
- Sumber: perhitungan kontras lokal dengan rumus kontras WCAG 2.x (2026-10-25); ukuran berkas huruf diukur dari paket @fontsource-variable/archivo 5.3.0 (https://registry.npmjs.org, diakses 2026-10-25); brief Fase 0 (WP9)
- Alat: Python (luminans relatif dan rasio kontras)

## 1. Ringkasan temuan

- Semua pasangan teks dan latar yang dipakai lolos 4,5 banding 1 pada tema terang dan gelap; kuning tidak pernah dipakai sebagai teks atau garis tunggal pada latar terang (kontras 1,28).
- Tiga lapis token: primitif, semantik, komponen. Komponen hanya membaca token semantik.
- Satu keluarga huruf (Archivo variabel) dengan peran berbeda per sumbu bobot dan lebar.

## 2. Token primitif (warna)

| Nama            | Hex     | Peran                              |
| --------------- | ------- | ---------------------------------- |
| tinta-biru      | #0D1B3E | teks terang, permukaan gelap solid |
| semen           | #E6EAE7 | latar halaman terang               |
| kertas-gambar   | #F8F9F7 | permukaan terang                   |
| kobalt          | #2447E8 | aksi utama terang                  |
| kobalt-muda     | #8FA5FF | aksi dan tautan pada tema gelap    |
| kuning-takik    | #FFC800 | penanda sinyal dan tombol WhatsApp |
| hijau-lulus     | #0B7A4F | sukses (terang)                    |
| hijau-muda      | #58D6A0 | sukses (gelap)                     |
| merah-galat     | #B3261E | galat (terang)                     |
| merah-muda      | #FF8A80 | galat (gelap)                      |
| latar-gelap     | #0B1430 | latar halaman gelap                |
| permukaan-gelap | #132046 | permukaan gelap                    |
| teks-gelap      | #EDF1FF | teks pada tema gelap               |

## 3. Token semantik (terang dan gelap)

| Token          | Terang        | Gelap           |
| -------------- | ------------- | --------------- |
| bg-halaman     | semen         | latar-gelap     |
| bg-permukaan   | kertas-gambar | permukaan-gelap |
| teks-utama     | tinta-biru    | teks-gelap      |
| aksi-utama     | kobalt        | kobalt-muda     |
| teks-di-aksi   | kertas-gambar | tinta-biru      |
| sinyal         | kuning-takik  | kuning-takik    |
| teks-di-sinyal | tinta-biru    | tinta-biru      |
| sukses         | hijau-lulus   | hijau-muda      |
| galat          | merah-galat   | merah-muda      |
| garis          | tinta-biru    | kobalt-muda     |
| fokus-luar     | kuning-takik  | kuning-takik    |
| fokus-dalam    | tinta-biru    | tinta-biru      |

## 4. Kontras terhitung (rumus WCAG 2.x, 2026-10-25)

| Pasangan                                                                                                                                                                                                                                                                                                                                                                        | Rasio | Penggunaan                            | Lolos         |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- | ------------------------------------- | ------------- |
| tinta-biru pada semen                                                                                                                                                                                                                                                                                                                                                           | 13,90 | teks                                  | ya            |
| tinta-biru pada kertas-gambar                                                                                                                                                                                                                                                                                                                                                   | 15,99 | teks                                  | ya            |
| kobalt pada semen                                                                                                                                                                                                                                                                                                                                                               | 5,50  | teks tautan, garis                    | ya            |
| kobalt pada kertas-gambar                                                                                                                                                                                                                                                                                                                                                       | 6,33  | teks tautan                           | ya            |
| kertas-gambar pada kobalt                                                                                                                                                                                                                                                                                                                                                       | 6,33  | teks tombol                           | ya            |
| tinta-biru pada kuning-takik                                                                                                                                                                                                                                                                                                                                                    | 10,87 | teks tombol WhatsApp                  | ya            |
| hijau-lulus pada kertas-gambar                                                                                                                                                                                                                                                                                                                                                  | 5,08  | pesan sukses                          | ya            |
| merah-galat pada kertas-gambar                                                                                                                                                                                                                                                                                                                                                  | 6,19  | pesan galat                           | ya            |
| kuning-takik pada semen                                                                                                                                                                                                                                                                                                                                                         | 1,28  | tidak dipakai sebagai teks atau garis | tidak dipakai |
| teks-gelap pada latar-gelap                                                                                                                                                                                                                                                                                                                                                     | 16,10 | teks                                  | ya            |
| teks-gelap pada permukaan-gelap                                                                                                                                                                                                                                                                                                                                                 | 14,08 | teks                                  | ya            |
| kobalt-muda pada latar-gelap                                                                                                                                                                                                                                                                                                                                                    | 7,77  | tautan                                | ya            |
| kobalt-muda pada permukaan-gelap                                                                                                                                                                                                                                                                                                                                                | 6,80  | tautan                                | ya            |
| kuning-takik pada latar-gelap                                                                                                                                                                                                                                                                                                                                                   | 11,68 | penanda                               | ya            |
| hijau-muda pada permukaan-gelap                                                                                                                                                                                                                                                                                                                                                 | 8,73  | sukses                                | ya            |
| merah-muda pada permukaan-gelap                                                                                                                                                                                                                                                                                                                                                 | 6,95  | galat                                 | ya            |
| Cincin fokus dua lapis (kuning-takik di luar, tinta-biru di dalam) selalu memiliki satu lapis dengan kontras tinggi terhadap latar terang maupun gelap (tinta-biru 13,90 terhadap semen; kuning-takik 11,68 terhadap latar-gelap). Pada konsep pembanding: Jalur Rilis, rel jingga #C2540A hanya 4,21 pada latar peta (hanya untuk grafik); Tinjau, semua pasangan di atas 5,5. |

## 5. Tipografi

- **Keluarga:** Archivo variabel (sumbu wght dan wdth). Berkas woff2 subset latin: wght saja 34,9 KB; wght dan wdth 90,1 KB (terukur). Keputusan awal: berkas wdth dan wght 90,1 KB, self-host, preload, font-display swap, dengan huruf cadangan berukuran disesuaikan; bila LCP lapangan persentil 75 melebihi 2,5 detik karena huruf, ganti ke berkas wght saja dan hentikan adaptasi lebar. Keyakinan: sedang.
- **Peran:** display (bobot 800, lebar 112 pada layar lebar dan 90 pada seluler agar kata panjang tidak patah), judul (700), badan (400, lebar 100), label dan angka harga (500, lebar 85, angka tabular).
- **Skala modular:** rasio 1,25 dari 16 px: 12,8; 14; 16; 20; 25; 31; 39; 49. Hero memakai clamp(2rem, 1.2rem + 3.5vw, 3.5rem). Tinggi baris badan 1,55; judul 1,1 sampai 1,2.
- **Panjang baris:** maksimal 70 karakter. **Lebar tidak dianimasikan** (hanya diubah per titik henti).
- **Karakter:** teks Indonesia memakai aksara Latin dasar yang tercakup subset latin. [Terverifikasi untuk ketersediaan subset latin pada paket; kecukupan glyph tidak diuji visual]

## 6. Spasi, grid, bentuk, elevasi

- **Spasi:** basis 4 px: 4, 8, 12, 16, 24, 32, 48, 64, 96. Jarak antar-bagian 64 sampai 96 (kepadatan rendah).
- **Grid:** 4 kolom seluler, 8 tablet, 12 desktop; jarak kolom 16 dan 24; kontainer maksimal 1200 px; tata letak asimetris diizinkan pada papan perkakas.
- **Bentuk:** chamfer 45 derajat berukuran 8 (kecil), 16 (sedang), 24 (besar); takik kedalaman 6 px dan lebar 24 px pada tepi atas atau kiri; tidak ada radius seragam.
- **Elevasi:** tanpa bayangan kabur. Tingkat 0 datar; tingkat 1 garis offset keras 2 px berwarna garis; tingkat 2 garis offset keras 4 px. Pada tema gelap garis memakai kobalt-muda.
- **Target sentuh:** rancangan 44 px; minimum WCAG 2.2 AA 24 px. [Inferensi: sesuai brief; verifikasi di https://www.w3.org/TR/WCAG22/]

## 7. Token komponen (contoh yang mengikat)

| Komponen        | Token                                                                       |
| --------------- | --------------------------------------------------------------------------- |
| tombol-utama    | latar aksi-utama, teks teks-di-aksi, chamfer sedang di sisi kiri, tinggi 48 |
| tombol-whatsapp | latar sinyal, teks teks-di-sinyal, ikon balon percakapan, tinggi 48         |
| chip-modul      | latar bg-permukaan, garis 2 px, chamfer kecil; terpasang: latar sinyal      |
| kartu-paket     | latar bg-permukaan, garis 2 px, chamfer besar sudut kanan atas, takik kiri  |
| input           | garis 2 px, label terlihat di atas, galat: garis galat dan pesan di bawah   |
| fokus           | cincin dua lapis 3 px, offset 2 px                                          |

## 8. Inventaris komponen dan status

Komponen: navigasi, hero, kartu layanan, kartu paket, tabel perbandingan, penentu paket, linimasa proses, galeri proyek, testimoni, FAQ, formulir, bilah CTA, footer, toast, modal. Status wajib: hover, fokus, aktif, nonaktif, memuat, galat, kosong. Matriks status per komponen ditulis pada Fase 2; yang tidak relevan ditandai tidak berlaku secara eksplisit (misalnya footer tidak memiliki status memuat).

## 9. Risiko dan batasan

Kontras dihitung, bukan diuji dengan alat pihak ketiga; verifikasi ulang dengan alat kontras dan axe saat implementasi.
