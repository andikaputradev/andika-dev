# Register Dependensi Fase 1

- Status: siap disetujui
- Tanggal: 2026-10-27
- Sumber: registry npm (https://registry.npmjs.org, dibaca lewat `npm view`, 2026-10-27); pnpm-lock.yaml
- Alat: npm view, pnpm 12.15.0

Aturan: versi dipin persis; rilis berumur kurang dari 7 hari diganti rilis stabil sebelumnya pada jalur mayor yang sama (lihat ADR-001). pnpm `minimumReleaseAge` 10080 menit menegakkannya juga untuk dependensi transitif. Skrip siklus hidup diblokir kecuali masuk `allowBuilds` (saat ini semua ditolak).

Rilis berumur kurang dari 7 hari pada daftar terpasang: 0 (tidak ada).

## Terpasang

| Paket                           | Versi   | Jenis | Tujuan                                                                  | Lisensi    | Rilis      | Umur (hari) | Alternatif                      |
| ------------------------------- | ------- | ----- | ----------------------------------------------------------------------- | ---------- | ---------- | ----------- | ------------------------------- |
| @commitlint/cli                 | 21.2.4  | dev   | lint pesan commit                                                       | MIT        | 2026-10-18 | 8           | commitizen                      |
| @commitlint/config-conventional | 21.2.4  | dev   | aturan Conventional Commits                                             | MIT        | 2026-10-18 | 8           | tanpa                           |
| @playwright/test                | 1.64.1  | dev   | e2e dan klien HTTP uji                                                  | Apache-2.0 | 2026-10-14 | 12          | Cypress                         |
| @t3-oss/env-nextjs              | 0.13.11 | prod  | validasi env saat build dan runtime                                     | MIT        | 2026-03-22 | 218         | zod manual                      |
| @tailwindcss/postcss            | 4.3.3   | dev   | plugin PostCSS Tailwind v4                                              | MIT        | 2026-07-16 | 102         | Lightning CSS                   |
| @testing-library/dom            | 10.4.2  | dev   | peer testing-library                                                    | MIT        | 2026-09-13 | 43          | tanpa                           |
| @testing-library/jest-dom       | 7.0.1   | dev   | matcher DOM                                                             | MIT        | 2026-08-09 | 78          | tanpa                           |
| @testing-library/react          | 16.3.3  | dev   | uji komponen                                                            | MIT        | 2026-08-27 | 60          | Enzyme                          |
| @types/node                     | 24.19.2 | dev   | tipe Node 24                                                            | MIT        | 2026-10-09 | 17          | tanpa                           |
| @types/pg                       | 8.23.1  | dev   | tipe pg                                                                 | MIT        | 2026-08-17 | 70          | tanpa                           |
| @types/react                    | 19.3.0  | dev   | tipe React                                                              | MIT        | 2026-09-09 | 47          | tanpa                           |
| @types/react-dom                | 19.3.0  | dev   | tipe React DOM                                                          | MIT        | 2026-09-09 | 47          | tanpa                           |
| @vitest/coverage-v8             | 5.0.5   | dev   | cakupan kode                                                            | MIT        | 2026-10-15 | 11          | istanbul                        |
| class-variance-authority        | 0.7.1   | prod  | varian kelas komponen shadcn                                            | Apache-2.0 | 2024-11-26 | 699         | tailwind-variants               |
| clsx                            | 2.1.1   | prod  | menggabung kelas bersyarat                                              | MIT        | 2024-04-23 | 916         | classnames                      |
| dependency-cruiser              | 18.6.0  | dev   | aturan arsitektur dan siklus                                            | MIT        | 2026-10-11 | 15          | eslint-plugin-boundaries        |
| drizzle-kit                     | 0.31.11 | dev   | generate dan cek migrasi                                                | MIT        | 2026-09-21 | 35          | Prisma Migrate                  |
| drizzle-orm                     | 0.45.4  | prod  | ORM dan migrasi bertipe                                                 | Apache-2.0 | 2026-10-08 | 18          | Prisma                          |
| eslint                          | 9.39.5  | dev   | lint                                                                    | MIT        | 2026-07-10 | 108         | Biome                           |
| eslint-config-next              | 16.4.2  | dev   | aturan Next.js                                                          | MIT        | 2026-10-15 | 11          | tanpa                           |
| fast-check                      | 4.10.2  | dev   | uji properti                                                            | MIT        | 2026-09-19 | 37          | jsverify                        |
| husky                           | 9.1.7   | dev   | hook git                                                                | MIT        | 2024-11-18 | 707         | lefthook                        |
| jsdom                           | 30.1.3  | dev   | lingkungan DOM uji                                                      | MIT        | 2026-10-15 | 11          | happy-dom                       |
| knip                            | 6.42.0  | dev   | kode dan dependensi tak terpakai                                        | ISC        | 2026-10-18 | 8           | ts-prune                        |
| lint-staged                     | 17.6.0  | dev   | lint berkas staged                                                      | MIT        | 2026-09-26 | 30          | tanpa                           |
| lucide-react                    | 1.59.0  | prod  | ikon                                                                    | ISC        | 2026-10-17 | 9           | Phosphor                        |
| next                            | 16.4.2  | prod  | kerangka aplikasi                                                       | MIT        | 2026-10-15 | 11          | Remix, Astro                    |
| next-themes                     | 0.4.6   | prod  | tema terang gelap tanpa kedip                                           | MIT        | 2025-03-11 | 594         | CSS prefers-color-scheme manual |
| pg                              | 8.23.1  | prod  | driver Postgres dengan Pool                                             | MIT        | 2026-09-30 | 26          | @neondatabase/serverless        |
| pino                            | 10.4.0  | prod  | log terstruktur JSON dengan redaksi                                     | MIT        | 2026-10-02 | 24          | winston                         |
| prettier                        | 3.9.10  | dev   | format kode                                                             | MIT        | 2026-10-10 | 16          | Biome                           |
| radix-ui                        | 1.8.1   | prod  | primitif aksesibel (Slot)                                               | MIT        | 2026-10-12 | 14          | Base UI                         |
| react                           | 19.3.1  | prod  | pustaka UI                                                              | MIT        | 2026-10-14 | 12          | tanpa                           |
| react-dom                       | 19.3.1  | prod  | renderer DOM                                                            | MIT        | 2026-10-14 | 12          | tanpa                           |
| server-only                     | 0.0.1   | prod  | mencegah impor modul server ke klien                                    | MIT        | 2022-09-03 | 1514        | konvensi manual                 |
| shadcn                          | 4.22.1  | dev   | CLI komponen (belum dijalankan: registry tidak terjangkau dari sandbox) | MIT        | 2026-10-18 | 8           | menyalin manual                 |
| tailwind-merge                  | 3.7.0   | prod  | menyatukan kelas Tailwind                                               | MIT        | 2026-09-12 | 44          | tanpa                           |
| tailwindcss                     | 4.3.3   | dev   | CSS utilitas v4                                                         | MIT        | 2026-07-16 | 102         | UnoCSS                          |
| tsx                             | 4.23.15 | dev   | menjalankan skrip TypeScript                                            | MIT        | 2026-09-20 | 36          | ts-node                         |
| tw-animate-css                  | 1.4.0   | prod  | animasi utilitas untuk shadcn                                           | MIT        | 2025-09-24 | 397         | tailwindcss-animate             |
| typescript                      | 6.0.3   | dev   | tipe statis (dipin 6.0.3)                                               | Apache-2.0 | 2026-04-16 | 193         | TypeScript 7 (kanari)           |
| typescript-eslint               | 8.71.2  | dev   | aturan TypeScript                                                       | MIT        | 2026-10-12 | 14          | tanpa                           |
| vitest                          | 5.0.5   | dev   | tes unit, komponen, integrasi                                           | MIT        | 2026-10-15 | 11          | Jest                            |
| zod                             | 4.6.7   | prod  | validasi di batas sistem                                                | MIT        | 2026-10-12 | 14          | valibot                         |

## Versi terverifikasi tetapi belum dipasang (dipasang saat modulnya dikerjakan)

| Paket                       | Versi  | Tujuan                                 | Lisensi    | Rilis      | Umur (hari) | Catatan                                                                     |
| --------------------------- | ------ | -------------------------------------- | ---------- | ---------- | ----------- | --------------------------------------------------------------------------- |
| @axe-core/playwright        | 4.14.0 | uji aksesibilitas browser              | MPL-2.0    | 2026-10-15 | 11          | belum dipakai, menghindari permukaan serangan dan paket tak terpakai (knip) |
| @lhci/cli                   | 0.15.1 | Lighthouse CI                          | Apache-2.0 | 2025-06-25 | 488         | belum dipakai, menghindari permukaan serangan dan paket tak terpakai (knip) |
| @neondatabase/serverless    | 1.2.0  | driver alternatif untuk diukur         | MIT        | 2026-10-01 | 25          | belum dipakai, menghindari permukaan serangan dan paket tak terpakai (knip) |
| @sentry/nextjs              | 11.9.0 | pelacakan galat (modul observabilitas) | MIT        | 2026-10-23 | 3           | ulang periksa umur saat dipasang                                            |
| @testing-library/user-event | 14.6.8 | simulasi interaksi (M6)                | MIT        | 2026-10-13 | 13          | belum dipakai, menghindari permukaan serangan dan paket tak terpakai (knip) |
| better-auth                 | 1.7.12 | auth dan 2FA TOTP (M5)                 | MIT        | 2026-10-20 | 6           | ulang periksa umur saat dipasang                                            |
| otplib                      | 13.5.0 | TOTP hanya untuk e2e (M5)              | MIT        | 2026-08-21 | 66          | belum dipakai, menghindari permukaan serangan dan paket tak terpakai (knip) |

## Dihapus dari daftar brief

- `@cyclonedx/cyclonedx-npm` 6.0.1: gagal berjalan di bawah pnpm 12 (galat "Unexpected npmJsPath"); digantikan `pnpm sbom` bawaan (ADR-011).

## Perluasan Fase 2: hasil verifikasi registry (2026-10-30)

- Sumber: registry npm (https://registry.npmjs.org, dibaca lewat HTTP pada 2026-10-30); umur dihitung terhadap 2026-10-30; lisensi dan peer dependency dari metadata versi.
- Aturan Fase 1 tetap berlaku: versi dipin persis, umur rilis minimal 7 hari (ADR-001). Kolom "Terbaru" adalah dist-tag `latest` saat dibaca; versi minimum brief Fase 2 dipakai selama memenuhi aturan umur.
- Hanya paket yang dibutuhkan modul aktif yang dipasang. Sisanya dicatat sebagai kandidat dan baru dipasang pada modul terkait setelah verifikasi ulang.

| Paket                        | Versi brief | Terbaru | Rilis versi brief | Umur (hari) | Lisensi                         | Peer dependency                  | Keputusan                                                                                             |
| ---------------------------- | ----------- | ------- | ----------------- | ----------- | ------------------------------- | -------------------------------- | ----------------------------------------------------------------------------------------------------- |
| culori                       | 4.0.2       | 4.0.2   | 2025-06-27        | 489,8       | MIT                             | tanpa                            | dipasang pada N3 (prod; dipakai rute /design); modul ESM tanpa tipe bawaan                            |
| @types/culori                | belum ada   | 4.0.1   | tidak diperiksa   | 422,9       | MIT                             | tanpa                            | dipasang pada N3 (dev) karena culori 4.0.2 tidak menyertakan tipe                                     |
| @fontsource-variable/archivo | belum ada   | 5.3.0   | 2026-07-19        | 103,3       | OFL-1.1                         | tanpa                            | sumber berkas font; tidak dipasang, diunduh sementara untuk membuat subset (N4)                       |
| @axe-core/playwright         | 4.14.0      | 4.14.0  | 2026-10-15        | 14,9        | MPL-2.0                         | playwright-core >= 1.0.0         | dipasang pada C1 (dev) untuk pemeriksaan axe; MPL-2.0 berlaku per berkas, dipakai tanpa modifikasi    |
| lucide-react                 | 1.61.0      | 1.65.0  | 2026-10-21        | 9,2         | ISC                             | react ^16.5.1 sampai ^19         | dinaikkan dari 1.59.0 ke 1.61.0 pada N1 (D2-08)                                                       |
| web-vitals                   | 6.2.3       | 6.2.3   | tidak diperiksa   | 25,1        | Apache-2.0                      | tanpa                            | kandidat N11                                                                                          |
| svgo                         | 4.1.0       | 4.1.0   | tidak diperiksa   | 67,0        | MIT                             | tanpa                            | kandidat N5 dan N10                                                                                   |
| motion                       | 14.6.0      | 14.8.0  | tidak diperiksa   | 8,2         | MIT                             | react ^18 atau ^19               | kandidat N6; 14.6.0 memenuhi 7 hari, versi terbaru belum diperiksa umurnya                            |
| sonner                       | 2.0.8       | 2.0.8   | tidak diperiksa   | 82,1        | MIT                             | react ^18 atau ^19               | kandidat N5                                                                                           |
| gsap                         | 3.15.0      | 3.15.0  | tidak diperiksa   | 199,9       | Standard "no charge" (gsap.com) | tanpa                            | kandidat N6 hanya bila lolos matriks; teks lisensi dan Prohibited Uses belum dibaca [Belum diketahui] |
| @gsap/react                  | 2.1.2       | 2.1.2   | tidak diperiksa   | 652,6       | lihat gsap.com/standard-license | gsap ^3.12.5, react >=17         | kandidat N6 dengan syarat yang sama dengan gsap                                                       |
| lenis                        | 1.3.27      | 1.3.27  | tidak diperiksa   | 14,8        | MIT                             | vue, react, @nuxt/kit (opsional) | default mati; dievaluasi hanya atas permintaan pemilik dengan ADR                                     |

Tidak diperiksa pada putaran ini: lottie-web, @rive-app/react-canvas, @splinetool/react-spline, three, @react-three/fiber. Semuanya membutuhkan ADR sebelum dipakai (brief bagian 3). [Belum diketahui]
