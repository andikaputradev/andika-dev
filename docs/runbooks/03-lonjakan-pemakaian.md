# Lonjakan Pemakaian atau Transformasi Mencurigakan

Pemicu: dasbor menampilkan **Kritis**, email peringatan Cloudinary, atau persentase naik lebih dari 10 poin dalam sehari tanpa unggahan besar. [Asumsi untuk ambang 10 poin]

## Menahan (kerjakan dulu)

1. Konsol Cloudinary, Settings, Security: pastikan **Strict Transformations** aktif. Tanpa ini, siapa pun dapat membuat varian gambar tak terbatas lewat alamat publik.
2. Pastikan tidak ada upload preset bermode Unsigned.
3. Hentikan unggahan baru: Vercel, setel `MEDIA_UPLOADS_ENABLED` ke `false` pada lingkungan yang bermasalah, lalu deploy ulang. Media yang ada tetap tampil dan tetap dapat dipilih.
4. Bila kunci API dicurigai bocor, nonaktifkan kunci itu sekarang (runbook 01).

Catatan: tanda tangan yang sudah terbit sebelum sakelar dimatikan tetap diterima Cloudinary sampai kedaluwarsa, sekitar satu jam sejak diterbitkan. [Terverifikasi sebagian] Hanya menonaktifkan kunci API yang menghentikannya seketika.

## Menyelidiki

1. Konsol Cloudinary, laporan penggunaan: tentukan apakah yang naik adalah penyimpanan, pengiriman, atau transformasi.
2. **Penyimpanan naik**: panel, **Log audit**, saring tindakan pendaftaran media. Bandingkan dengan jumlah aset di konsol. Selisih besar berarti unggahan dari luar panel.
3. **Transformasi naik**: cari nama transformasi yang bukan `site_...`. Bila ada, Strict Transformations pernah tidak aktif.
4. **Pengiriman naik**: periksa perujuk (referrer). Gambar mungkin ditautkan langsung dari situs lain; aktifkan pembatasan perujuk bila paketnya mendukung. [Belum diketahui]

## Memulihkan

1. Hapus aset asing pada awalan lingkungan yang bermasalah lewat konsol, setelah dicocokkan dengan runbook 05.
2. Setel `MEDIA_UPLOADS_ENABLED` kembali ke `true` dan deploy ulang.
3. Catat waktu mulai, penyebab, dan tindakan. Bila kunci terbukti bocor, perlakukan sebagai insiden keamanan (`docs/phase1/runbook.md`).
