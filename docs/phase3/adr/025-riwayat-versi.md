# ADR-025: Riwayat versi berupa salinan penuh, 20 terakhir

- Status: diterima
- Tanggal: 2026-12-22
- Sumber: kode pada cabang kerja Fase 3; verification-log.md Fase 3
- Alat: tinjauan kode, uji otomatis lokal

## Konteks

Pemilik perlu membatalkan suntingan yang keliru tanpa bantuan pengembang.

## Keputusan

- Setiap simpan manual menulis salinan JSON utuh pada `content_revisions` untuk layanan, proyek, artikel, dan pengaturan. Paling banyak 20 per konten; yang tertua dihapus.
- Penyimpanan otomatis tidak menulis revisi, supaya 20 versi tidak habis dalam beberapa menit.
- Memulihkan berarti menyimpan salinan lama sebagai versi baru setelah divalidasi dengan skema terkini.
- Produk, testimoni, dan FAQ tidak punya riwayat. Untuk testimoni alasannya privasi: kutipan yang ditarik tidak boleh tertinggal di riwayat.

## Alternatif

- Menyimpan selisih: hemat ruang, tetapi rapuh saat skema berubah.
- Temporal table: tidak didukung bawaan Postgres dan menyimpan data pribadi tanpa batas.

## Konsekuensi

- Salinan yang tidak lagi cocok dengan skema tidak dapat dipulihkan utuh, dan panel menyatakannya.
- Penghapusan permanen ikut menghapus riwayat.

## Tingkat keyakinan

tinggi
