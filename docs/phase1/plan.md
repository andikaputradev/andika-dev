# Rencana Fase 1

- Status: siap disetujui
- Tanggal: 2026-10-27
- Sumber: brief Fase 1 yang diterima (berhenti di M4), docs/phase0, keluaran perintah pada verification-log.md
- Alat: Node 24.22.1, pnpm 12.15.0, PostgreSQL 16, Playwright, gitleaks 8.30.0

## Ringkasan temuan

- **M1 sampai M4 selesai dan terbukti oleh perintah**: toolchain, kerangka aplikasi berlapis, konfigurasi dan env tervalidasi, skema database 10 tabel dengan migrasi, seed idempoten, 44 tes unit dan komponen, 22 tes integrasi pada Postgres 16 nyata, 5 tes e2e terhadap hasil build.
- **Teks brief Fase 1 yang diterima berhenti di M4 (seed).** M5 sampai M13, bagian 7 (default skema), bagian 8 (gerbang), bagian 9, dan bagian 10 (serah) tidak ikut terkirim. Hal itu dikerjakan sesuai kriteria bagian 1 hanya setelah Anda mengirim sisanya atau memerintahkan lanjut berdasarkan bagian 1.
- Enam kriteria keberhasilan bagian 1 belum seluruhnya terpenuhi; status per butir ada di bawah. Dua butir bergantung pada akun milik Anda (Vercel, Neon, GitHub) dan tidak dapat dibuktikan dari lingkungan kerja ini.

## Kontradiksi dan celah yang dicatat

1. Teks brief terpotong setelah M4 (di atas).
2. Brief meminta Node 24.x; lingkungan kerja membawa Node 22.22.2. Node 24.22.1 dipasang lewat paket npm `node` untuk seluruh verifikasi. [Terverifikasi]
3. Aturan umur rilis 7 hari menurunkan enam paket dari versi yang tercantum pada brief (ADR-001).
4. `@cyclonedx/cyclonedx-npm` gagal di bawah pnpm 12; diganti `pnpm sbom` (ADR-011). Nama skrip `sbom` bentrok dengan perintah bawaan pnpm.
5. Permintaan testimoni dummy bertentangan dengan brief Fase 0 dan Fase 1; tidak dijalankan (ADR-009).
6. Keputusan Fase 0 mengasumsikan artikel berupa MDX, sedangkan seed brief menyebut artikel; tabel `articles` dibuat tanpa isi (ADR-013).
7. CLI shadcn tidak dapat menjangkau registry dari lingkungan kerja; komponen ditulis tangan (ADR-014).
8. `knip` membutuhkan overcommit memori di sandbox (batasan lingkungan kerja, bukan proyek).
9. Persetujuan gerbang Fase 0: **harga disetujui** (jawaban pemilik: harga akhir mengikuti usulan 05-penawaran.md). Konsep desain, peta URL, dan naskah beranda belum disetujui secara eksplisit dan dicatat sebagai [Asumsi] pada docs/phase0/decision-log.md; fondasi tidak bergantung padanya.

## Status modul

| Modul                                        | Status                                                                                | Bukti                                                                                                |
| -------------------------------------------- | ------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| M1 Repositori dan toolchain                  | selesai                                                                               | install beku, typecheck, lint, format, knip, depcruise, commitlint (valid, ditolak, em dash ditolak) |
| M2 Kerangka aplikasi dan arsitektur berlapis | selesai kecuali `proxy.ts` (ditunda ke M5, ADR-008)                                   | build, e2e, depcruise, tes unit                                                                      |
| M3 Konfigurasi, rahasia, lingkungan          | selesai untuk validasi env, `.env.example`, gitleaks, pemisahan lingkungan di dokumen | tes env, gitleaks "no leaks found"; pengisian variabel Vercel menunggu pemilik                       |
| M4 Database dan migrasi                      | selesai pada Postgres 16 lokal; belum pada Neon                                       | 22 tes integrasi, latihan pg_dump dan pg_restore, seed idempoten                                     |
| M5 sampai M13                                | [Belum diketahui] teks tidak diterima                                                 | rencana kerja bergantung pada pengiriman sisa brief                                                  |

## Status kriteria keberhasilan bagian 1

| Kriteria                                                                               | Status               | Catatan                                                                                                                                                           |
| -------------------------------------------------------------------------------------- | -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| main terdeploy otomatis ke Vercel sin1, noindex, CI hijau                              | **belum terbukti**   | konfigurasi siap (vercel.json, CI, header noindex, `SITE_INDEXING`); butuh akun Vercel dan repositori GitHub milik pemilik. CI belum pernah dijalankan di GitHub. |
| login 2FA TOTP wajib, pendaftaran publik nonaktif, sesi aman                           | **belum dikerjakan** | M5; `/admin` tertutup (404) sampai selesai                                                                                                                        |
| skema lengkap termigrasi di Postgres Singapura, migrasi maju-aman dan pemulihan teruji | **sebagian**         | skema, migrasi, dan pemulihan teruji pada Postgres 16 lokal; Neon Singapura belum disediakan                                                                      |
| satu irisan vertikal FAQ dari UI admin sampai database dengan tes unit, integrasi, e2e | **sebagian**         | sisi server (skema zod, repository, service, container) dengan tes unit dan integrasi; UI admin dan e2e FAQ menunggu auth                                         |
| baseline keamanan, observabilitas, CI/CD, rantai pasok                                 | **sebagian**         | header keamanan, log berredaksi, versi dipin, allowBuilds, umur rilis, audit, SBOM, gitleaks, aksi CI tersemat SHA; belum: CSP, Sentry, eksekusi CI               |
| dokumentasi: ADR, model ancaman, runbook, inventaris data, tindakan pemilik            | **tersedia**         | 14 ADR, threat-model.md, runbook.md, data-inventory.md, owner-actions.md, dependency-register.md                                                                  |

## Asumsi

- [Asumsi] Persetujuan konsep desain, peta URL, dan naskah beranda dianggap belum ada; fondasi tidak terpengaruh.
- [Asumsi] Proyek portofolio tiga entri disimpan sebagai draft dengan izin pemilik tercatat; kepemilikan proyek (klien atau milik sendiri) belum diketahui.

## Risiko dan batasan

- Seluruh verifikasi memakai Postgres 16 lokal, bukan Neon; perilaku koneksi, pooling, dan percabangan Neon belum teruji.
- Tes e2e tidak memakai peramban (hanya klien HTTP Playwright); uji aksesibilitas peramban dan Lighthouse belum dijalankan.
- Tidak ada pernyataan aman penuh; lihat threat-model.md untuk batas dan risiko residual.
