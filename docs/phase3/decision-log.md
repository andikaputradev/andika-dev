# Log Keputusan Fase 3

- Status: berjalan
- Tanggal: 2026-12-22
- Sumber: plan.md, verification-log.md
- Alat: tinjauan kode dan dokumen

Status "diusulkan" berarti menunggu ADR pada modul terkait dan persetujuan pemilik bila disebut.

| No    | Keputusan                                                                                    | Alasan                                                                                                                  | Alternatif                                                                                             | Keyakinan | Status                        |
| ----- | -------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ | --------- | ----------------------------- |
| D3-01 | Berhenti di gerbang masuk; hanya langkah 1 alur kerja (rencana dan owner-actions) dikerjakan | setiap mutasi Fase 3 dimulai dari `requireOwner()`, yang belum ada; menebak desain auth berisiko tinggi                 | pengecualian seperti D2-01; membangun auth tanpa perintah pemilik; penjaga sementara (ditolak ADR-008) | tinggi    | berlaku                       |
| D3-02 | Nama tabel dan kolom Fase 1 dipertahankan; istilah brief dipetakan pada plan.md bagian 3     | penggantian nama bersifat destruktif dan brief melarang mengubah struktur inti tanpa ADR                                | mengganti nama lewat expand/contract                                                                   | tinggi    | berlaku                       |
| D3-03 | URL gambar berbentuk `t_<nama>/f_auto`, dan rangkaian itu yang diizinkan untuk strict        | `f_auto` di dalam transformasi bernama diabaikan                                                                        | URL bertanda tangan dari server; satu format tetap per transformasi                                    | sedang    | diusulkan, dibuktikan di C1   |
| D3-04 | Constraint izin memakai allow-list `draft` dan `archived`                                    | menutup celah status `scheduled`, juga untuk status baru lain di masa depan; aman terhadap aturan enum                  | menambah `scheduled` pada daftar larangan (gagal dalam satu transaksi)                                 | tinggi    | diusulkan, terbukti lokal     |
| D3-05 | Batas dimensi: 6000 piksel per sisi dan 25 juta piksel total                                 | batas megapiksel paket Free                                                                                             | mengecilkan gambar di klien sebelum unggah                                                             | sedang    | diusulkan, verifikasi Console |
| D3-06 | `overwrite=false` ikut ditandatangani; tanda tangan SHA-256                                  | nilai yang tidak ditandatangani dapat diubah peramban; SHA-256 didukung SDK 2.11.0                                      | SHA-1 bawaan                                                                                           | sedang    | diusulkan, dibuktikan di C1   |
| D3-07 | Tambah `@tiptap/extensions` 3.32.0                                                           | peer wajib dua ekstensi yang diminta brief                                                                              | memakai ekspor dari `@tiptap/extensions` langsung dan membuang dua paket pembungkus                    | tinggi    | diusulkan                     |
| D3-08 | Tetap memakai `crons`, bukan Vercel Schedules                                                | sesuai brief dan stabil; Schedules masih beta publik                                                                    | Schedules, yang juga berjalan di preview                                                               | sedang    | diusulkan                     |
| D3-09 | P9 dan P10 dikerjakan sebelum P5 sampai P8                                                   | formulir konten memakai editor dan panel SEO                                                                            | urutan brief dengan editor sementara (menambah kode buangan)                                           | tinggi    | diusulkan                     |
| D3-10 | `next` dinaikkan ke 16.4.6 sebelum admin dibuka                                              | tujuh advisory tingkat sedang tertambal di 16.4.5; 16.4.6 rilis patch terakhir jalur 16.4 dan berumur lebih dari 7 hari | 16.5.x (perubahan minor, tinjauan lebih besar)                                                         | tinggi    | diusulkan, menunggu pemilik   |

## Persetujuan checkpoint

| Checkpoint | Status         | Tanggal |
| ---------- | -------------- | ------- |
| C1         | belum diajukan |         |
| C2         | belum diajukan |         |
| C3         | belum diajukan |         |
