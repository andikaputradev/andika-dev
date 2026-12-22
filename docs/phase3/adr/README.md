# Indeks ADR Fase 3

- Status: diterima; ADR-019, ADR-020, dan ADR-026 menunggu pembuktian pada checkpoint C1
- Tanggal: 2026-12-22
- Sumber: berkas ADR pada folder ini; ADR 001 sampai 016 pada `docs/phase1/adr`
- Alat: tinjauan kode

"Diterima" berarti diputuskan agen di bawah perintah pemilik tanggal 2026-12-22 untuk menyelesaikan fase ini. Pemilik dapat membatalkannya pada checkpoint.

| No                                            | Keputusan                                                                      | Status                           | Keyakinan                                                                      |
| --------------------------------------------- | ------------------------------------------------------------------------------ | -------------------------------- | ------------------------------------------------------------------------------ |
| [017](017-autentikasi-pemilik-dengan-totp.md) | Autentikasi pemilik tunggal dengan TOTP wajib                                  | diterima                         | tinggi untuk logika (teruji integrasi dan e2e), sedang untuk operasi di Vercel |
| [018](018-csp-nonce-untuk-admin.md)           | CSP bernonce untuk admin dan kebijakan statis untuk publik                     | diterima                         | tinggi untuk admin, sedang untuk publik                                        |
| [019](019-arsitektur-media-dan-adaptor.md)    | Arsitektur media: unggah langsung bertanda tangan lewat port MediaStorage      | diterima, menunggu pembuktian C1 | tinggi untuk kode, [Belum diketahui] untuk perilaku Cloudinary nyata           |
| [020](020-transformasi-bernama.md)            | Pengiriman gambar dengan 32 transformasi bernama                               | diterima, menunggu pembuktian C1 | sedang sampai dibuktikan di C1                                                 |
| [021](021-kunci-optimistis.md)                | Kunci optimistis dengan kolom version                                          | diterima                         | tinggi                                                                         |
| [022](022-penjadwalan-dan-job.md)             | Penjadwalan berbasis waktu baca dan job idempoten bersewa                      | diterima                         | tinggi untuk logika, sedang untuk keandalan cron Vercel                        |
| [023](023-skema-teks-kaya.md)                 | Teks kaya sebagai JSON tervalidasi, bukan HTML atau MDX                        | diterima                         | tinggi                                                                         |
| [024](024-strategi-redirect.md)               | Redirect di basis data, dibuat dalam transaksi yang sama dengan perubahan slug | diterima                         | tinggi                                                                         |
| [025](025-riwayat-versi.md)                   | Riwayat versi berupa salinan penuh, 20 terakhir                                | diterima                         | tinggi                                                                         |
| [026](026-titik-fokus.md)                     | Titik fokus otomatis, bukan manual                                             | diterima, ditinjau ulang pada C1 | sedang                                                                         |
| [027](027-jalur-mutasi-tunggal.md)            | Satu jalur mutasi: defineAction, layanan, uow.mutate, dan tag cache            | diterima                         | tinggi                                                                         |
| [028](028-layanan-keamanan-siber-dan-web3.md) | Keamanan Siber dan Web3 dipertahankan sebagai jenis layanan                    | diterima, diputuskan pemilik     | tinggi untuk skema, [Belum diketahui] untuk kesiapan operasional               |

| ADR lama                                               | Hubungan              |
| ------------------------------------------------------ | --------------------- |
| ADR-008 admin tertutup secara bawaan                   | dipenuhi oleh ADR-017 |
| ADR-012 header keamanan dan rencana CSP                | digantikan ADR-018    |
| ADR-013 tabel articles dan pilihan MDX atau basis data | ditutup ADR-023       |
