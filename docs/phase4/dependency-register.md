# Register Dependensi Fase 4

- Status: berlaku sampai C2
- Tanggal: 2026-12-23
- Sumber: `package.json`, `pnpm-lock.yaml`, `package.json` tiap paket terpasang, registry npm
- Alat: pnpm 12.15.0; `pnpm check:licenses`; `pnpm audit --prod`

Hanya memuat perubahan terhadap `docs/phase3/dependency-register.md`. Semua versi dipin persis dan mengikuti aturan umur rilis 7 hari. Semua paket di bawah adalah dependensi pengembangan dan tidak masuk ke bundel klien.

| Paket              | Versi  | Jenis | Lisensi    | Tujuan                                   | Alternatif yang ditolak                                              |
| ------------------ | ------ | ----- | ---------- | ---------------------------------------- | -------------------------------------------------------------------- |
| schema-dts         | 2.1.0  | dev   | Apache-2.0 | tipe schema.org saat kompilasi           | objek tanpa tipe                                                     |
| cheerio            | 1.2.0  | dev   | MIT        | membaca HTML pada audit SEO              | ekspresi reguler                                                     |
| fast-xml-parser    | 5.12.1 | dev   | MIT        | membaca sitemap pada audit SEO           | parser sendiri                                                       |
| fast-xml-validator | 1.4.4  | dev   | MIT        | memeriksa XML sitemap terbentuk baik     | `XMLValidator` pada fast-xml-parser (ditandai usang oleh pembuatnya) |
| robots-parser      | 3.1.2  | dev   | MIT        | menafsirkan robots.txt seperti perayap   | pencocokan teks                                                      |
| p-limit            | 7.3.3  | dev   | MIT        | membatasi permintaan serentak pada audit | antrean sendiri                                                      |

## Ditambahkan pada H7 sampai H10

| Paket      | Versi | Jenis    | Lisensi    | Tujuan                                                                                  | Alternatif yang ditolak                            |
| ---------- | ----- | -------- | ---------- | --------------------------------------------------------------------------------------- | -------------------------------------------------- |
| feed       | 6.0.0 | produksi | MIT        | RSS dengan pelolosan karakter yang benar                                                | menyusun XML sendiri                               |
| web-vitals | 6.2.3 | produksi | Apache-2.0 | mengukur LCP, INP, dan CLS lapangan; dimuat belakangan pada sekitar 10 persen kunjungan | `useReportWebVitals`, karena ikut pada bundel awal |

Font `assets/og/*.ttf` diturunkan dari `@fontsource-variable/archivo` 5.3.0 (SIL OFL 1.1) lewat `scripts/fonts/build-og.sh`; lisensinya ada di `assets/og/OFL.txt`. Paket itu tidak dipasang di repositori.

## Belum dipasang

Tidak jadi dipasang: `@marsidev/react-turnstile` dan `resend` (keduanya diganti pemanggilan langsung, ADR-033), `libphonenumber-js` (normalisasi WhatsApp Fase 3 sudah cukup). `html-validate` 11.30.0 belum melewati aturan umur rilis 7 hari saat diperiksa; dinilai ulang pada H15 bersama `linkinator`.

Lighthouse 13.6.0 dijalankan dari direktori sementara di luar repositori, sama seperti Fase 2.
