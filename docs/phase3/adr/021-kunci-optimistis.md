# ADR-021: Kunci optimistis dengan kolom version

- Status: diterima
- Tanggal: 2026-12-22
- Sumber: kode pada cabang kerja Fase 3; verification-log.md Fase 3
- Alat: tinjauan kode, uji otomatis lokal

## Konteks

Pemilik dapat membuka konten yang sama di dua tab atau dua perangkat. Penyimpanan otomatis memperbesar peluang saling menimpa.

## Keputusan

- Kolom `version` pada konten, media, redirect, dan pengaturan. Pembaruan memeriksa versi di dalam klausa `where` lalu menaikkannya.
- Versi tidak cocok menghasilkan `ConflictError` dan dialog yang menampilkan perbedaan isian. Pilihannya mempertahankan isian sendiri atau memuat versi terbaru.
- Status lead memakai compare-and-set pada status lama, karena status adalah satu-satunya kolom yang berubah.
- Penyimpanan urutan membawa versi setiap baris. Satu baris yang berubah atau terhapus menolak seluruh urutan, dan halamannya menawarkan Muat urutan terbaru.
- Perubahan sistem (perbaikan tautan internal, penerbitan terjadwal) ikut menaikkan versi.

## Alternatif

- Kunci pesimistis: meninggalkan kunci yatim saat tab ditutup.
- Yang terakhir menang: menghilangkan tulisan tanpa pemberitahuan.
- Penggabungan otomatis: terlalu rumit untuk satu pengguna.

## Konsekuensi

Setiap formulir harus membawa versi. Formulir yang lama terbuka dapat konflik karena perubahan sistem, dan itu disengaja.

## Tingkat keyakinan

tinggi
