# Pemulihan Konten dan Media

## Masih di Sampah (kurang dari 30 hari)

Pakai panel: daftar konten atau **Media**, buka **Sampah**, tekan **Pulihkan**. Konten kembali sebagai draf. Panduan: `docs/admin/06-hapus-dan-pulihkan.md`.

## Isi tertimpa, konten masih ada

Buka konten, **Riwayat versi**, bandingkan, lalu pulihkan. Tersedia untuk layanan, proyek, artikel, dan pengaturan, 20 versi terakhir. Produk, testimoni, dan FAQ tidak punya riwayat.

## Menghentikan penghapusan otomatis

Job `purge-media` berjalan setiap hari pukul 01.10 WIB. Bila ada yang hampir melewati 30 hari dan Anda perlu waktu, pulihkan dari Sampah; itu cara tercepat dan tidak memerlukan deploy.

## Sudah dihapus permanen

1. **Baris basis data**: pulihkan dari cadangan Neon ke cabang pemulihan pada waktu sebelum penghapusan. Lama riwayat bergantung pada paket Neon. [Belum diketahui, uji pemulihan adalah tindakan pemilik]
2. Salin hanya baris yang diperlukan. Jangan mengganti basis data produksi dengan cabang, karena perubahan setelah titik itu ikut hilang.
3. **Berkas gambar**: aset yang dihapus lewat panel hilang dari Cloudinary, kecuali fitur cadangan aset Cloudinary aktif. [Belum diketahui untuk paket Free] Unggah ulang dari berkas asli.
4. Lead yang dihapus tidak dipulihkan: penghapusan atas permintaan orangnya harus tetap berlaku, termasuk pada salinan cadangan.

Siapa menghapus apa dan kapan tercatat di **Log audit**. Log tidak dapat diubah atau dihapus, termasuk oleh aplikasi.
