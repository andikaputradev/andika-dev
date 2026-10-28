# Inventaris Data Pribadi

- Status: draf
- Tanggal: 2026-10-27
- Sumber: skema pada src/server/db/schema; docs/phase0/10-kepatuhan-risiko.md
- Alat: tinjauan meja

Pasal UU Nomor 27 Tahun 2022 wajib diverifikasi ahli hukum; ini bukan nasihat hukum.

| Tabel dan kolom                                                                           | Data pribadi                    | Tujuan                                                                  | Dasar [Belum diketahui, verifikasi]          | Retensi                                                                 | Penerima              | Akses                                      |
| ----------------------------------------------------------------------------------------- | ------------------------------- | ----------------------------------------------------------------------- | -------------------------------------------- | ----------------------------------------------------------------------- | --------------------- | ------------------------------------------ |
| `leads`: name, whatsapp, email, message, budget_range, purpose_statement, ip_hash, utm_*  | ya                              | membalas pertanyaan, menyusun estimasi, menolak pesanan koding akademik | persetujuan tercatat (`consent_recorded_at`) | 12 bulan [Asumsi] lewat `retain_until`; pekerjaan penghapusan belum ada | Vercel, Neon          | admin saja                                 |
| `audit_logs`: actor_id, ip_hash                                                           | tidak langsung                  | jejak perubahan admin                                                   | kepentingan keamanan                         | [Asumsi] 24 bulan                                                       | Vercel, Neon          | admin saja                                 |
| `testimonials`: author_name, author_role, quote, evidence_ref                             | ya (nama pemberi)               | testimoni terbit dengan izin                                            | persetujuan tercatat                         | sampai persetujuan dicabut                                              | publik setelah terbit | admin; publik hanya baris berstatus terbit |
| `evidence_records`: client_ref, storage_ref                                               | tidak langsung                  | bukti jumlah proyek dan klien                                           | kepentingan sah pemilik                      | sepanjang usaha                                                         | tidak ada             | admin saja                                 |
| `portfolio_projects`, `services`, `service_packages`, `faqs`, `articles`, `site_settings` | tidak                           | konten situs                                                            | tidak berlaku                                | tidak berlaku                                                           | publik                | admin                                      |
| Log aplikasi (pino)                                                                       | tidak, field sensitif diredaksi | operasional                                                             | kepentingan keamanan                         | sesuai penyedia log                                                     | Vercel                | pemilik                                    |

Transfer lintas batas: Vercel dan Neon (fungsi sin1 dan database Singapura) berada di luar Indonesia. [Inferensi] Pernyataan ini harus tercantum pada Kebijakan Privasi (docs/phase0/06-pesan-dan-naskah.md bagian 7).
