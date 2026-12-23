# ADR-016: Anggaran JS awal rute / berdasarkan baseline terukur

- Status: usulan ditarik dan digantikan ADR-032 (docs/phase4/adr), karena 38,5 KB dari baseline adalah polyfill `nomodule` yang tidak diunduh peramban modern
- Tanggal: 2026-11-08
- Sumber: brief Fase 2 (N6 anggaran awal bertanda [Asumsi], N11, bagian 10); keluaran perintah pada docs/phase2/verification-log.md (langkah c1-route-js, c1-chunk-report, c1-lighthouse-home, c1-lighthouse-design)
- Alat: Next.js 16.4.2 (Turbopack), gzip tingkat 9, Lighthouse 13.6.0 (seluler, Slow 4G simulasi, CPU 4x)

## Konteks

Brief menetapkan anggaran awal [Asumsi] yang "disetel ulang oleh pengukuran": JS awal rute `/` di bawah 170 KB gzip, JS animasi pasca-LCP di bawah 60 KB gzip, CSS awal di bawah 40 KB gzip, font sampai 90 KB, gambar hero sampai 120 KB.

Pengukuran pada keadaan saat ini (halaman sementara Fase 1 ditambah papan identitas C1, belum ada pustaka animasi):

- JS awal `/`: 190,7 KB gzip dalam 11 berkas; `/design`: 191,8 KB. [Terverifikasi: langkah c1-route-js]
- CSS awal: 8,3 KB gzip pada `/` dan 9,1 KB pada `/design`; font 39,8 KB. [Terverifikasi]
- Komposisi JS awal `/`: potongan yang memuat react-dom 71,6 KB, dua potongan runtime Next dan Turbopack 44,0 KB dan 38,6 KB, sisanya di bawah 9 KB per potongan; kode aplikasi (ikon lucide dan lainnya) di bawah 6 KB. [Inferensi: atribusi memakai penanda string pada potongan, bukan peta sumber]
- Lighthouse seluler: `/` performa 0,98, LCP 0,8 detik, CLS 0, TBT 150 ms; `/design` performa 0,95, LCP 1,1 detik, CLS 0, TBT 250 ms. [Terverifikasi: langkah c1-lighthouse-*]

Dengan demikian anggaran 170 KB sudah dilampaui oleh baseline kerangka kerja sebelum satu pun komponen Fase 2 ditambahkan.

## Keputusan (usulan)

1. Mengganti anggaran "JS awal rute /" menjadi 200 KB gzip (baseline 190,7 KB ditambah sekitar 9 KB ruang untuk kode beranda). JS animasi pasca-LCP tetap di bawah 60 KB gzip dan dimuat setelah LCP.
2. Gerbang regresi (N12): ukuran JS awal tidak boleh melampaui nilai ukur terakhir lebih dari 5 KB tanpa ADR.
3. Anggaran hasil tidak berubah: LCP sampai 2,5 detik (target 2,0), CLS sampai 0,1 (target 0,05), tanpa long task dari animasi, interaksi utama merespons dalam 200 ms.
4. Anggaran CSS, font, dan gambar hero tidak berubah.

## Alternatif

1. Mempertahankan 170 KB: ditolak. Tidak dapat dicapai oleh baseline kerangka kerja tanpa mengganti stack atau menghapus hidrasi, yang berada di luar wewenang Fase 2 (ADR Fase 1).
2. Mengurangi komponen klien lebih jauh: dipertimbangkan sebagai optimasi lanjutan; hemat kecil karena runtime React dan router Next tetap dimuat.
3. Anggaran hanya pada metrik hasil (LCP, CLS, TBT) tanpa ukuran: dipertimbangkan sebagai pelengkap, bukan pengganti, karena ukuran memberi sinyal dini sebelum pengukuran jaringan.

## Konsekuensi

- Bila disetujui: gerbang ukuran bundel N12 memakai 200 KB.
- Bila ditolak: dibutuhkan keputusan arsitektur (misalnya mengurangi runtime klien) sebelum N12, dan anggaran 170 KB dicatat sebagai tidak terpenuhi.

## Tingkat keyakinan dan batasan

- Tinggi untuk angka pengukuran; sedang untuk angka usulan 200 KB.
- Ukuran dihitung dengan gzip, bukan brotli yang umumnya dipakai CDN Vercel (brotli biasanya lebih kecil); pengukuran pada build lokal Turbopack, bukan pada penyebaran Vercel. [Belum diketahui: ukuran terkirim sebenarnya pada Vercel]
