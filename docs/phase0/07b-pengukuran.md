# 07b Rencana Pengukuran

- Status: draf
- Tanggal: 2026-10-25
- Sumber: brief Fase 0 (WP8 dan WP12); tidak ada sumber eksternal baru pada berkas ini
- Alat: tinjauan meja

## 1. Ringkasan temuan

- Tiga sumber data: Search Console (properti Domain), Bing Webmaster Tools, dan GA4 dengan persetujuan pengunjung.
- Lima peristiwa konversi dan keterlibatan; satu konvensi UTM; baseline nol karena domain baru. [Asumsi]
- Data lapangan Core Web Vitals diambil dari laporan Search Console dan, bila diputuskan, alat RUM bawaan hosting. [Belum diketahui: pilihan alat RUM]

## 2. Asumsi

- [Asumsi] Situs baru: baseline impresi, klik, dan halaman terindeks adalah nol pada hari peluncuran.
- [Asumsi] Persetujuan analitik diminta lewat banner pilihan setuju atau tolak; tanpa persetujuan, GA4 tidak memuat.

## 3. Peristiwa GA4

| Peristiwa                                                                     | Pemicu                                                    | Parameter                              | Sumber KPI        |
| ----------------------------------------------------------------------------- | --------------------------------------------------------- | -------------------------------------- | ----------------- |
| wa_click                                                                      | klik tombol WhatsApp                                      | lokasi_tombol, halaman, layanan, paket | konversi utama    |
| form_submit                                                                   | formulir brief berhasil terkirim                          | layanan, anggaran_perkiraan            | konversi kedua    |
| view_price                                                                    | halaman /harga dibuka atau tabel harga terlihat 50 persen | layanan                                | minat harga       |
| portfolio_click                                                               | klik kartu contoh atau studi kasus                        | slug                                   | minat bukti       |
| scroll_75                                                                     | gulir mencapai 75 persen halaman                          | halaman                                | keterlibatan      |
| planner_complete                                                              | penentu paket menghasilkan nota estimasi                  | layanan, paket                         | keterlibatan alat |
| Data pribadi (nama, nomor, isi pesan) tidak pernah dikirim sebagai parameter. |

## 4. Konvensi UTM

Huruf kecil, tanda hubung, tanpa spasi. utm_source (google, instagram, tiktok, telegram, whatsapp, linkedin, github), utm_medium (organik, sosial, bio, referral, email), utm_campaign (nama-kampanye-bertanggal, contoh: promo-sekolah-2026-11). Tautan di bio profil sosial memakai utm_medium=bio.

## 5. Sumber data per KPI

| KPI                                        | Sumber                                            |
| ------------------------------------------ | ------------------------------------------------- |
| Impresi, klik, posisi kata kunci prioritas | Search Console (properti Domain)                  |
| Halaman terindeks                          | Search Console (Halaman) dan Bing Webmaster Tools |
| Core Web Vitals lapangan                   | Search Console (Core Web Vitals)                  |
| Klik WhatsApp per kunjungan                | GA4 (wa_click dibagi sesi)                        |
| Formulir terkirim per kunjungan            | GA4 (form_submit dibagi sesi)                     |
| Aksesibilitas                              | axe otomatis di CI dan audit manual papan ketik   |
| Skor uji pemahaman                         | catatan uji 5 detik dan uji tugas                 |

## 6. Rutinitas

Mingguan: Search Console (kueri, halaman, galat pengindeksan). Bulanan: ringkasan KPI ke 11-metrik-dan-gerbang.md. Per rilis: audit Lighthouse dan axe.

## 7. Risiko dan batasan

- Tanpa persetujuan banyak pengunjung, data GA4 akan di bawah angka sebenarnya; Search Console tetap menjadi acuan lalu lintas organik.
- Target pada 11-metrik-dan-gerbang.md adalah hipotesis kerja [Inferensi], bukan janji.
