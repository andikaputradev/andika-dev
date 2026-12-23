# Menulis dan Menjadwalkan Artikel

## Langkah

1. Buka **Artikel**, lalu **Tambah Artikel**.
2. Isi **Judul**, lalu tekan **Buat slug dari judul**.
3. Pilih **Kategori**. Tambahkan **Tag** dengan Enter atau koma.
4. Tulis **Isi artikel**. Mulai dari judul bagian (H2), karena judul artikel sudah menjadi H1.
5. Pilih **Gambar sampul**. Sampul wajib punya teks alternatif.
6. Tekan **Simpan draf**.
7. Periksa panel SEO di bawah. Galat harus dibereskan, peringatan adalah saran.
8. Tekan **Lihat pratinjau**, periksa tampilan terang dan gelap serta ukuran ponsel.
9. Tekan **Terbitkan**, atau isi **Jadwalkan terbit (WIB)** lalu tekan **Jadwalkan**.

## Menautkan halaman lain

Pilih kata pada tulisan, tekan tombol **Tautan** pada bilah alat, lalu cari judul artikel atau layanan. Tautan ke situs lain harus diawali `https://`. Tautan ke halaman situs sendiri ditulis tanpa nama domain, misalnya `/jasa/pembuatan-website`.

Artikel tidak dapat terbit bila memuat tautan internal ke halaman yang tidak ada.

## Gambar di dalam tulisan

Tekan tombol **Gambar** pada bilah alat, lalu pilih dari pustaka atau unggah baru. Menempelkan gambar dari Word atau situs lain tidak didukung: gambar dibuang, teksnya tetap masuk.

## Penyimpanan otomatis

Setelah artikel pernah disimpan satu kali, perubahan pada draf disimpan otomatis. Artikel yang sudah terbit tidak berubah sampai Anda menekan **Simpan perubahan**.

Bila koneksi terputus, panel menulis **Belum tersimpan otomatis** beserta sebabnya, lalu mencoba lagi sendiri begitu koneksi kembali. Tidak perlu mengetik ulang.

## Riwayat versi

Panel menyimpan 20 versi terakhir. Buka **Riwayat versi**, bandingkan, lalu pulihkan. Memulihkan versi lama membuat versi baru, jadi tidak ada yang hilang.

## Kapan artikel terjadwal tampil

Artikel mulai dapat dibaca pada detik yang dijadwalkan. Pada paket Vercel yang hanya mengizinkan job harian, halaman daftar dapat terlambat memperbarui isinya. Penjelasan ada pada `docs/runbooks/06-kegagalan-cron.md`.
