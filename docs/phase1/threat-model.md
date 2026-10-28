# Model Ancaman Fase 1

- Status: draf (diperbarui tiap modul)
- Tanggal: 2026-10-27
- Sumber: arsitektur pada docs/phase1/adr; keluaran perintah pada verification-log.md
- Alat: STRIDE; LINDDUN untuk privasi data lead

## Ruang lingkup dan aset

Situs publik statis, rute kesehatan, database Postgres, rantai pasok dan CI/CD, rahasia lingkungan, akun Vercel, Neon, GitHub. Aset: data lead (nama, nomor WhatsApp, email, pesan), kredensial admin (M5), kode, rahasia sesi, integritas konten (harga, klaim).

## Batas kepercayaan dan alur data

```
Pengunjung --HTTPS--> Vercel (Next.js, fungsi sin1) --TLS--> Neon Postgres
Pemilik --HTTPS--> /admin (M5, belum ada) --> Vercel --> Neon
GitHub --> CI (tanpa rahasia produksi) ; GitHub --> Vercel (build menjalankan migrasi)
Pengembang lokal --> Postgres lokal (data sintetis)
```

Batas: internet ke Vercel; Vercel ke Neon; GitHub ke Vercel; mesin pengembang ke repositori.

## Aktor ancaman

Penyerang anonim di internet, bot, penyerang rantai pasok (paket npm, aksi CI), pihak dengan akses akun yang dicuri, kesalahan pemilik atau agen (migrasi destruktif, rahasia bocor).

## STRIDE

| Ancaman                | Contoh                                                    | Kontrol yang ada                                                                                                              | Kontrol terencana                                      | Residual                           |
| ---------------------- | --------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ | ---------------------------------- |
| Spoofing               | pengambilalihan akun Vercel, GitHub, Neon                 | 2FA (owner-actions 1)                                                                                                         | auth admin dengan TOTP wajib (M5)                      | sedang sampai tindakan 1 dilakukan |
| Tampering              | rilis dengan dependensi berbahaya atau migrasi destruktif | versi dipin, lockfile beku, `minimumReleaseAge`, `allowBuilds` menolak skrip, aksi CI tersemat SHA, guard migrasi, CODEOWNERS | branch protection (owner-actions 2)                    | sedang                             |
| Repudiation            | perubahan tanpa jejak                                     | tabel `audit_logs`, riwayat git                                                                                               | pengisian audit pada aksi admin (M5)                   | rendah                             |
| Information disclosure | rahasia di repositori atau log; data lead di preview      | gitleaks (bersih), `.env` diabaikan git, redaksi log, pemisahan lingkungan, preview tanpa data produksi (ADR-007)             | peran DB berhak minimum                                | sedang                             |
| Denial of service      | banjir permintaan ke rute dinamis                         | rute statis untuk halaman publik; batas pool 5                                                                                | batas laju dan perlindungan bot pada formulir (Fase 4) | sedang                             |
| Elevation of privilege | akses ke /admin tanpa auth                                | rute admin tidak ada (404, teruji e2e)                                                                                        | RBAC satu peran admin (M5)                             | rendah                             |
| Kerusakan data         | migrasi gagal di tengah, penghapusan keliru               | migrasi atomik teruji, kunci advisory, soft delete, latihan pg_dump dan pg_restore                                            | PITR Neon teruji (owner-actions 9)                     | rendah sampai sedang               |

## Rantai pasok (ringkas)

Dikendalikan: versi persis, lockfile beku di CI, umur rilis 7 hari (`minimumReleaseAge`), skrip siklus hidup ditolak (esbuild, libxmljs2, unrs-resolver), `pnpm audit --prod` (tidak ada kerentanan diketahui, 2026-10-27), SBOM CycloneDX 1.7, gitleaks 8.30.0 dengan checksum terverifikasi, Dependabot dengan cooldown. Belum dikendalikan: penyematan digest image Postgres di CI dan docker-compose; verifikasi tanda tangan paket. [Inferensi]

## Privasi (LINDDUN, data lead)

Data lead adalah data pribadi. Dikendalikan: persetujuan tercatat wajib (`consent_recorded_at`), retensi tercatat (`retain_until`, 12 bulan [Asumsi]), hash alamat IP bukan alamat mentah, log tanpa data pribadi. Belum ada: pekerjaan penghapusan otomatis berdasarkan `retain_until`, ekspor dan penghapusan atas permintaan subjek data (Fase 4). Pasal UU PDP wajib diverifikasi ahli hukum; ini bukan nasihat hukum.

## Batasan

Model ini mencakup Fase 1. Tidak ada klaim aman penuh. CSP belum diterapkan (ADR-012).
