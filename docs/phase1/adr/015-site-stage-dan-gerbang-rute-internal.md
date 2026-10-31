# ADR-015: SITE_STAGE dan gerbang rute internal /design

- Status: diterima
- Tanggal: 2026-10-30
- Sumber: brief Fase 2 (N1, bagian 3 dan 4); ADR-007, ADR-008, ADR-012; keluaran perintah pada docs/phase2/verification-log.md (langkah n1-\*)
- Alat: Next.js 16.4.2, zod 4.6.7, fast-check 4.10.2, Playwright 1.64.1

## Konteks

Produksi harus tetap menampilkan halaman sementara dan noindex sampai gerbang peluncuran Fase 6, sedangkan preview dan lokal membutuhkan beranda baru dan galeri desain. Galeri tidak boleh tersedia, terindeks, atau tercantum pada sitemap di produksi. Tahap situs perlu variabel terpisah dari `SITE_INDEXING`: indeks adalah keputusan pemilik saat peluncuran, tahap menentukan isi yang ditampilkan.

## Keputusan

- Variabel `SITE_STAGE` bernilai `coming-soon` (bawaan), `preview`, atau `live`, divalidasi zod pada `src/config/env.schema.ts`.
- Invarian yang menggagalkan boot dan build: `preview` dilarang bila `VERCEL_ENV=production`; `live` hanya boleh pada produksi (atau tanpa `VERCEL_ENV` untuk simulasi lokal); `SITE_INDEXING=enabled` mensyaratkan `SITE_STAGE=live`.
- `isDesignGalleryEnabled` aktif tepat bila `SITE_STAGE=preview` dan `VERCEL_ENV` bukan `production`. Nilai lain, termasuk nilai tak terdefinisi saat validasi dilewati, menutup galeri.
- Rute `/design` berada pada grup `(internal)` dan dirender dinamis (`connection()`). Gerbang dipanggil pada layout, `generateMetadata`, dan halaman. Respons tertutup memakai `notFound()`; metadata rute diambil lewat `generateMetadata` yang digerbang sehingga judul rute tidak bocor pada respons 404 (kebocoran ini ditemukan oleh tes e2e pertama dan diperbaiki).
- Header `X-Robots-Tag` mengikuti kebijakan global; saat indeks aktif, aturan khusus `/design/:path*` tetap memasangnya.
- Daftar awalan yang tidak boleh diindeks (`/admin`, `/api`, `/design`) berada di `src/config/routes.ts`. `robots.ts` memakainya, dan sitemap Fase 4 wajib memakai `isIndexablePath`.
- Pemilihan beranda berdasarkan tahap ditunda ke C2 (D2-02).

## Alternatif

1. Hanya `VERCEL_ENV`: ditolak. Lokal dan preview tidak dapat dibedakan dari bawaan, dan produksi pasca peluncuran tidak punya status belum rilis.
2. Layanan bendera fitur eksternal: ditolak. Menambah dependensi dan titik gagal untuk satu nilai statis.
3. Gerbang saat build (statis): ditolak. Artefak build yang dipakai ulang lintas lingkungan akan membawa keputusan lama; gerbang dinamis gagal tertutup.

## Konsekuensi

- `/design` dirender per permintaan dan tidak dapat disimpan di cache bersama (`no-store`).
- Pemilik mengisi `SITE_STAGE` per lingkungan di Vercel (owner-actions Fase 2, nomor 3). Nilai salah menggagalkan build, tidak membuka halaman.
- Peluncuran Fase 6 membutuhkan dua perubahan yang disengaja dan terpisah: `SITE_STAGE=live`, lalu `SITE_INDEXING=enabled`.
- Server e2e bergaya produksi harus memberi `DATABASE_URL_UNPOOLED` yang berbeda dari `DATABASE_URL` karena invarian Fase 1; CI Fase 1 memberi keduanya nilai sama, jadi `e2e/servers.ts` menurunkan varian berbeda.

## Bukti

Tes unit (tabel kebenaran dan properti fast-check), tes e2e tiga server (bawaan, preview, produksi), dan pembuktian aturan depcruise ada pada verification-log.md (langkah n1-\*).

## Tingkat keyakinan

Tinggi untuk logika gerbang. Sedang untuk perilaku pada Vercel karena belum dijalankan di sana. [Belum diketahui]
