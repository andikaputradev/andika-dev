# ADR-034: Pengukuran sendiri berupa jumlah harian tanpa kuki

- Status: diterima untuk C2, menunggu tinjauan pemilik
- Tanggal: 2026-12-23
- Sumber: brief Fase 4 modul H10; docs/phase0/07b-pengukuran.md; `docs/seo/analytics-events.md`
- Alat: web-vitals 6.2.3 (Apache-2.0), PostgreSQL 16.16

## Konteks

Pemilik perlu tahu halaman dan layanan mana yang menghasilkan klik WhatsApp dan kiriman formulir. Layanan analitik umum menambah skrip pihak ketiga, dan sebagian memerlukan persetujuan pengunjung.

## Keputusan

1. Menyimpan hanya jumlah per hari, kejadian, halaman, layanan, kelompok sumber, dan perangkat. Tidak ada kuki, pengenal pengunjung, atau catatan per kunjungan.
2. Daftar kejadian tertutup. Halaman yang tidak ada di sitemap tidak dicatat, sehingga alamat sembarang tidak memenuhi tabel.
3. Pelacak dimuat setelah halaman selesai. `web-vitals` hanya dimuat pada sekitar 10 persen kunjungan. [Asumsi]
4. Do Not Track dan Global Privacy Control dihormati.
5. Peringkat vitals dihitung server. Panel menampilkan bagian sampel baik, bukan persentil ke-75.

## Alternatif

| Alternatif              | Alasan ditolak                                                                           |
| ----------------------- | ---------------------------------------------------------------------------------------- |
| GA4                     | kuki, skrip pihak ketiga, spanduk persetujuan; tersedia bila pemilik memilihnya (OA4-10) |
| Vercel Web Analytics    | kejadian khusus bergantung pada paket berbayar [Belum diketahui, periksa paket]          |
| Menyimpan tiap kejadian | mendekati data pribadi dan memerlukan retensi serta pembersihan tersendiri               |

## Konsekuensi

- Pengunjung unik, sesi, dan urutan langkah tidak tersedia.
- Pemblokir iklan, pengunjung tanpa JavaScript, dan pengunjung yang menolak pelacakan tidak terhitung. Angka lebih rendah daripada kenyataan.
- Jumlah dapat dinaikkan dengan sengaja oleh pihak luar sampai batas laju. Angka ini tidak dipakai sebagai bukti pada halaman publik.

## Tingkat keyakinan

tinggi untuk privasi; sedang untuk laju sampel vitals
