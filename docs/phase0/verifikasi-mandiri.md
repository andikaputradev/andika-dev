# Verifikasi Mandiri (bagian 7 brief)

- Status: siap disetujui
- Tanggal: 2026-10-25
- Sumber: skrip pemeriksaan Python dijalankan pada seluruh berkas docs/phase0; registry npm (https://registry.npmjs.org, diakses 2026-10-25)
- Alat: Python 3 (pemindaian teks, json.loads, modul csv), esbuild 0.28.2, gzip

## 1. Hasil pemeriksaan otomatis

| Pemeriksaan                                            | Metode                                                    | Hasil                                                                                                    |
| ------------------------------------------------------ | --------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| Tidak ada em dash, en dash, panah, titik tengah        | pemindaian karakter pada 25 berkas                        | 0 kemunculan (pindai akhir)                                                                              |
| Tidak ada penanda pekerjaan tertunda atau teks sisipan | pemindaian empat kata kunci pencarian pada seluruh berkas | 0 kemunculan                                                                                             |
| Header status, tanggal, sumber pada semua berkas .md   | pemindaian                                                | semua berkas memiliki                                                                                    |
| JSON-LD pada 07-seo-teknis.md valid                    | json.loads                                                | valid                                                                                                    |
| Panjang title dan meta (10 halaman)                    | penghitung karakter                                       | title 47 sampai 59; meta 138 sampai 156                                                                  |
| CSV konsisten                                          | modul csv                                                 | 188 baris kata kunci dan 15 baris aset, jumlah kolom konsisten                                           |
| Tidak ada dua halaman dengan kata kunci utama sama     | skrip                                                     | 37 halaman, masing-masing satu kata kunci utama; 188 kata kunci unik                                     |
| Harga konsisten antara 05 dan 06                       | pencocokan 17 angka harga                                 | seluruhnya ada pada kedua berkas                                                                         |
| Kalimat naskah rata-rata 20 kata atau kurang           | penghitung kata pada naskah beranda dan layanan           | rata-rata 9,4 kata; maksimum 27; 135 kalimat                                                             |
| Klaim absolut pada naskah                              | pencarian "terbaik", "termurah", "100%", "pasti"          | tidak ada klaim; kata hanya muncul pada pedoman gaya dan pada pertanyaan FAQ yang dijawab tidak menjamin |
| Kontras palet                                          | rumus WCAG 2.x                                            | 27 pasangan dihitung; semua teks yang dipakai lolos 4,5 banding 1                                        |

## 2. Pemeriksaan manual dan status

| Butir brief                                                      | Status                       | Catatan                                                                                                                                                                                                                                                           |
| ---------------------------------------------------------------- | ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Setiap klaim penting berlabel                                    | terpenuhi pada tinjauan      | label Terverifikasi, Inferensi, Asumsi, Belum diketahui dipakai pada semua berkas                                                                                                                                                                                 |
| Setiap angka memiliki sumber atau [Belum diketahui]              | terpenuhi pada tinjauan      | harga berlabel Asumsi; volume dan kesulitan berupa tingkat relatif Inferensi                                                                                                                                                                                      |
| Semua tautan dibuka dan tanggal akses dicatat                    | **terpenuhi sebagian**       | dibuka: naz-media.com, bilcode.id, infiniti.id, daftar ProductNation, halaman bantuan Play Console (lewat hasil pencarian), registry npm. Tidak dibuka: web.dev, w3.org, teks lisensi GSAP, profil sosial dan situs pemilik; semuanya ditandai untuk diverifikasi |
| Nama, nomor, dan akun kontak konsisten dengan bagian 2           | terpenuhi                    | WhatsApp, email, nama merek, pemilik, domain, handle                                                                                                                                                                                                              |
| Setiap aset berlisensi komersial                                 | **terpenuhi sebagian**       | Archivo (OFL-1.1), Lucide (ISC), Motion (MIT) terverifikasi pada field registry; shadcn/ui dan Radix belum                                                                                                                                                        |
| Setiap halaman satu tujuan dan satu CTA                          | terpenuhi pada 04            | uji pengguna belum dijalankan                                                                                                                                                                                                                                     |
| Daftar tinjauan desain                                           | terpenuhi pada tinjauan meja | uji tanpa logo oleh peninjau manusia belum dijalankan                                                                                                                                                                                                             |
| Keterbacaan naskah diuji terhadap persona                        | **belum**                    | butuh responden manusia (jalur di 06 bagian 9)                                                                                                                                                                                                                    |
| Tidak ada klaim absolut, janji peringkat, atau klaim tanpa bukti | terpenuhi                    | angka proyek dan klien dimatikan sampai terbukti                                                                                                                                                                                                                  |

## 3. Kejujuran status pelaksanaan

- Tidak ada kode aplikasi produksi yang ditulis. Pengukuran bundel memakai berkas uji sementara di luar keluaran.
- Prototipe HTML opsional untuk gerak hero tidak dibuat.
- Pengukuran PageSpeed Insights, Lighthouse, dan fitur SERP tidak dilakukan (alat tidak tersedia).
- Kecukupan glyph huruf untuk teks Indonesia tidak diuji secara visual.
