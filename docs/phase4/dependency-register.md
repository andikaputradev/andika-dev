# Register Dependensi Fase 4

- Status: berlaku sampai C1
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

## Belum dipasang

Paket untuk modul setelah C1 dipasang bersama modulnya supaya knip tetap bersih: `html-validate`, `@marsidev/react-turnstile`, `resend`, `web-vitals`, `feed`. `libphonenumber-js`, `linkinator`, dan paket `@vercel/*` hanya dipasang bila modulnya terbukti memerlukan.

Lighthouse 13.6.0 dijalankan dari direktori sementara di luar repositori, sama seperti Fase 2.
