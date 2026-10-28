# 10 Kepatuhan dan Risiko

- Status: draf (butuh tinjauan ahli hukum; bukan nasihat hukum)
- Tanggal: 2026-10-25
- Sumber: https://support.google.com/googleplay/android-developer/answer/14151465 (diakses 2026-10-25); 05-penawaran.md; 06-pesan-dan-naskah.md; brief Fase 0 (WP11)
- Alat: tinjauan meja; STRIDE ringkas
- Rujukan hukum (nama saja; pasal dan pembaruan wajib diverifikasi): UU Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi; UU perlindungan konsumen; UU ITE beserta perubahannya; peraturan perdagangan melalui sistem elektronik [Belum diketahui: nomor dan pasal tidak diverifikasi pada sesi ini]

## 1. Ringkasan temuan

- 18 risiko dicatat. Sebelum mitigasi, 3 berada pada tingkat tinggi (R-01, R-03, R-07); sesudah mitigasi tidak ada yang tinggi bila mitigasi dijalankan. Semua mitigasi tinggi bergantung pada tindakan pemilik.
- Risiko terbesar: akun Play Console bersama (satu pelanggaran dapat memengaruhi semua aplikasi klien) dan penyalahgunaan layanan koding untuk karya akademik.
- Beberapa dasar kebijakan belum diverifikasi pada sesi ini (kebijakan Spam Google Play, verifikasi pengembang Android, Business Profile, ketentuan Vercel); ditandai [Belum diketahui].

## 2. Kriteria penilaian

Kemungkinan (K): 1 sangat jarang, 2 jarang, 3 mungkin, 4 sering, 5 hampir pasti. Dampak (D): 1 sepele, 2 kecil, 3 sedang (kerugian terbatas atau koreksi mudah), 4 besar (kerugian uang, reputasi, atau sanksi platform), 5 berat (kehilangan akun, sengketa hukum, atau kerugian lintas klien). Skor = K dikali D. Tingkat: 1 sampai 6 rendah; 8 sampai 12 sedang; 15 sampai 25 tinggi.

## 3. Matriks risiko

