# 08d Sistem Gerak

- Status: siap disetujui bersama konsep desain
- Tanggal: 2026-10-25
- Sumber: ukuran bundel terukur lokal dengan esbuild 0.28.2 dan gzip -9 (2026-10-25); registry npm (https://registry.npmjs.org, diakses 2026-10-25); brief Fase 0 (WP9)
- Alat: esbuild, gzip

## 1. Ringkasan temuan

- Gerak dirancang sebagai koreografi: satu momen penanda (hero Perakit), satu narasi gulir (lini perakitan), umpan balik aksi. Tidak ada animasi masuk per section.
- Anggaran JavaScript gerak pada jalur kritis: **12 KB gzip** [Asumsi, dikunci setelah profiling]. Dasar: motion/mini animate 3,4 KB terukur, sisanya kode sendiri.
- Narasi gulir memakai animasi CSS berbasis gulir sebagai peningkatan progresif dengan cadangan statis; GSAP dan Lenis tidak dipakai awal.

## 2. Asumsi

- [Asumsi] Android kelas menengah dengan Chrome sebagai perambah dominan; dukungan animasi berbasis gulir pada perambah lain dicek di MDN atau caniuse saat implementasi [Inferensi].
- [Asumsi] Hasil profiling Fase 3 dapat mengubah angka anggaran.

## 3. Token gerak

| Token                                                                                       | Nilai                             | Penggunaan                            |
| ------------------------------------------------------------------------------------------- | --------------------------------- | ------------------------------------- |
| durasi-instan                                                                               | 100 ms                            | perubahan status kecil (tekan)        |
| durasi-cepat                                                                                | 150 ms                            | umpan balik kontrol, keluar           |
| durasi-sedang                                                                               | 240 ms                            | pasang modul, buka akordeon           |
| durasi-lambat                                                                               | 400 ms                            | pergantian blok besar (nota tercetak) |
| narasi                                                                                      | terikat gulir                     | lini perakitan                        |
| easing-standar                                                                              | cubic-bezier(0.2, 0, 0, 1)        | masuk umum                            |
| easing-keluar                                                                               | cubic-bezier(0.4, 0, 1, 1)        | keluar                                |
| easing-klik                                                                                 | cubic-bezier(0.34, 1.56, 0.64, 1) | hanya snap modul (overshoot kecil)    |
| Aturan: **keluar sekitar 70 persen dari durasi masuk** (keluar lebih cepat daripada masuk). |

## 4. Micro-interaction (150 sampai 300 ms)

| Aksi                        | Respons                                                                                     | Durasi         | Properti                  |
| --------------------------- | ------------------------------------------------------------------------------------------- | -------------- | ------------------------- |
| Ketuk modul pada Perakit    | modul meluncur ke slot dan mengunci dengan overshoot kecil, label berubah menjadi terpasang | 240 ms         | transform, opacity        |
| Lepas modul                 | modul keluar, slot kosong terlihat                                                          | 150 ms         | transform, opacity        |
| Pilih jawaban penentu paket | pilihan menandai diri, pertanyaan berikutnya masuk                                          | 240 ms         | transform, opacity        |
| Hasil penentu paket         | nota estimasi tercetak dari atas ke bawah                                                   | 400 ms         | transform (klip), opacity |
| Tekan tombol                | bergeser 2 px ke bawah                                                                      | 100 ms         | transform                 |
| Buka akordeon               | isi muncul, takik label bergeser                                                            | 240 ms         | opacity, transform        |
| Kirim formulir              | tombol menampilkan status memuat, lalu konfirmasi                                           | sampai selesai | opacity                   |
| Toast                       | masuk 240 ms, keluar 150 ms                                                                 | 240 dan 150 ms | transform, opacity        |

## 5. Momen penanda: hero Perakit

Urutan (total 900 ms, sekali): bingkai statis dari server, tiga modul masuk berurutan (masing-masing 240 ms, jeda 120 ms), kunci terakhir menampilkan teks paket dan kisaran. Mulai setelah hidrasi dan tidak menunda LCP. Setelah selesai, hanya bereaksi terhadap aksi pengunjung. Tidak ada putaran otomatis, sehingga tidak ada animasi otomatis lebih dari 5 detik yang perlu tombol jeda; bila ditambahkan nanti, wajib ada kontrol jeda.

## 6. Narasi gulir: lini perakitan

Unit proyek bergerak mengikuti posisi gulir melintasi lima stasiun; tiap stasiun menyala saat dicapai. Implementasi awal: animasi CSS berbasis gulir pada transform dan opacity; cadangan: semua stasiun tampil menyala tanpa gerak. Transisi halaman: transisi dokumen asli bila didukung, durasi sampai 240 ms; tanpa itu, tanpa transisi. [Inferensi: dukungan perambah perlu dicek]

## 7. Interaksi khusus desktop dan elemen yang dibatasi

- Kursor khusus dan tombol magnetik: hanya bila perangkat mendukung hover dan penunjuk halus; tidak ada pada seluler.
- Penghitung angka: **dinonaktifkan** sampai ada angka yang terbukti; tidak ada animasi hitung pada klaim.
- Skeleton: untuk galeri contoh dan hasil formulir; menghindari lonjakan tata letak (CLS).

## 8. Aturan teknis

- Animasikan transform dan opacity saja; tidak ada animasi width, height, top, left, atau lebar huruf.
- Target 60 fps di Android kelas menengah; frame di atas 16,7 ms lebih dari 5 persen pada profil memicu penyederhanaan.
- Animasi tidak boleh menunda LCP; elemen LCP adalah teks judul atau bingkai statis.
- Anggaran JS gerak jalur kritis 12 KB gzip; sisa gerak dimuat setelah LCP.
- Pengukuran kandidat (gzip): motion/mini animate 3,4 KB; motion/react (LazyMotion, domAnimation, m) 31,3 KB; gsap inti dan ScrollTrigger 45,1 KB; lenis 5,4 KB.

## 9. Padanan prefers-reduced-motion (wajib)

| Momen                                                       | Versi gerak                   | Versi statis setara                                                               |
| ----------------------------------------------------------- | ----------------------------- | --------------------------------------------------------------------------------- |
| Hero Perakit                                                | modul meluncur dan mengunci   | semua modul tampil terpasang; tombol Pasang dan Lepas tetap berfungsi tanpa gerak |
| Lini perakitan                                              | unit bergerak mengikuti gulir | semua stasiun menyala dan unit di stasiun terakhir                                |
| Nota estimasi                                               | tercetak bertahap             | nota langsung tampil utuh                                                         |
| Akordeon                                                    | isi muncul bertahap           | isi muncul langsung                                                               |
| Toast                                                       | masuk dan keluar bergeser     | muncul dan hilang tanpa gerak                                                     |
| Jumlah informasi pada versi statis sama dengan versi gerak. |

## 10. Rencana profiling (Fase 3)

Perangkat: Android kelas menengah dengan jaringan terbatas. Ukur: INP, tugas panjang, waktu frame saat hero dan gulir, LCP dengan dan tanpa gerak. Keputusan: bila INP melebihi 200 ms atau LCP lapangan memburuk karena gerak, kurangi atau tunda animasi tersebut.

## 11. Risiko dan batasan

Anggaran 12 KB adalah asumsi; belum ada pengukuran pada perangkat nyata. Dukungan animasi berbasis gulir pada semua perambah belum diverifikasi.
