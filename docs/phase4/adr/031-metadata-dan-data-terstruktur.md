# ADR-031: Metadata terpusat dan satu graf data terstruktur per halaman

- Status: diterima
- Tanggal: 2026-12-23
- Sumber: brief Fase 4 bagian 3 dan 6 (H2, H12, H15); docs/phase0/04-ia-url.md; schema.org lewat tipe `schema-dts` 2.1.0
- Alat: `src/lib/seo`, `scripts/seo-audit.ts`, Vitest, Playwright

## Konteks

Metadata dan JSON-LD harus sama dengan isi yang terlihat. Bila tiap halaman menyusunnya sendiri, harga atau tanggal pada data terstruktur mudah berbeda dari halaman.

## Keputusan

1. `buildMetadata` menyusun judul, deskripsi, canonical absolut, robots, dan Open Graph dari DTO yang sama dengan isi halaman. Canonical tidak pernah memuat parameter kueri.
2. Selama `SITE_INDEXING` bukan `enabled`, semua halaman `noindex` dan robots menutup semuanya.
3. Setiap halaman memuat satu `@graph`: `Organization`, `Person`, `WebSite`, lalu `WebPage` atau turunannya, `BreadcrumbList` kecuali beranda, dan entitas halaman (`Service`, `BlogPosting`). Rujukan antarsimpul memakai `@id`.
4. `Offer` hanya dibuat dari paket yang harganya tampil. Harga tunggal memakai `price`; rentang atau harga per satuan memakai `PriceSpecification` atau `UnitPriceSpecification` dengan `minPrice` dan `maxPrice` dalam IDR.
5. Tipe organisasi tetap `Organization`. `ProfessionalService` hanya aktif bila pemilik menampilkan alamat publik.
6. Tidak ada `FAQPage`, `HowTo`, `SearchAction`, `Review`, atau `AggregateRating`.
7. Serialisasi melewati satu komponen yang meloloskan karakter `<`, `>`, `&`, U+2028, dan U+2029.
8. Audit membandingkan hasil akhir pada HTML, bukan pada kode: canonical, judul dan deskripsi unik, satu H1, `@id` unik, rujukan terselesaikan, jangkar tautan, dan header.

## Alternatif

- Beberapa blok JSON-LD per halaman: sah, tetapi rujukan silang lebih sulit diperiksa.
- Objek JSON tanpa tipe: dependensi berkurang, tetapi salah nama properti baru terlihat pada alat luar.

## Konsekuensi

- Sampai H13 selesai, gambar Open Graph memakai ikon merek 512 piksel dan kartu Twitter `summary`. Ini penyimpangan sementara dari ukuran 1200x630.
- Uji Rich Results Google memerlukan URL publik, sehingga hasilnya [Belum diketahui] sampai preview tersedia. Data terstruktur yang sah tidak menjamin tampilan hasil kaya.

## Tingkat keyakinan

tinggi
