# 00 Ringkasan Eksekutif Fase 0

- Status: siap disetujui (empat keputusan gerbang); Fase 0 belum lulus penuh
- Tanggal: 2026-10-25
- Sumber: seluruh berkas docs/phase0; sumber primer dan sekunder tercantum pada tiap berkas (akses 2026-10-25)
- Alat: web_search, web_fetch, npm registry, Python (kontras, pemindaian), esbuild, gzip

## Ringkasan temuan

- Pembeda yang dapat dipertahankan: kisaran harga terlihat sejak layar pertama, bukti yang dapat diperiksa, batas etika yang tegas (tanpa pasar akademik), dan hero interaktif yang menunjukkan hasil. [Inferensi dari tiga pesaing yang diambil langsung]
- Pesaing lokal terdekat memasang harga masuk rendah (landing mulai Rp 500 ribu; upload Play Store Rp 150 sampai 450 ribu) dan memajang klaim 50+ proyek tanpa arsip. [Terverifikasi, 2026-10-25]
- Syarat closed test (12 penguji, 14 hari) berlaku untuk akun personal yang dibuat setelah 13 November 2023; akun 2018 berada di luar cakupan tertulis, tetapi tanggal akun harus dipastikan. [Terverifikasi di halaman bantuan Play Console, 2026-10-25]
- Klaim "50 proyek dan ratusan klien" tidak selaras secara unit dan belum berbukti; angka dimatikan sampai terverifikasi.

## Keputusan utama

1. Konsep desain **Rakit** (skor 21 dari 25), satu keluarga huruf Archivo, gerak ringan (anggaran 12 KB gzip).
2. Peta URL 17 halaman awal ditambah satu halaman lokal dan satu halaman konfirmasi; /testimoni dan halaman lokal bersyarat.
3. Paket dan harga usulan [Asumsi]: website mulai Rp 750.000, aplikasi mulai Rp 1.000.000, Play Store Rp 200.000 sampai Rp 850.000, koding mulai Rp 75.000 per konsultasi.
4. Layanan koding tetap bernama Joki Koding dengan batas tegas: tidak untuk karya akademik.
5. Markup FAQ, HowTo, Review tidak dipakai sebelum diverifikasi; Business Profile bersyarat.

## Asumsi yang dipakai

Harga, jam kerja, tarif efektif, kapasitas, retensi data, jam balas, dan seluruh target 30, 90, 180 hari berlabel [Asumsi] atau [Inferensi]. Domain dan hosting atas nama klien. Aplikasi dapat ditransfer setelah pelunasan.

## Risiko terbesar

Akun Play Console bersama (R-03), penyalahgunaan layanan koding untuk karya akademik (R-07), dan klaim proyek tanpa bukti (R-01). Ketiganya memiliki mitigasi tertulis yang bergantung pada tindakan pemilik.

## Keputusan yang menunggu persetujuan pemilik

Konsep desain (08), peta URL (04), paket dan harga (05), naskah beranda (06).

## Yang belum terpenuhi

Uji keterbacaan, uji 5 detik, dan uji tanpa logo (butuh responden), pengukuran kecepatan dan fitur SERP pesaing, verifikasi beberapa dokumen Google, serta data bukti pemilik. Rinciannya di 11-metrik-dan-gerbang.md dan open-questions.md.

## Pembaruan 2026-10-26

Pemilik menjawab delapan pertanyaan: harga disetujui, domisili Wonosobo, logo dari gambar AP, studi kasus tiga proyek diizinkan, aplikasi di akun pemilik dan dapat ditransfer, kapasitas 7 proyek besar dan 19 proyek kecil per bulan. Testimoni dummy tidak dibuat (D-23). Rinciannya di open-questions.md dan decision-log.md.

## Satu pertanyaan paling kritis

Berapa proyek per kategori layanan yang dapat Anda buktikan dengan arsip hari ini, dan berapa di antaranya boleh tampil publik dengan izin tertulis klien?
