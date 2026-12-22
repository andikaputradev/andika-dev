# ADR-018: CSP bernonce untuk admin dan kebijakan statis untuk publik

- Status: diterima
- Tanggal: 2026-12-22
- Sumber: kode pada cabang kerja Fase 3; verification-log.md Fase 3
- Alat: tinjauan kode, uji otomatis lokal

## Konteks

ADR-012 menunda CSP karena nonce memaksa rendering dinamis. Halaman publik statis, sedangkan panel admin memang dinamis dan memegang hak tertinggi.

## Keputusan

Dua kebijakan.

- `/admin`: `src/proxy.ts` membuat nonce per permintaan; `script-src` memakai nonce dan `strict-dynamic`; `frame-ancestors 'none'`.
- Rute pratinjau admin: kebijakan yang sama, tetapi `frame-ancestors 'self'` karena ditampilkan di dalam bingkai seluler, tablet, dan desktop.
- Publik: header statis dari `next.config`, `script-src 'self' 'unsafe-inline'`, supaya halaman tetap statis.
- `style-src-attr 'unsafe-inline'` diperlukan pustaka seret dan editor. `upgrade-insecure-requests` hanya pada https.
- `connect-src` admin memuat `api.cloudinary.com` untuk unggah langsung; `img-src` memuat `res.cloudinary.com`.

ADR ini menggantikan ADR-012.

## Alternatif

- Nonce di semua rute: mematikan halaman statis dan menambah biaya fungsi.
- Hash lewat SRI eksperimental Next.js: belum stabil. [Belum diverifikasi ulang]

## Konsekuensi

- Admin tidak punya skrip pihak ketiga; menambahkannya memerlukan perubahan kebijakan.
- Kebijakan publik tidak menghentikan skrip sisipan. Risikonya dibatasi karena teks kaya tidak pernah menjadi HTML mentah. Fase 4 perlu meninjau ulang bila formulir publik menampilkan kembali masukan pengunjung.

## Tingkat keyakinan

tinggi untuk admin, sedang untuk publik
