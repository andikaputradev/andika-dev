# Paket Tinjauan C1: irisan vertikal situs publik

- Status: **C1 disetujui pemilik pada 2026-12-23** (D4-26)
- Tanggal: 2026-12-23
- Sumber: build lokal cabang `claude/jolly-newton-42gf7z`, varian live terindeks dengan basis data uji
- Alat: docs/phase4/verification-log.md

URL preview terlindungi belum ada karena repositori ini belum punya proyek Vercel (OA4-04). Artikel, sampulnya, dan halaman pada rekaman draf adalah contoh uji, bukan konten yang akan terbit.

## 1. Yang dibangun

Beranda, `/jasa`, empat halaman layanan, `/harga`, `/blog` dan templat artikel minimum, halaman umum, 404, pratinjau draf, metadata, JSON-LD, robots, sitemap, dan audit SEO otomatis.

## 2. Tangkapan layar

| Halaman         | 1440 terang                                     | 1440 gelap                                     | 390 terang                                     | 390 gelap                                     |
| --------------- | ----------------------------------------------- | ---------------------------------------------- | ---------------------------------------------- | --------------------------------------------- |
| Beranda         | [buka](gambar/beranda-1440-terang.webp)         | [buka](gambar/beranda-1440-gelap.webp)         | [buka](gambar/beranda-390-terang.webp)         | [buka](gambar/beranda-390-gelap.webp)         |
| Hub jasa        | [buka](gambar/jasa-1440-terang.webp)            | [buka](gambar/jasa-1440-gelap.webp)            | [buka](gambar/jasa-390-terang.webp)            | [buka](gambar/jasa-390-gelap.webp)            |
| Layanan website | [buka](gambar/layanan-1440-terang.webp)         | [buka](gambar/layanan-1440-gelap.webp)         | [buka](gambar/layanan-390-terang.webp)         | [buka](gambar/layanan-390-gelap.webp)         |
| Harga           | [buka](gambar/harga-1440-terang.webp)           | [buka](gambar/harga-1440-gelap.webp)           | [buka](gambar/harga-390-terang.webp)           | [buka](gambar/harga-390-gelap.webp)           |
| Daftar panduan  | [buka](gambar/blog-1440-terang.webp)            | [buka](gambar/blog-1440-gelap.webp)            | [buka](gambar/blog-390-terang.webp)            | [buka](gambar/blog-390-gelap.webp)            |
| Artikel         | [buka](gambar/artikel-1440-terang.webp)         | [buka](gambar/artikel-1440-gelap.webp)         | [buka](gambar/artikel-390-terang.webp)         | [buka](gambar/artikel-390-gelap.webp)         |
| 404             | [buka](gambar/tidak-ditemukan-1440-terang.webp) | [buka](gambar/tidak-ditemukan-1440-gelap.webp) | [buka](gambar/tidak-ditemukan-390-terang.webp) | [buka](gambar/tidak-ditemukan-390-gelap.webp) |

## 3. Rekaman

- [Merakit website di beranda sampai kartu paket](rekaman/perakit-ke-paket.webm) (390 piksel)
- [Penentu paket sampai nota WhatsApp](rekaman/penentu-paket.webm)
- [Pratinjau draf dibuka, ditutup, lalu 404](rekaman/pratinjau-draf.webm)

## 4. Hasil

| Pemeriksaan                      | Hasil                                                                                                |
| -------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Tes unit, komponen, integrasi    | 768 lulus                                                                                            |
| Tes ujung ke ujung               | 100 lulus                                                                                            |
| Audit SEO terindeks dan nonaktif | 0 masalah pada keduanya                                                                              |
| axe dua tema dan pelanggaran CSP | 0                                                                                                    |
| Lighthouse                       | lima templat 0,99 sampai 1,00; artikel 0,94                                                          |
| LCP                              | lima templat di bawah 1 detik; **artikel 3,11 detik pada simulasi, 1,7 detik pada pembatasan nyata** |
| JavaScript awal                  | 162,5 sampai 168,8 KB dari 170 KB                                                                    |

## 5. Keputusan yang perlu ditinjau

| Keputusan                                | Pilihan sekarang                             | Alternatif                                              |
| ---------------------------------------- | -------------------------------------------- | ------------------------------------------------------- |
| Anggaran JS (ADR-032)                    | tetap 170 KB, dihitung untuk peramban modern | hitung polyfill lama juga; perlu melonggarkan ke 200 KB |
| Kerangka pemuatan (D4-13)                | tidak ada pada halaman publik                | pasang, dengan akibat 404 tanpa isi pada HTML awal      |
| Bilah WhatsApp ponsel (D4-24)            | muncul setelah digulir                       | selalu tampil, menutupi bagian bawah layar pertama      |
| Jam balas dan biaya pihak ketiga (D4-17) | tidak ditampilkan                            | tampilkan setelah pemilik mengonfirmasi angkanya        |

## 6. Penyimpangan sementara

- Gambar bagikan memakai ikon merek sampai H13.
- Perubahan slug belum dialihkan pada halaman publik sampai H11.
- Navigasi belum memuat kontak, FAQ, portofolio, testimoni, dan tentang karena halamannya belum dibangun.

## 7. Pertanyaan untuk pemilik

1. Apakah tampilan dan naskah pada tangkapan layar disetujui, atau bagian mana yang diubah?
2. Apakah ADR-032 disetujui?
3. Artikel nyata pertama apa yang siap, supaya `/blog` tidak kosong di staging?
