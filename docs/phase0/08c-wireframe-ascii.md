# 08c Wireframe ASCII

- Status: siap disetujui bersama konsep desain
- Tanggal: 2026-10-25
- Sumber: 08-arah-desain.md, 04-ia-url.md, 05-penawaran.md, 06-pesan-dan-naskah.md
- Alat: tinjauan meja

Penyelarasan: rata kiri untuk teks; satu CTA primer per layar; harga tampil di hero. Tanda "[ ]" adalah kontrol; "(chamfer)" menandai sudut dipotong 45 derajat; "(takik)" menandai penyambung.

## 1. Beranda, seluler (360 px)

```
+--------------------------------+
| AP  Andika Putra Dev      [menu]|
+--------------------------------+
| Website dan aplikasi Android,  |
| dirakit sesuai kebutuhan Anda. |
| Website mulai Rp 750.000.      |
|                                |
|  +--------------------------+  |
|  | bingkai perangkat        |  |
|  | [Profil]   terpasang     |  |
|  | [Katalog]  terpasang     |  |
|  | [Admin]    (ketuk pasang)|  |
|  +--------------------------+  |
|  Paket cocok: Profil Usaha     |
|  Rp 3.000.000 sampai 8.000.000 |
|  [ Tanya harga lewat WhatsApp ]|
+==(takik)======================+
| Papan perkakas (4 kebutuhan)   |
|  +----------------------+      |
|  | Saya butuh website   |      |
|  +--------+  +----------+      |
|  |Aplikasi|  |Play Store|      |
|  +--------+  +----------+      |
|  | Bantuan koding       |      |
+==(takik)======================+
| Lini perakitan (vertikal)      |
|  1 Kirim kebutuhan             |
|  |                             |
|  2 Estimasi dan kesepakatan    |
|  |                             |
|  3 Uang muka                   |
|  4 Pengerjaan                  |
|  5 Serah terima dan pelunasan  |
+==(takik)======================+
| Rak contoh (geser menyamping)  |
| [contoh1][contoh2][contoh3]... |
+==(takik)======================+
| Penentu paket: 3 pertanyaan    |
| (o) Website (o) Aplikasi ...   |
| hasil: nota estimasi tercetak  |
+==(takik)======================+
| Bukti, bukan klaim             |
| buku bukti (kosong: penjelasan)|
+==(takik)======================+
| Tanya jawab (details)          |
| > Berapa biaya membuat website?|
+==(takik)======================+
| Footer: peta situs, kontak     |
+--------------------------------+
| [ Tanya harga lewat WhatsApp ] |  bilah tetap bawah
+--------------------------------+
```

## 2. Beranda, desktop (1280 px)

```
+------------------------------------------------------------------+
| AP Andika Putra Dev     Jasa  Harga  Contoh  Blog  Tentang [WA]  |
+------------------------------------------------------------------+
| Website dan aplikasi Android,        +------------------------+  |
| dirakit sesuai kebutuhan Anda.       |   bingkai perangkat    |  |
| Website mulai Rp 750.000.            |  [Profil] [Katalog]    |  |
| [ Tanya harga lewat WhatsApp ]       |  [Admin]  [Formulir]   |  |
| Paket cocok: Profil Usaha            |  [Aplikasi]            |  |
| Rp 3.000.000 sampai 8.000.000        +------------------------+  |
+==(takik)=========================================================+
| Papan perkakas (asimetris)                                       |
| +----------------------+ +-----------+ +--------------------+    |
| | Saya butuh website   | | Aplikasi  | | Terbit di Play     |    |
| | (konektor heksagon)  | | (telepon) | | Store (segitiga)   |    |
| |                      | +-----------+ +--------------------+    |
| |                      | +---------------------------------+     |
| |                      | | Bantuan koding (kurung kurawal) |     |
| +----------------------+ +---------------------------------+     |
+==(takik)=========================================================+
| Lini perakitan (horizontal, bergulir)                            |
| [1 Kirim]===[2 Estimasi]===[3 DP]===[4 Kerja]===[5 Serah terima] |
|        unit proyek bergerak sesuai posisi gulir                  |
+==(takik)=========================================================+
| Rak contoh: galeri geser dengan pratinjau                        |
| [slot][slot][slot][slot]  (hanya proyek berizin)                 |
+==(takik)=========================================================+
| Penentu paket (kiri: pertanyaan) | (kanan: nota estimasi tercetak)|
+==(takik)=========================================================+
| Buku bukti | Tanya jawab (akordeon) | CTA penutup                |
+------------------------------------------------------------------+
| Footer                                                           |
+------------------------------------------------------------------+
```

## 3. Halaman layanan website (/jasa/pembuatan-website), desktop

```
+------------------------------------------------------------------+
| Beranda > Jasa > Pembuatan website                               |
+------------------------------------------------------------------+
| H1 Jasa Pembuatan Website untuk Usaha, Sekolah, dan Bisnis Kecil |
| Intro 2 sampai 3 kalimat           [ Tanya harga lewat WhatsApp ]|
+==(takik)=========================================================+
| Untuk siapa (daftar)   | Yang didapat (daftar) | Tidak termasuk  |
+==(takik)=========================================================+
| Paket (kartu paket, tiap kartu maksimal 6 baris)                 |
| [Landing][Profil Usaha][Sekolah][Toko atau Katalog][Sistem Kustom]|
| Tabel perbandingan (geser menyamping pada seluler)               |
+==(takik)=========================================================+
| Proses lima langkah (lini perakitan versi ringkas)               |
+==(takik)=========================================================+
| Contoh pekerjaan berizin (atau penjelasan cara bukti diberikan)  |
+==(takik)=========================================================+
| Tanya jawab tiga butir                                           |
+==(takik)=========================================================+
| Tautan: Pilar website, Biaya pembuatan website, Layanan lain     |
| [ Tanya harga lewat WhatsApp ]                                   |
+------------------------------------------------------------------+
```

## 4. Catatan keterbacaan dan aksesibilitas

- Urutan fokus mengikuti urutan baca; setiap kontrol berlabel; bilah CTA tetap tidak menutup konten terakhir (diberi ruang bawah setinggi bilah).
- Tabel perbandingan bergulir menyamping dalam wadahnya sendiri; halaman tidak bergulir menyamping.
- Peta kebutuhan memakai bentuk konektor dan teks, tidak mengandalkan warna.
