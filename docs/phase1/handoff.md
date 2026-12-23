# Serah Terima Penutupan Fase 1

- Status: kode selesai; pembuktian pada Vercel dan Neon menunggu pemilik
- Tanggal: 2026-12-22
- Sumber: docs/phase3/plan.md bagian 2; docs/phase3/verification-log.md; perintah pemilik 2026-12-22
- Alat: tinjauan kode, pengujian lokal

Teks brief Fase 1 untuk M5 sampai M13 tidak pernah diterima. Pada 2026-12-22 pemilik memerintahkan sisa Fase 1 disusun agen. Isinya diturunkan dari enam kriteria keberhasilan Fase 1 dan rujukan brief Fase 3. [Inferensi]

## Hasil

| Kode | Isi                                                                                    | Letak                                                                    | Status               |
| ---- | -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ | -------------------- |
| F1-0 | `next` dan `eslint-config-next` 16.4.6; `semver` dipatok ke versi tertambal            | `package.json`, `pnpm-workspace.yaml`                                    | selesai              |
| F1-1 | Better Auth 1.7.30, TOTP wajib, kode pemulihan, batas laju, `requireOwner`, `proxy.ts` | `src/server/auth`, `src/server/services/auth-service.ts`, `src/proxy.ts` | selesai, ADR-017     |
| F1-2 | Pemicu penolak ubah, hapus, dan truncate pada `audit_logs`; audit dalam transaksi      | `drizzle/0002_audit_append_only.sql`, `src/server/unit-of-work.ts`       | selesai              |
| F1-3 | CSP nonce untuk admin, kebijakan statis untuk publik                                   | `src/proxy.ts`, `next.config.ts`, `src/lib/security`                     | selesai, ADR-018     |
| F1-4 | Irisan FAQ dari UI admin sampai basis data                                             | dipindahkan ke jalur konten Fase 3                                       | selesai              |
| F1-5 | `security.yml`, dokumen ini                                                            | `.github/workflows/security.yml`                                         | selesai              |
| F1-6 | Vercel Pro, Neon, variabel, branch protection                                          | docs/phase3/owner-actions.md                                             | **menunggu pemilik** |

## Enam kriteria keberhasilan Fase 1

| No  | Kriteria                                                   | Keadaan                                                                      |
| --- | ---------------------------------------------------------- | ---------------------------------------------------------------------------- |
| 1   | Deploy otomatis ke Vercel `sin1` dengan CI hijau           | [Belum diketahui]: repositori ini belum punya proyek Vercel                  |
| 2   | Login TOTP wajib, pendaftaran publik nonaktif              | terbukti lokal: tes integrasi dan e2e                                        |
| 3   | Skema termigrasi di Singapura dengan pemulihan teruji      | terbukti pada PostgreSQL 16 lokal; Neon [Belum diketahui]                    |
| 4   | Irisan FAQ dari UI sampai basis data dengan tiga lapis tes | terbukti lokal                                                               |
| 5   | Baseline keamanan, observabilitas, CI/CD, rantai pasok     | sebagian: **Sentry belum dipasang**; log terstruktur dan dasbor job tersedia |
| 6   | Dokumentasi                                                | tersedia                                                                     |

## Yang sengaja tidak dikerjakan

- **Sentry.** Memerlukan akun dan DSN milik pemilik, menambah penerima data, dan menambah asal pada CSP. Variabelnya sudah ada di skema env sebagai opsional.
- **Peran basis data berhak minimum.** Memerlukan Neon.
