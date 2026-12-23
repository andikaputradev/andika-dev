# ADR-020: Pengiriman gambar dengan 32 transformasi bernama

- Status: diterima, menunggu pembuktian C1
- Tanggal: 2026-12-22
- Sumber: kode pada cabang kerja Fase 3; verification-log.md Fase 3
- Alat: tinjauan kode, uji otomatis lokal

## Konteks

Strict Transformations menolak transformasi bebas supaya kuota tidak dihabiskan pihak lain. `f_auto` diabaikan bila berada di dalam transformasi bernama. [Terverifikasi sebagian: https://cloudinary.com/documentation/named_transformations]

## Keputusan

- Enam bentuk (16x9, 4x3, 1x1, 3x4, 191x100, fit) kali lima lebar (320, 640, 828, 1080, 1600), ditambah `site_blur` dan `site_thumb_admin`: 32 transformasi.
- URL berbentuk `t_<nama>/f_auto/v<versi>/<public_id>`, dan rangkaian itulah yang diizinkan untuk strict.
- `next/image` memakai loader sendiri; pengoptimal gambar Vercel tidak dipakai.
- `pnpm media:sync` mencetak rencana; `--terapkan` menulis ke Cloudinary dan keluar 2 bila masih ada yang tertunda.
- Bentuk `fit` ditambahkan karena logo dan tangkapan layar tidak boleh terpotong.

## Alternatif

- URL bertanda tangan dari server: aman, tetapi memindahkan pembuatan URL ke server dan menyulitkan komponen klien.
- Pengoptimal gambar Vercel: biaya kedua untuk pekerjaan yang sama.

## Konsekuensi

- Menambah ukuran memerlukan sinkronisasi **sebelum** deploy; urutan terbalik membuat gambar gagal dengan kode 401.
- Lebar di luar daftar dibulatkan ke atas.
- Proyeksi kuota ada pada plan.md K3-12.

## Tingkat keyakinan

sedang sampai dibuktikan di C1
