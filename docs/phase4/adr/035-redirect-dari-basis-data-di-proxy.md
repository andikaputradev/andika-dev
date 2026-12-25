# ADR-035: Redirect dan 410 dilayani proxy dari peta di memori

- Status: diterima untuk C2, menunggu tinjauan pemilik
- Tanggal: 2026-12-23
- Sumber: brief Fase 4 modul H11; ADR-024; dokumentasi proxy pada `node_modules/next/dist/docs`
- Alat: Next.js 16.4.6, Playwright 1.64.1

## Konteks

Admin menyimpan aturan 301, 302, 307, 308, dan 410, serta membuat 301 otomatis saat slug berubah. Halaman statis tidak dapat mengirim kode itu sendiri. Percobaan memakai `redirect()` pada halaman menghasilkan header `location` ganda dan hanya mengenal 307 atau 308.

## Keputusan

1. Proxy mencari jalur pada peta di memori tiap instans. Peta dianggap segar 10 detik. Sesudahnya, permintaan berikutnya menunggu peta baru paling lama 0,3 detik; bila belum selesai, peta lama dipakai dan pembaruan berlanjut di belakang layar.
2. Pemuatan pertama paling lama ditunggu 1,5 detik, sekali per percobaan. Bila basis data gagal, permintaan diteruskan tanpa pengalihan dan percobaan berikutnya ditunda 10 detik.
3. Beranda, halaman hub, berkas metadata, dan aset tidak melewati pencarian ini.
4. Kode dikirim persis seperti disimpan. Parameter query dibawa ke tujuan internal saja.
5. 410 berupa halaman HTML mandiri dengan tautan ke beranda, daftar jasa, blog, dan kontak.
6. Pengalihan permanen boleh disimpan peramban 1 jam; yang sementara tidak disimpan.

## Alternatif

| Alternatif                                                   | Alasan ditolak                                                                               |
| ------------------------------------------------------------ | -------------------------------------------------------------------------------------------- |
| `redirects()` pada `next.config.ts`                          | setiap perubahan memerlukan deploy                                                           |
| Vercel Bulk Redirects                                        | ditolak pada ADR-024; menambah sinkronisasi dan tidak dapat diuji di luar Vercel             |
| Selalu memakai peta lama sambil memperbarui (versi awal H11) | pada trafik rendah, pengunjung atau perayap pertama setelah slug berubah selalu mendapat 404 |
| Memeriksa pada halaman 404                                   | kode terbatas, `location` ganda, dan 410 tidak mungkin                                       |

## Konsekuensi

- Perubahan aturan berlaku paling lama sekitar 10 detik kemudian pada tiap instans selama basis data menjawab dalam 0,3 detik, ditambah 1 jam pada peramban yang sudah menyimpan pengalihan permanen.
- Halaman rinci menambah satu pencarian peta di proxy, dan sekali tiap 10 detik per instans menunggu basis data sampai 0,3 detik. Biaya nyata pada Vercel [Belum diketahui].
- Saat basis data mati, alamat lama memberi 404 sampai pulih, tetapi halaman yang ada tetap terbuka.

## Tingkat keyakinan

tinggi untuk perilaku kode; sedang untuk biaya pada produksi
