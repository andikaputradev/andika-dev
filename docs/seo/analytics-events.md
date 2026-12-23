# Kamus Kejadian Pengukuran

- Status: berlaku untuk mode `ANALYTICS_MODE=first-party`
- Tanggal: 2026-12-23
- Sumber: `docs/phase0/07b-pengukuran.md`, brief Fase 4 modul H10, kode `src/features/measurement`
- Keputusan terkait: ADR-034

## 1. Ringkasan

- Situs menghitung kejadian per hari tanpa kuki, tanpa skrip pihak ketiga, dan tanpa data pribadi. Yang disimpan hanya jumlah per kombinasi hari, kejadian, halaman, layanan, sumber, dan perangkat.
- Angka adalah jumlah kejadian, bukan jumlah orang. Pengunjung unik dan sesi sengaja tidak dihitung.
- Pengunjung dengan Do Not Track atau Global Privacy Control tidak diukur. [Inferensi: kewajiban hukumnya di Indonesia belum ditemukan; dihormati sebagai praktik minimisasi]

## 2. Kejadian

| Kejadian                  | Pemicu                                                                                   | Layanan                                | Padanan di 07b     |
| ------------------------- | ---------------------------------------------------------------------------------------- | -------------------------------------- | ------------------ |
| `service_view`            | halaman `/jasa/<slug>` dibuka                                                            | slug halaman                           | tidak ada          |
| `price_view`              | tabel atau daftar paket terlihat 50 persen, atau mengisi 50 persen layar                 | slug layanan pada tabel                | `view_price`       |
| `package_finder_complete` | tiga pertanyaan penentu paket terjawab, sekali per halaman                               | slug layanan hasil                     | `planner_complete` |
| `portfolio_click`         | klik tautan ke `/portofolio/<slug>`                                                      | kosong, atau slug pada halaman layanan | `portfolio_click`  |
| `scroll_75`               | pengunjung menggulir sampai 75 persen tinggi halaman, sekali per halaman                 | kosong, atau slug pada halaman layanan | `scroll_75`        |
| `wa_click`                | klik tautan `wa.me`                                                                      | slug pada bagian tempat tombol berada  | `wa_click`         |
| `form_view`               | formulir kontak terlihat 50 persen, atau mengisi 50 persen layar                         | kosong                                 | tidak ada          |
| `form_submit_success`     | server menyatakan kiriman diterima                                                       | kosong                                 | `form_submit`      |
| `form_submit_error`       | server menolak kiriman (isian, Turnstile, batas laju) atau layanan sedang tidak tersedia | kosong                                 | tidak ada          |

Kejadian di luar daftar ini ditolak dengan status 400.

## 3. Atribut

| Atribut   | Nilai                                                                                                                                                                       |
| --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `path`    | halaman yang ada di sitemap; halaman lanjutan, tag, dan kategori diringkas menjadi templatnya (contoh `/blog/tag/[slug]`). Query dan fragmen tidak pernah dikirim           |
| `service` | slug layanan yang terbit, atau kosong                                                                                                                                       |
| `source`  | `google`, `bing`, `duckduckgo`, `instagram`, `facebook`, `tiktok`, `youtube`, `linkedin`, `github`, `telegram`, `whatsapp`, `lainnya`, atau kosong untuk kunjungan langsung |
| `device`  | `desktop` bila lebar layar sedikitnya 64 rem, selain itu `mobile`                                                                                                           |
| `day`     | tanggal WIB                                                                                                                                                                 |

Halaman yang tidak dikenal (misalnya 404) dijawab 204 dan tidak dicatat, sehingga alamat sembarang tidak dapat memenuhi tabel.

## 4. Asal kunjungan

- Dibaca saat halaman pertama dibuka: `utm_source`, `utm_medium`, dan `utm_campaign`; bila tidak ada, host perujuk dengan medium `referral`.
- Dinormalkan: huruf kecil, paling panjang 64 karakter, hanya huruf, angka, spasi, titik, garis bawah, plus, dan tanda hubung. Nilai lain dibuang.
- Disimpan di `sessionStorage` dengan kunci `asal-kunjungan` dan hilang saat tab ditutup.
- Diikutkan pada formulir kontak, sehingga lead menyimpan nilai aslinya. Pada tabel kejadian hanya kelompok sumbernya yang disimpan.

## 5. Core Web Vitals

- Pustaka `web-vitals` 6.2.3 (Apache-2.0) dimuat hanya pada sekitar 10 persen kunjungan. [Asumsi: cukup untuk melihat pola pada trafik awal; dinaikkan bila sampel terlalu kecil]
- LCP, INP, dan CLS dikirim sekali saat halaman disembunyikan, dan dihitung untuk halaman yang dimuat penuh.
- Peringkat dihitung di server: LCP 2.500 dan 4.000 ms, INP 200 dan 500 ms, CLS 0,1 dan 0,25. Klien hanya mengirim nilainya.
- Panel menampilkan persentase sampel baik, bukan persentil ke-75, karena yang disimpan hanya jumlah per peringkat dan totalnya. Bila sedikitnya 75 persen sampel baik, persentil ke-75 juga berada di ambang baik.

## 6. Batas penyalahgunaan

- `POST /api/events` dan `POST /api/vitals` hanya menerima kiriman dari asal yang sama, paling besar 2 KB, dengan skema ketat.
- Batas laju per jaringan: 60 kejadian dan 20 vitals per menit. Kunci pembatas adalah HMAC harian atas alamat jaringan, bukan alamat IP.
- Tanpa `IP_HASH_SECRET`, pengukuran tidak aktif.
- Kiriman dapat dipalsukan oleh siapa pun yang memanggil titik akhir ini dari luar peramban. Angka dipakai untuk melihat arah, bukan untuk penagihan. [Inferensi]

## 7. Cara membaca

- Rasio WhatsApp per layanan adalah `wa_click` pada `/jasa/<slug>` dibagi `service_view` halaman yang sama.
- Pemblokir skrip, JavaScript yang dimatikan, dan preferensi tidak dilacak membuat angka lebih kecil daripada kenyataan.
- Panel ada di `/admin/analitik` dengan rentang 7, 30, atau 90 hari.
- Angka harian dihapus setelah 25 bulan oleh job `retention-leads`. [Asumsi: cukup untuk membandingkan dua tahun]