| ID   | Risiko                                                                                                                                                                       | K   | D   | Skor      | Pemilik                | Mitigasi                                                                                                                 | Residual  |
| ---- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --- | --- | --------- | ---------------------- | ------------------------------------------------------------------------------------------------------------------------ | --------- |
| R-01 | Klaim proyek, klien, atau testimoni tidak terbukti                                                                                                                           | 4   | 4   | 16 tinggi | Pemilik                | gerbang bukti (09), angka hanya bila terverifikasi, tanpa testimoni karangan                                             | 8 sedang  |
| R-02 | Pelanggaran pelindungan data pribadi (formulir, analitik, retensi, penyedia luar negeri)                                                                                     | 3   | 4   | 12 sedang | Pemilik dan ahli hukum | pemberitahuan privasi, persetujuan, data seperlunya, retensi tertulis, daftar penerima, tinjauan hukum                   | 6 rendah  |
| R-03 | Akun Play Console bersama: pelanggaran satu aplikasi klien dapat menangguhkan akun dan semua aplikasi lain                                                                   | 3   | 5   | 15 tinggi | Pemilik                | seleksi kelayakan aplikasi, penolakan yang berisiko, klausul klien, kebijakan transfer, opsi akun milik klien            | 10 sedang |
| R-04 | Model unggah atas nama pihak lain berbenturan dengan kebijakan Spam atau Fungsi Minimum Google Play (aplikasi dari alat atau templat atas nama orang lain) [Belum diketahui] | 3   | 4   | 12 sedang | Pemilik                | verifikasi kebijakan sebelum layanan dibuka; hanya aplikasi dengan fungsi substansial; dokumentasikan peran              | 8 sedang  |
| R-05 | WebView tanpa izin pemilik situs atau tanpa fungsi layak                                                                                                                     | 3   | 3   | 9 sedang  | Pemilik                | syarat kelayakan tertulis, pemeriksaan sebelum unggah                                                                    | 4 rendah  |
| R-06 | Aturan verifikasi pengembang Android memengaruhi pengiriman APK di luar Play [Belum diketahui]                                                                               | 3   | 3   | 9 sedang  | Pemilik                | tidak mengirim APK di luar Play sebelum aturan diverifikasi                                                              | 4 rendah  |
| R-07 | Layanan koding dipakai untuk karya akademik                                                                                                                                  | 4   | 4   | 16 tinggi | Pemilik                | batas pemosisian di copy, pernyataan tujuan pada formulir, klausul syarat, hak menolak, kata kunci akademik dikecualikan | 8 sedang  |
| R-08 | Istilah "joki" mengundang permintaan akademik dan berisiko pada iklan atau reputasi                                                                                          | 3   | 3   | 9 sedang  | Pemilik                | keputusan D-07 (pembingkaian dan pembatasan), tinjau kebijakan iklan sebelum beriklan [Belum diketahui]                  | 6 rendah  |
| R-09 | Hak cipta aset (huruf, ikon, ilustrasi, foto, animasi)                                                                                                                       | 2   | 3   | 6 rendah  | Pemilik                | asset register, tanpa foto stok, hanya lisensi komersial terverifikasi                                                   | 3 rendah  |
| R-10 | Klaim iklan menyesatkan (absolut, peringkat, "terbaik")                                                                                                                      | 2   | 4   | 8 sedang  | Pemilik                | aturan mutlak, tinjauan copy sebelum terbit                                                                              | 4 rendah  |
| R-11 | Pelanggaran kebijakan spam Google Search (halaman kota massal, konten otomatis)                                                                                              | 2   | 4   | 8 sedang  | Pemilik                | satu halaman lokal bersyarat, konten dari pengalaman nyata, tanpa halaman massal                                         | 4 rendah  |
| R-12 | Sengketa kepemilikan kode atau aplikasi                                                                                                                                      | 3   | 3   | 9 sedang  | Pemilik                | syarat layanan, serah terima tertulis, kebijakan transfer                                                                | 4 rendah  |
| R-13 | Ketentuan penyedia hosting (termasuk Vercel) untuk situs klien [Belum diketahui]                                                                                             | 3   | 3   | 9 sedang  | Pemilik                | akun hosting atas nama klien; verifikasi syarat penggunaan komersial                                                     | 4 rendah  |
| R-14 | Keamanan admin dan data lead                                                                                                                                                 | 3   | 4   | 12 sedang | Pemilik                | STRIDE (bagian 4), autentikasi kuat, pembatasan laju, log audit, cadangan                                                | 6 rendah  |
| R-15 | Legalitas usaha, pajak, dan kecakapan hukum pihak yang menandatangani kontrak [Belum diketahui]                                                                              | 3   | 4   | 12 sedang | Pemilik dan ahli hukum | verifikasi status izin usaha dan pajak, tinjauan hukum atas kontrak                                                      | 6 rendah  |
| R-16 | Business Profile tidak layak atau ditangguhkan                                                                                                                               | 3   | 2   | 6 rendah  | Pemilik                | daftar hanya bila ada interaksi tatap muka; verifikasi pedoman                                                           | 2 rendah  |
| R-17 | Kapasitas melebihi kemampuan (keterlambatan, pengembalian dana)                                                                                                              | 3   | 3   | 9 sedang  | Pemilik                | batas antrean, jadwal tertulis, uang muka bertahap                                                                       | 6 rendah  |
| R-18 | Keputusan desain dan naskah belum teruji pengguna                                                                                                                            | 3   | 2   | 6 rendah  | Pemilik                | jalankan uji 5 detik dan uji tugas sebelum Fase 2                                                                        | 3 rendah  |

## 4. STRIDE ringkas untuk /admin dan lead

| Ancaman                                                                                 | Contoh                         | Kontrol                                                                   |
| --------------------------------------------------------------------------------------- | ------------------------------ | ------------------------------------------------------------------------- |
| Spoofing                                                                                | pengambilalihan akun admin     | autentikasi kuat dengan faktor kedua, tanpa pendaftaran publik            |
| Tampering                                                                               | manipulasi formulir atau harga | validasi di server, token anti-CSRF, paket harga hanya dapat diubah admin |
| Repudiation                                                                             | perubahan tanpa jejak          | log audit perubahan admin                                                 |
| Information disclosure                                                                  | kebocoran data lead            | akses minimum, enkripsi saat transit, retensi, tanpa data sensitif di log |
| Denial of service                                                                       | banjir permintaan formulir     | pembatasan laju, perlindungan bot                                         |
| Elevation of privilege                                                                  | akses admin melalui rute lain  | satu peran admin, header noindex dan autentikasi pada seluruh rute admin  |
| [Inferensi: fitur spesifik Better Auth diverifikasi pada dokumentasi saat implementasi] |

## 5. Daftar tinjauan hukum untuk Syarat Layanan dan Kebijakan Privasi

Pertanyaan untuk ahli hukum: (1) apakah klausul pembatalan dan pengembalian dana memenuhi aturan perlindungan konsumen; (2) bentuk persetujuan pemrosesan data dan dasar pemrosesan lain; (3) retensi data dan kewajiban pembukuan; (4) transfer data ke luar negeri oleh penyedia; (5) batasan tanggung jawab yang sah; (6) forum penyelesaian sengketa dan domisili hukum; (7) kecakapan hukum pihak penandatangan; (8) klausul layanan Play Store dan risiko akun bersama; (9) klausul koding dan hak menolak. Naskah draf ada pada 06 bagian 7 dan 8.

## 6. Risiko dan batasan

Penilaian K dan D adalah penilaian penyusun. Dokumen ini bukan nasihat hukum.
