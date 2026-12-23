# ADR-032: Anggaran JS 170 KB dipertahankan dan dihitung untuk peramban modern

- Status: diusulkan (menunggu keputusan pemilik, OA4-03); gerbang CI sudah memakai angka ini
- Tanggal: 2026-12-23
- Sumber: brief Fase 4 bagian 6 (H14); docs/phase1/adr/016-anggaran-js-awal-berdasarkan-baseline.md; pengukuran pada docs/phase4/verification-log.md
- Alat: Next.js 16.4.6 (Turbopack), gzip tingkat 9, Lighthouse 13.6.0, `scripts/check-bundle-budget.ts`

## Konteks

ADR-016 mengusulkan pelonggaran anggaran JS awal dari 170 KB menjadi 200 KB karena dasar kerangka kerja terukur 190,7 KB. Pengukuran ulang menemukan bahwa 38,5 KB dari angka itu adalah satu berkas polyfill bertanda `nomodule`. Peramban yang mendukung modul ES tidak mengunduhnya. [Terverifikasi: tag pada HTML, dan berkas itu tidak muncul pada daftar permintaan jaringan Lighthouse]

| Rute                      | Peramban modern | Polyfill `nomodule` | Jumlah seluruh tag |
| ------------------------- | --------------- | ------------------- | ------------------ |
| `/`                       | 159,3 KB        | 38,5 KB             | 197,8 KB           |
| `/jasa/pembuatan-website` | 162,7 KB        | 38,5 KB             | 201,1 KB           |
| `/blog/[slug]`            | 162,7 KB        | 38,5 KB             | 201,1 KB           |

## Keputusan (usulan)

1. Anggaran tetap 170 KB gzip per templat publik, dihitung dari skrip yang benar-benar diunduh peramban modern.
2. Gerbang CI membaca statistik rute dari Next.js. Angkanya sedikit lebih besar (165,4 sampai 168,8 KB) karena mencakup potongan yang dimuat belakangan, sehingga gerbang ini lebih ketat daripada pengukuran HTML.
3. Usulan 200 KB pada ADR-016 ditarik.

## Alternatif

- Menghitung semua tag termasuk `nomodule`: anggaran 170 KB tidak tercapai tanpa mengganti kerangka kerja, padahal pengunjung tidak menanggung biayanya.
- Melonggarkan menjadi 200 KB: memberi ruang sekitar 30 KB yang tidak dibutuhkan dan menyembunyikan regresi.

## Konsekuensi

- Sisa ruang hanya 1,2 KB pada templat layanan, artikel, dan halaman umum menurut gerbang CI. Turnstile dan formulir pada H9 perlu dimuat belakangan atau anggarannya diputuskan ulang.
- Peramban tanpa dukungan modul ES mengunduh sekitar 198 sampai 201 KB.

## Tingkat keyakinan

tinggi untuk pengukuran; sedang untuk kecukupan ruang pada modul berikutnya
