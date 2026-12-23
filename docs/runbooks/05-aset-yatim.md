# Pembersihan Aset Yatim

Laporan ada pada **Media**, **Kesehatan media**. Diperbarui tiap Senin pukul 02.40 WIB, atau saat **Cocokkan sekarang** ditekan. Laporan memuat paling banyak 50 contoh per kelompok beserta jumlah totalnya.

## Yang sudah dibersihkan otomatis

Unggahan yang tidak pernah selesai didaftarkan dihapus job `prune-intents` setiap hari, setelah berumur lebih dari satu hari, hanya bila tidak ada catatan media dan hanya pada awalan lingkungan aktif.

## Aset tanpa catatan di pustaka

Penyebab umum: diunggah lewat konsol, sisa pemulihan basis data, atau unggahan dari luar.

1. Cocokkan `public_id` dengan awalan lingkungan: `andikadev/production/` untuk produksi, `andikadev/staging/` untuk preview, `andikadev/local/` untuk komputer pengembang.
2. Buka aset di konsol dan periksa isinya.
3. Masih diperlukan: unduh, lalu unggah ulang lewat panel supaya tercatat.
4. Tidak diperlukan: hapus satu per satu di konsol. Jangan memakai penghapusan massal berdasarkan awalan `andikadev/`, karena awalan itu mencakup semua lingkungan.
5. Tekan **Cocokkan sekarang** untuk memastikan jumlahnya turun.

Panel sengaja tidak menyediakan tombol hapus di sini: salah satu penyebab laporan ini adalah basis data yang tertinggal, dan dalam keadaan itu asetnya justru masih dipakai.

## Media terdaftar tanpa aset

Berkasnya hilang dari Cloudinary, misalnya terhapus lewat konsol. Buka media itu, lihat **Dipakai di**, unggah penggantinya, lalu ganti pada tiap konten.
