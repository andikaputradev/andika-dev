# ADR-019: Arsitektur media: unggah langsung bertanda tangan lewat port MediaStorage

- Status: diterima, menunggu pembuktian C1
- Tanggal: 2026-12-22
- Sumber: kode pada cabang kerja Fase 3; verification-log.md Fase 3
- Alat: tinjauan kode, uji otomatis lokal

## Konteks

Berkas sampai 10 MB tidak dapat melewati Vercel Functions, yang bawaannya membatasi badan permintaan 4,5 MB. Brief melarang preset tak bertanda tangan, widget pihak ketiga, dan SVG unggahan. Sandbox agen tidak dapat menjangkau Cloudinary.

## Keputusan

- Port `MediaStorage` dengan dua adaptor: `cloudinary` dan `fake`. `dependency-cruiser` hanya mengizinkan adaptor mengimpor SDK.
- Alur: niat unggah (server, 15 menit, terikat sesi) lalu tanda tangan SHA-256, unggah langsung dari peramban, registrasi yang membaca ulang aset lewat Admin API.
- `public_id` dibuat server: `<akar>/<lingkungan>/<entitas>/<slug>-<nanoid6>`. Setiap penghapusan melewati `assertPublicIdInEnv`.
- `overwrite=false` ikut ditandatangani.
- `MEDIA_DRIVER=fake` ditolak validasi env pada preview dan produksi. Adaptor palsu memverifikasi tanda tangan dengan jalan terpisah, tetapi tidak membuktikan integrasi nyata.
- `MEDIA_UPLOADS_ENABLED=false` menghentikan penandatanganan saat biaya melonjak.

## Alternatif

- Berkas lewat server: melampaui batas badan permintaan dan menggandakan bandwidth.
- Vercel Blob: tidak menyediakan transformasi; keputusan stack Fase 1 memilih Cloudinary.
- Webhook Cloudinary untuk registrasi: menambah rute publik dan verifikasi tanda tangan masuk tanpa manfaat bagi satu pengguna.

## Konsekuensi

- Unggahan yang terputus sebelum registrasi meninggalkan aset; job `prune-intents` membersihkannya.
- Paket Free memberi satu product environment, jadi pemisahan lingkungan hanya kontrol aplikasi.
- Uji kontrak (`pnpm test:cloudinary-live`) wajib dijalankan pemilik sebelum C1.

## Tingkat keyakinan

tinggi untuk kode, [Belum diketahui] untuk perilaku Cloudinary nyata
