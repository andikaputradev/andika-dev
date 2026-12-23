# ADR-037: Kartu berbagi dibuat satu rute dari judul halaman

- Status: diterima untuk C2, menunggu tinjauan pemilik
- Tanggal: 2026-12-23
- Sumber: brief Fase 4 modul H13 dan syarat C2; dokumentasi `ImageResponse` pada `node_modules/next/dist/docs`
- Alat: `next/og` dari Next.js 16.4.6, fonttools 4.69.1

## Konteks

Syarat C2 mencantumkan gambar sosial, sedangkan modulnya (H13) berada sesudah C2. Brief meminta `opengraph-image.tsx` per templat. Berkas metadata itu mengalahkan `openGraph.images`, sehingga gambar sampul atau gambar pilihan pemilik akan tertimpa.

## Keputusan

1. Bagian gambar dari H13 dimajukan ke C2.
2. Satu rute `/kartu/<jalur>.png` menghasilkan PNG 1200x630. Judul dibaca dari sumber yang sama dengan halamannya. Rute ini tidak menerima teks dari query string, sehingga pihak lain tidak dapat membuat gambar bermerek dengan kalimat sendiri.
3. Urutan gambar: gambar berbagi pada konten, sampul, gambar bawaan pada pengaturan, lalu kartu.
4. Draf memakai kartu beranda supaya judulnya tidak keluar.
5. Dua instans statis Archivo (TTF, SIL OFL 1.1) berada di `assets/og` dan dibangun `scripts/fonts/build-og.sh`. Aksara di luar font dibuang, karena `next/og` akan mengunduh font atau emoji dari pihak ketiga.

## Alternatif

| Alternatif                        | Alasan ditolak                                                   |
| --------------------------------- | ---------------------------------------------------------------- |
| `opengraph-image.tsx` per templat | menimpa sampul dan mengulang kode yang sama pada delapan templat |
| Judul lewat parameter query       | siapa pun dapat membuat gambar palsu di domain ini               |
| Transformasi teks Cloudinary      | menambah transformasi berbayar dan bergantung pada layanan luar  |

## Konsekuensi

- Kartu baru dibuat pada permintaan pertama (0,05 sampai 0,5 detik lokal), lalu disimpan sampai 5 menit atau sampai kontennya berubah.
- Media sosial menyimpan salinannya sendiri. Judul baru baru terlihat setelah salinan itu diperbarui di platform masing-masing.

## Tingkat keyakinan

tinggi
