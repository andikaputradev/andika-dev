# ADR-030: Rute publik statis dengan cache bertag, 404 utuh, dan pengalihan huruf besar

- Status: diterima
- Tanggal: 2026-12-23
- Sumber: brief Fase 4 bagian 3 dan 6 (H2); dokumentasi Next.js 16.4.6 pada `node_modules/next/dist/docs`; kode sumber Next.js 16.4.6 terpasang (`app-render`); docs/phase4/verification-log.md
- Alat: Next.js 16.4.6 (Turbopack), Playwright 1.64.1, PostgreSQL 16.16 lokal

## Konteks

Halaman publik harus cepat dan dapat diindeks, sedangkan isinya dikelola lewat panel admin. Perubahan harus tampil segera setelah terbit, draf tidak boleh bocor ke cache bersama, dan alamat yang salah harus memberi 404 dengan isi yang dapat dibaca tanpa JavaScript.

## Keputusan

1. **Lapisan baca.** Halaman hanya memanggil `src/features/*/public`, yang mengembalikan DTO. Aturan dependency-cruiser `public-pages-read-api` menolak impor `src/server` dari halaman publik.
2. **Cache.** `unstable_cache` dengan tag per entitas dan `revalidate` 300 detik, dibungkus `cache()` React. Kunci memuat SHA rilis dan `SITE_STAGE`, sehingga dua rilis atau dua tahap tidak berbagi hasil. `cacheComponents` tidak diaktifkan.
3. **Invalidasi.** Mutasi admin memanggil invalidasi tag yang sudah ada sejak Fase 3. Batas 300 detik hanya berlaku bagi konten terjadwal bila job penerbitan terlambat.
4. **Draf.** `/api/draft` memeriksa token, menyalakan `draftMode`, dan menyimpan token pada kuki httpOnly terpisah. Pembaca draf memeriksa ulang jalur pada token, sehingga satu tautan hanya membuka satu halaman. `/api/draft/exit` memakai POST dengan pemeriksaan Origin.
5. **404.** Halaman yang datanya tidak ada merender `MissingPage`: `notFound()` di dalam batas `Suspense` yang fallback-nya adalah isi halaman 404. Hasilnya status 404 dengan isi lengkap pada HTML awal.
6. **Tanpa `loading.tsx` publik.** Berkas dari fase sebelumnya dihapus. Seluruh halaman dirender sebelumnya, dan kerangka pemuatan justru menggantikan isi 404 pada HTML awal.
7. **Huruf besar.** `src/proxy.ts` mengalihkan jalur publik yang memuat huruf besar ke huruf kecil dengan 308. Matcher hanya mencocokkan jalur seperti itu, sehingga permintaan biasa tidak melewati proxy. Ini **memperluas** keputusan Fase 1 yang membatasi proxy pada `/admin`.

## Alternatif

- `cacheComponents` dengan `use cache`: arah resmi Next.js, tetapi mengubah perilaku seluruh rute admin. Ditunda sampai ada alasan terukur.
- `permanentRedirect` pada halaman untuk huruf besar: dicoba dan ditolak, karena respons ISR pertama mengirim dua header `location` yang sama.
- `notFound()` tanpa `Suspense`: dicoba dan ditolak, karena badan HTML kosong sampai JavaScript berjalan.
- Rendering dinamis: menghilangkan cache CDN dan menaikkan biaya fungsi serta beban basis data.

## Konsekuensi

- Build dengan `SITE_STAGE` preview atau live memerlukan basis data yang sudah dimigrasi dan dapat dijangkau.
- Setiap alamat asing pada `/[...path]` menulis satu hasil ISR. [Inferensi] Pemindai otomatis dapat menaikkan biaya tulis; mitigasinya aturan laju pada firewall Vercel (Fase 6).
- `fetch-cache` hasil build e2e lama dapat berisi data basis data uji sebelumnya. Skrip `build:e2e` menghapusnya sebelum membangun. Pada Vercel, kunci berisi SHA rilis mencegah hal yang sama.
- `/kontak` (H9) tetap menjadi pengecualian dinamis dengan CSP bernonce.

## Kondisi yang menggugurkan

Bila Next.js mengubah status respons untuk `notFound()` di dalam `Suspense`, uji `situs.spec.ts` dan audit SEO akan gagal dan keputusan 5 harus ditinjau ulang.

## Tingkat keyakinan

tinggi untuk lapisan baca, draf, dan pengalihan; sedang untuk pola 404 karena bergantung pada perilaku versi terpasang
