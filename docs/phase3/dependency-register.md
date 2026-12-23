# Register Dependensi Fase 3

- Status: berlaku
- Tanggal: 2026-12-22
- Sumber: `package.json`, `pnpm-lock.yaml`, berkas `package.json` tiap paket terpasang; registry npm
- Alat: pnpm 12.15.0; `pnpm check:licenses`; `pnpm audit --prod`

Hanya memuat perubahan terhadap `docs/phase1/dependency-register.md`. Seluruh versi dipin persis dan mengikuti aturan umur rilis 7 hari.

| Paket                                            | Versi            | Jenis     | Lisensi | Tujuan                                         | Alternatif yang ditolak               |
| ------------------------------------------------ | ---------------- | --------- | ------- | ---------------------------------------------- | ------------------------------------- |
| next, eslint-config-next                         | 16.4.2 ke 16.4.6 | prod, dev | MIT     | menutup advisory tingkat sedang                | 16.5.x (perubahan minor)              |
| better-auth                                      | 1.7.30           | prod      | MIT     | sesi, TOTP, kode pemulihan                     | Auth.js, penyedia terkelola           |
| uqr                                              | 0.1.3            | prod      | MIT     | kode QR TOTP sebagai SVG di server             | layanan QR luar (membocorkan rahasia) |
| cloudinary                                       | 2.11.0           | prod      | MIT     | tanda tangan dan Admin API                     | panggilan HTTP sendiri                |
| nanoid                                           | 6.0.2            | prod      | MIT     | akhiran `public_id` dan nonce token            | potongan UUID (lebih panjang)         |
| @tiptap/core, react, pm, starter-kit, extensions | 3.32.0           | prod      | MIT     | editor teks kaya                               | Lexical, ProseMirror langsung         |
| @dnd-kit/core                                    | 6.3.1            | prod      | MIT     | urutan dengan tetikus, sentuh, dan papan ketik | seret bawaan HTML (tanpa papan ketik) |
| @dnd-kit/sortable                                | 10.0.0           | prod      | MIT     | sama                                           | sama                                  |
| @dnd-kit/utilities                               | 3.2.2            | prod      | MIT     | sama                                           | sama                                  |
| nuqs                                             | 2.10.2           | prod      | MIT     | saringan daftar bertipe pada URL               | parser sendiri                        |
| msw                                              | 3.0.3            | dev       | MIT     | tiruan HTTP Cloudinary pada tes                | tiruan `fetch` manual                 |
| otplib                                           | 13.5.0           | dev       | MIT     | kode TOTP pada tes                             | implementasi sendiri                  |
| @testing-library/user-event                      | 14.6.15          | dev       | MIT     | tes komponen                                   | `fireEvent`                           |

## Diminta brief tetapi tidak dipasang

| Paket                                   | Alasan                                                                              |
| --------------------------------------- | ----------------------------------------------------------------------------------- |
| file-type                               | berkas tidak melewati server; format otoritatif dibaca dari Cloudinary (plan K3-11) |
| date-fns                                | `Intl` cukup untuk WIB, yang tidak mengenal waktu musim panas                       |
| @tiptap/extension-image, extension-link | simpul gambar milik sendiri merujuk `mediaId`; Link sudah ada di StarterKit         |

## Override

`semver@6` ke 6.3.2 dan `semver@7` ke 7.8.6, untuk menutup advisory pada dependensi transitif. Tinjau ulang saat induknya diperbarui.

## Lisensi

`pnpm check:licenses` memeriksa 249 paket produksi. Dua yang bukan lisensi permisif biasa sudah ditinjau: `sharp-libvips` (LGPL, ditautkan dinamis dan tidak diubah) dan `caniuse-lite` (CC-BY-4.0, data). Ini bukan nasihat hukum.
