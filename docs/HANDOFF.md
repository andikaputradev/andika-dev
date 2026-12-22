# Ringkasan Serah Terima Proyek Andika Putra Dev

- Status: bagian 1 sampai 5 dan 9 tetap berlaku; bagian 6, 7, 10, dan 11 menggambarkan akhir Oktober 2026 dan **digantikan** docs/phase1/handoff.md serta docs/phase3/handoff.md
- Tanggal: 2026-10-28
- Sumber: seluruh berkas pada repositori ini (docs/phase0, docs/phase1, kode, riwayat git) dan keluaran perintah pada docs/phase1/verification-log.md
- Alat: dokumen ini menggantikan konteks percakapan; verifikasi ulang apa pun yang bertanda [Belum diketahui] atau [Inferensi] sebelum dijadikan dasar keputusan

## 0. Cara memakai dokumen ini

1. Lampirkan `andikadev-fase1.zip` (repositori lengkap dengan riwayat git) dan dokumen ini ke AI berikutnya.
2. Tempel prompt awal pada bagian 11 sebagai pesan pertama.
3. AI berikutnya wajib membaca bagian 1 (aturan kerja), bagian 6 (keadaan kode), dan bagian 7 (apa yang belum dikerjakan) sebelum menulis apa pun.

## 1. Pemilik dan aturan kerja yang mengikat

- **Pemilik:** Wahyu Andika Putra, pemilik merek Andika Putra Dev. Bahasa kerja: Indonesia formal, teknis, padat. Istilah teknis baku boleh tetap Inggris.
- **Tipografi mutlak:** tidak ada em dash (U+2014) atau en dash (U+2013) di mana pun: kode, string, komentar, dokumen, JSON, YAML, pesan commit, dan keluaran percakapan. Gunakan koma, titik dua, titik koma, tanda kurung, atau kalimat terpisah. Rentang ditulis "sampai" atau tanda hubung biasa. Ditegakkan oleh `pnpm check:typography` dan aturan commitlint.
- **Label klaim pada dokumen:** [Terverifikasi] (sumber primer, URL, tanggal akses), [Inferensi] (premis disebutkan), [Asumsi], [Belum diketahui]. Jangan mengarang fakta, sitasi, nomor versi, nomor pasal, angka, atau hasil uji.
- **Kejujuran status:** jangan menyatakan kode telah diuji, dikompilasi, atau dijalankan bila tidak dijalankan. Setiap klaim lulus disertai perintah, kode keluar, dan ringkasan keluaran di docs/phase1/verification-log.md. Tidak ada klaim "aman penuh".
- **Kode:** TypeScript strict (noUncheckedIndexedAccess, exactOptionalPropertyTypes, noImplicitOverride, noFallthroughCasesInSwitch), tanpa any, tanpa non-null assertion, tanpa placeholder atau TODO, komentar hanya bila alasan tidak jelas dari kode. Validasi zod di setiap batas sistem. Server Components secara bawaan.
- **Rahasia:** jangan pernah meminta, menerima, atau menyimpan kata sandi, token, atau kode pemulihan di percakapan atau berkas. Pemilik memasukkannya langsung ke Vercel atau penyimpanan rahasia. Jangan menjalankan perintah yang mengubah data produksi atau akun berbayar tanpa konfirmasi eksplisit pemilik.
- **Batas wewenang:** jangan mengubah stack, struktur data inti, atau keputusan keamanan di luar yang terkunci tanpa ADR yang memuat alasan, alternatif, dan tingkat keyakinan.
- **Etika konten:** tidak ada testimoni, logo klien, angka proyek, atau studi kasus fiktif. Tidak ada klaim absolut ("terbaik", "termurah", "100% aman", janji peringkat). Layanan koding tidak dipasarkan atau diterima untuk karya yang dinilai secara akademik (skripsi, tugas, ujian).
- **Gaya respons:** formal-teknis, berjudul, berpoin, tanpa kata pengisi, akhiri dengan satu pertanyaan lanjutan yang tajam. Pemilik lebih suka hasil lengkap siap produksi dengan sedikit bolak-balik. Sapaan formal mengikuti preferensi pemilik; gelar tidak dipakai pada materi publik tanpa dokumen bukti.
- **Perintah pemilik yang sengaja tidak dijalankan:** membuat testimoni dummy (bertentangan dengan larangan testimoni fiktif; ADR-009). Jangan diulang.

## 2. Identitas, kontak, domain, hosting

- Merek Andika Putra Dev; domisili utama **Wonosobo, Jawa Tengah**; layanan daring ke seluruh Indonesia.
- WhatsApp +6287730139582 (wa.me/6287730139582). Email wahyuandikaputra.co.id@gmail.com. Akun @andikaputradev (Telegram, Instagram, TikTok, Facebook, X); Instagram kedua @w.andikaputraa. LinkedIn linkedin.com/in/wahyu-andika-putra. GitHub github.com/andikaputradev. Portofolio publik pemilik: wahyuandikaputra.my.id/work.
- Domain utama andikadev.com (apex kanonik, www dialihkan ke apex). Domain sementara andikaputradev.my.id beserta www dialihkan permanen ke apex dengan path dan query dipertahankan. Hosting Vercel Pro (Hobby tidak boleh untuk komersial), fungsi di region sin1, batas belanja diaktifkan. Tiga lingkungan: lokal, preview (per pull request), produksi, dengan kredensial dan database berbeda.
- Logo: monogram "AP" hitam (gambar dari pemilik) di `design/brand/source/ap-logo-original.jpg`; turunan vektor hasil pelacakan di `public/brand/logo-ap.svg` dan komponen `LogoAp`.

## 3. Layanan, harga yang disetujui, kapasitas

Pemilik menyetujui harga mengikuti docs/phase0/05-penawaran.md (2026-10-26). Harga "mulai dari" (rupiah) dan rentang:

| Layanan           | Paket                                | Mulai dari                           | Rentang atas                    |
| ----------------- | ------------------------------------ | ------------------------------------ | ------------------------------- |
| Website           | Landing                              | 750.000                              | 2.500.000                       |
| Website           | Profil Usaha                         | 3.000.000                            | 8.000.000                       |
| Website           | Sekolah (SPMB atau PPDB)             | 4.500.000                            | 12.000.000                      |
| Website           | Toko atau Katalog                    | 3.500.000                            | 15.000.000                      |
| Website           | Sistem Kustom                        | 20.000.000                           | ditentukan setelah sesi lingkup |
| Aplikasi Android  | Konversi Website                     | 1.000.000                            | 2.500.000                       |
| Aplikasi Android  | Aplikasi Bisnis atau Profil          | 5.000.000                            | 15.000.000                      |
| Aplikasi Android  | Aplikasi Sekolah atau Absensi        | 10.000.000                           | 30.000.000                      |
| Aplikasi Android  | Media Pembelajaran Interaktif        | 3.000.000                            | 12.000.000                      |
| Aplikasi Android  | Integrasi API (add-on)               | 1.000.000 per integrasi              | tidak ada                       |
| Upload Play Store | Basic, Standard, Pro, Premium        | 200.000, 350.000, 550.000, 850.000   | harga tetap                     |
| Joki koding       | Perbaikan Cepat, Fitur, Proyek Kecil | 150.000, 400.000, 1.500.000          | tidak ada                       |
| Joki koding       | Pairing, Konsultasi                  | 100.000 per jam, 75.000 per 30 menit | tidak ada                       |

Aturan kebijakan: domain dan hosting atas nama klien; uang muka 50 persen untuk pekerjaan di bawah Rp 5 juta, 40/30/30 per tahap di atas itu [Asumsi]; garansi perbaikan 30 hari; lama tinjauan Google tidak dijanjikan; aplikasi Play Store berada di akun Play Console personal pemilik dan dapat ditransfer atas permintaan setelah pelunasan; APK di luar Play tidak ditawarkan sampai aturan verifikasi pengembang Android diverifikasi.

Kapasitas menurut pemilik: 7 proyek per bulan, 19 proyek kecil, 5 artikel per minggu; pemilik bekerja dengan beberapa tim profesional. Lima artikel per minggu menuntut kontrol mutu agar tidak dinilai konten massal.

## 4. Klaim dan bukti

- Pemilik menyatakan "lebih dari 50 proyek dan ratusan klien". Unit proyek dan klien tidak selaras; **angka dimatikan di situs sampai terbukti** dengan arsip (invoice, kontrak, percakapan, tangkapan layar). Pesaing rujukan (naz-media.com) memajang angka 50+ yang sama tanpa arsip, jadi daya bedanya rendah.
- Tiga proyek sudah dikirim pemilik dan diseed sebagai **draft**: Media Pembelajaran Jarkom (Flutter, Dart, Firebase Auth), Fake GPS (Flutter, Dart, Kotlin), Akademi Crypto (Express.js, MongoDB, Blockchain). Pemilik mengizinkan pembuatan studi kasus; izin tertulis klien dan status kepemilikan (klien atau milik sendiri) belum diketahui. Sisanya akan ditambah manual oleh pemilik.
- Testimoni: pemilik menyatakan sudah ada tetapi belum dikirim. Skema database melarang testimoni terbit tanpa persetujuan tercatat, bukti arsip, dan tanggal terbit.

## 5. Hasil Fase 0 (riset dan keputusan; 25 berkas di docs/phase0)

**Keputusan utama** (decision-log.md memuat D-01 sampai D-25 dengan alasan, alternatif, keyakinan): konsep desain **Rakit** (bengkel komponen, skor 21 dari 25; alternatif Jalur Rilis 19, Tinjau 18); satu keluarga huruf Archivo variabel; gerak ringan (motion/mini 3,4 KB, animasi CSS berbasis gulir, tanpa GSAP dan Lenis awal; anggaran JS gerak 12 KB gzip [Asumsi]); peta URL 17 halaman awal ditambah halaman lokal bersyarat dan /kontak/terima-kasih; /testimoni dan halaman lokal terbit hanya bila bukti ada; pilar konten sebagai artikel di /blog; markup FAQ, HowTo, Review tidak dipakai sebelum diverifikasi; Business Profile bersyarat; GA4 dengan persetujuan; layanan koding tetap bernama "Joki Koding" dengan batas akademik tegas dan tinjauan penamaan setelah 90 hari.

**Persetujuan gerbang Fase 0:** paket dan harga disetujui. Konsep desain, peta URL, dan naskah beranda belum disetujui eksplisit; dicatat [Asumsi] agar Fase 1 berjalan.

**Temuan terverifikasi (diakses 2026-10-25):** syarat closed test 12 penguji selama 14 hari berlaku untuk akun Play Console personal yang dibuat setelah 13 November 2023 (halaman bantuan Play Console); tanggal akun pemilik (2018) harus dipastikan. Pesaing langsung naz-media.com (Temanggung) memasang harga terbuka (landing mulai Rp 500 ribu, upload Play Store Rp 150 sampai 450 ribu) dan menjual paket mahasiswa untuk skripsi (yang tidak ditiru). Ukuran bundel terukur: motion/mini 3,4 KB, motion/react 31,3 KB, GSAP dan ScrollTrigger 45,1 KB, Lenis 5,4 KB (gzip). Kontras palet dihitung dengan rumus WCAG 2.x.

**Belum terverifikasi atau belum dijalankan (jalur penyelesaian ada di open-questions.md):** kebijakan Spam dan Fungsi Minimum Google Play untuk model unggah atas nama klien; aturan verifikasi pengembang Android (pengetahuan penyusun menyebut mulai September 2026 di beberapa negara termasuk Indonesia); spesifikasi aset Play Console dan batas nama aplikasi; kelayakan Business Profile; ketentuan Search Central untuk FAQ, HowTo, Review; ketentuan komersial Vercel; pasal UU PDP, perlindungan konsumen, UU ITE; regulasi SPMB; legalitas usaha dan pajak; SERP Google dan PageSpeed pesaing (alat pencarian yang tersedia bukan SERP Google, jadi hanya 3 dari 8 pesaing berbukti langsung); uji 5 detik, uji keterbacaan, uji tanpa logo (butuh responden manusia); kata kunci baru 179 dengan volume hanya tingkat relatif [Inferensi].

**Indeks berkas docs/phase0:** 00 ringkasan eksekutif; 01 audiens (5 persona); 02 dan 02b kompetitor dan celah konten; 03 keyword map (CSV, 188 baris, 37 halaman masing-masing satu kata kunci utama), 03b klaster, 03c kalender 24 judul, 03d brief 5 artikel; 04 IA dan peta URL; 05 penawaran; 06 pesan, naskah, SEO copy, pesan WhatsApp, draf kebijakan privasi dan syarat layanan; 07 dan 07b SEO teknis dan pengukuran; 08, 08b, 08c, 08d desain, token, wireframe ASCII, sistem gerak; 09 bukti sosial; 10 kepatuhan dan risiko (18 risiko); 11 metrik dan gerbang; asset-register.csv; decision-log.md; open-questions.md; evidence-checklist.md; verifikasi-mandiri.md.

## 6. Keadaan kode Fase 1 (M1 sampai M4 selesai)

**Teks brief Fase 1 yang diterima berhenti di M4 (seed).** M5 sampai M13 dan bagian 7 (default skema), 8 (gerbang), 9, 10 (serah) tidak diterima.

**Stack terpasang (dipin persis):** Node 24.x, pnpm 12.15.0, next 16.4.2, react dan react-dom 19.3.1, typescript 6.0.3, tailwindcss dan @tailwindcss/postcss 4.3.3, radix-ui 1.8.1, lucide-react 1.59.0, next-themes 0.4.6, class-variance-authority 0.7.1, clsx 2.1.1, tailwind-merge 3.7.0, tw-animate-css 1.4.0, drizzle-orm 0.45.4, drizzle-kit 0.31.11, pg 8.23.1, zod 4.6.7, @t3-oss/env-nextjs 0.13.11, server-only 0.0.1, pino 10.4.0, eslint 9.39.5, eslint-config-next 16.4.2, typescript-eslint 8.71.2, prettier 3.9.10, knip 6.42.0, dependency-cruiser 18.6.0, husky 9.1.7, lint-staged 17.6.0, @commitlint/cli dan config-conventional 21.2.4, tsx 4.23.15, vitest dan coverage-v8 5.0.5, jsdom 30.1.3, @testing-library/react 16.3.3, dom 10.4.2, jest-dom 7.0.1, @playwright/test 1.64.1, fast-check 4.10.2, shadcn 4.22.1 (CLI). Versi terverifikasi tetapi belum dipasang: better-auth 1.7.12, @sentry/nextjs 11.9.0, otplib 13.5.0, @axe-core/playwright 4.14.0, @lhci/cli 0.15.1, @testing-library/user-event 14.6.8, @neondatabase/serverless 1.2.0. Detail lisensi dan umur rilis: docs/phase1/dependency-register.md.

**Penyimpangan dari versi brief karena aturan umur rilis 7 hari (ADR-001):** next 16.4.2 (bukan 16.4.3), eslint-config-next 16.4.2, lucide-react 1.59.0 (bukan 1.61.0), knip 6.42.0 (bukan 6.43.0), typescript-eslint 8.71.2 (bukan 8.72.0), dependency-cruiser 18.6.0 (bukan 18.7.0). Naikkan next dan lainnya setelah rilis berumur 7 hari dan `pnpm audit` bersih. Penyimpangan lain: `@cyclonedx/cyclonedx-npm` dihapus (gagal di pnpm 12), SBOM memakai `pnpm sbom` bawaan lewat skrip `sbom:generate` (ADR-011).

**Struktur:** `src/app` (rute: beranda holding page noindex, `/api/health`, `/api/health/ready`, robots, ikon; grup `(admin)` hanya layout, loading, error sehingga `/admin` 404), `src/components` (Button shadcn, LogoAp, ErrorView), `src/config` (env.schema, env, site), `src/features/faq` (skema zod), `src/lib` (utils, typography), `src/server` (errors AppError bertipe dan pemeta hasil aksi atau HTTP, clock, logging pino dengan redaksi, db: schema 10 tabel, database, migrate dengan kunci advisory, migration-guard, pg-errors, seed; repositories; services; `container.ts` murni; `app-container.ts` berbasis env), `drizzle/` (migrasi 0000_init), `scripts/` (build, db-migrate, db-seed, check-migrations, check-typography), `tests/`, `e2e/`, `docs/`, `.github/` (CI, Dependabot dengan cooldown 7 hari, CODEOWNERS).

**Arsitektur (ADR-004):** handler atau Server Action tipis, lalu service, repository, db; dependensi ke dalam; injeksi lewat parameter dengan satu composition root; tujuh aturan dependency-cruiser menggagalkan CI. Modul server mengimpor `server-only`; skrip dijalankan dengan `node --conditions=react-server --import tsx`; Vitest memakai alias stub.

**Database (10 tabel):** services, service_packages, faqs, portfolio_projects, testimonials, leads, evidence_records, site_settings, articles, audit_logs. Konvensi: snake_case jamak, uuid, timestamptz, harga integer rupiah, enum Postgres, soft delete, slug dengan CHECK dan indeks unik parsial. Constraint kunci: testimoni terbit wajib persetujuan, bukti, dan tanggal terbit; proyek portofolio terbit wajib izin tercatat; lead koding wajib pernyataan tujuan; WhatsApp format ^62[0-9]{8,13}$; isi paket maksimal enam baris; rentang harga valid. Seed idempoten tidak menimpa suntingan admin: 4 layanan, 19 paket, 8 FAQ (draft), 3 proyek (draft), 2 pengaturan; tanpa testimoni atau artikel. Auth (Better Auth) belum ada; tabelnya ditambahkan pada M5 sebagai migrasi aditif.

**Variabel lingkungan:** DATABASE_URL (pooled), DATABASE_URL_UNPOOLED, BETTER_AUTH_SECRET (minimal 32 karakter), BETTER_AUTH_URL, SITE_URL, SITE_INDEXING (bawaan disabled; enabled hanya produksi, dilarang di preview), SENTRY_DSN, SENTRY_AUTH_TOKEN, LOG_LEVEL. Hanya nama dan format di `.env.example`.

**Keamanan dasar:** header statis (nosniff, X-Frame-Options DENY, Referrer-Policy, Permissions-Policy, COOP, HSTS tanpa preload, X-Robots-Tag noindex selama belum enabled); CSP belum diterapkan (nonce menonaktifkan halaman statis; alternatif hash lewat SRI; keputusan di modul keamanan; ADR-012); log berredaksi; rute admin tidak ada.

**Perintah:** `pnpm install --frozen-lockfile`, `pnpm dev`, `pnpm build` (menjalankan migrasi lebih dulu hanya bila VERCEL_ENV adalah preview atau production), `pnpm typecheck`, `pnpm lint`, `pnpm format:check`, `pnpm knip`, `pnpm depcruise`, `pnpm check:typography`, `pnpm db:generate`, `pnpm db:migrate`, `pnpm db:check`, `pnpm db:seed`, `pnpm test`, `pnpm test:integration` (butuh TEST_DATABASE_URL ke Postgres nyata), `pnpm test:e2e`, `pnpm sbom:generate`. Catatan: nama skrip `sbom` bentrok dengan perintah bawaan pnpm 12.

**Bukti verifikasi (39 langkah di docs/phase1/verification-log.md):** typecheck, lint strictTypeChecked, format, knip, depcruise (98 modul tanpa pelanggaran), db:check lulus; 44 tes unit dan komponen (11 berkas) dan 22 tes integrasi (5 berkas) pada PostgreSQL 16 nyata lulus; 5 tes e2e terhadap hasil build lulus; migrasi atomik teruji (kegagalan dibatalkan seluruhnya, perbaikan maju berhasil, dua runner bersamaan tidak ganda); latihan pg_dump lalu pg_restore memulihkan seluruh baris; `pnpm audit --prod` tanpa kerentanan; SBOM CycloneDX 1.7 (170 komponen); gitleaks 8.30.0 (checksum terverifikasi) bersih pada direktori dan riwayat git; TypeScript 7.0.2 memeriksa 55 berkas tanpa galat (kanari); commitlint menolak tipe tidak dikenal dan em dash; enam komit Conventional Commits melewati hook husky; klon bersih dari HEAD lulus instalasi beku, typecheck, lint, tes, dan build.

**ADR:** 001 umur rilis, 002 TypeScript, 003 ESLint 9, 004 arsitektur, 005 database dan driver, 006 migrasi, 007 privasi preview, 008 admin tertutup, 009 testimoni dan penolakan dummy, 010 logo, 011 SBOM, 012 header dan CSP, 013 tabel articles, 014 komponen shadcn manual. Dokumen lain: plan.md, owner-actions.md, threat-model.md, runbook.md, data-inventory.md, dependency-register.md.

## 7. Yang belum dikerjakan dan rencana lanjutan

**Status enam kriteria keberhasilan Fase 1:** (1) deploy otomatis ke Vercel sin1 dengan CI hijau: belum terbukti, butuh akun pemilik; (2) login 2FA TOTP wajib dan pendaftaran publik nonaktif: belum dikerjakan (M5); (3) skema termigrasi di Postgres Singapura dengan pemulihan teruji: sebagian (teruji di Postgres 16 lokal, Neon belum); (4) irisan vertikal FAQ dari UI admin sampai database dengan tes unit, integrasi, e2e: sebagian (sisi server ada, UI admin dan e2e menunggu auth); (5) baseline keamanan, observabilitas, CI/CD, rantai pasok: sebagian (belum CSP, Sentry, eksekusi CI); (6) dokumentasi: tersedia.

**Urutan yang disarankan [Inferensi, karena teks M5 sampai M13 tidak diterima]:** (a) tanyakan atau terima sisa brief; (b) M5 auth: Better Auth 1.7.12 dengan adapter Drizzle, pendaftaran publik nonaktif, 2FA TOTP wajib, cookie sesi aman, batas laju, `proxy.ts` untuk pemeriksaan optimistis, migrasi aditif untuk tabel auth, halaman login dan pendaftaran TOTP, tes e2e dengan otplib 13.5.0; (c) irisan FAQ admin: Server Actions memanggil service yang sudah ada, formulir, daftar, e2e, audit_logs terisi; (d) observabilitas: @sentry/nextjs 11.9.0 dan konfigurasi pino; (e) keamanan: keputusan CSP nonce atau hash dengan pengukuran, rate limiting; (f) jalankan CI di GitHub, branch protection, dan perbaiki bila ada selisih; (g) perbarui versi muda setelah 7 hari; (h) setelah gerbang Fase 1 lulus: Fase 2 sampai 6 (implementasi desain Rakit, konten dan naskah, formulir publik dengan Turnstile, Upstash, Resend pada Fase 4 menurut brief, blog dan SEO, peluncuran dengan SITE_INDEXING=enabled) [Inferensi dari brief; definisi fase tidak diterima].

**Tindakan pemilik yang menahan pembuktian (docs/phase1/owner-actions.md):** 2FA pada akun, repositori GitHub privat dengan branch protection, domain dan DNS, proyek Vercel Pro dengan batas belanja, Neon Singapura (produksi dan staging, tanpa preview branching dari produksi), variabel lingkungan langsung di Vercel, seed staging, uji pemulihan Neon, peran database berhak minimum (opsional), konfirmasi kepemilikan tiga proyek, pengiriman testimoni nyata beserta bukti, pengiriman sisa brief.

## 8. Lingkungan kerja agen sebelumnya dan jebakan yang sudah ditemui

Berlaku untuk sandbox yang dipakai; mungkin berbeda pada lingkungan lain.

- Node bawaan 22.22.2; Node 24.22.1 dan pnpm 12.15.0 dipasang lewat paket npm `node` dan `pnpm` di folder alat. PostgreSQL 16 dipasang lewat apt dan harus dihidupkan kembali pada tiap panggilan perintah (proses latar tidak bertahan).
- Shell adalah sh: brace expansion (`mkdir -p {a,b}`) tidak bekerja.
- Pengaturan `/proc/sys/vm/overcommit_memory` kembali ke 0 antar panggilan; knip (parser oxc) butuh nilai 1.
- pnpm 12: skrip build ditolak lewat `allowBuilds` pada pnpm-workspace.yaml (semua ditolak: esbuild, libxmljs2, unrs-resolver); `minimumReleaseAge: 10080` menegakkan umur rilis; perintah bawaan `sbom` menimpa skrip bernama sama.
- Drizzle membungkus galat pg: kode SQLSTATE ada di rantai `cause` (gunakan `getPgErrorCode`).
- API REST GitHub menolak permintaan (403); SHA tag aksi CI diambil lewat `git ls-remote`. Umur rilis aksi CI belum diverifikasi [Belum diketahui].
- Alat pencarian bukan SERP Google; pengambil halaman tidak menegakkan batas token dengan ketat; registry shadcn tidak terjangkau dari sandbox.
- Tanggal pada dokumen: Fase 0 bertanggal 2026-10-25; Fase 1 bertanggal 2026-10-27 dan 2026-10-28 (jam sandbox).

## 9. Risiko terbuka teratas

1. Akun Play Console bersama: satu pelanggaran dapat menangguhkan semua aplikasi klien (R-03).
2. Penyalahgunaan layanan koding untuk karya akademik (R-07); istilah "joki" memicu permintaan akademik (D-07).
3. Klaim proyek tanpa bukti (R-01).
4. Neon, Vercel, dan CI belum pernah dijalankan; perilaku pooling, migrasi saat build Vercel, dan CI GitHub belum terbukti.
5. Penanda persetujuan migrasi destruktif lemah tanpa branch protection yang mewajibkan tinjauan CODEOWNERS.
6. Belum ada CSP; belum ada admin dan 2FA.

## 10. Indeks artefak

- `andikadev-fase1.zip`: repositori lengkap dengan riwayat git (9 komit Conventional Commits berautor lokal "Agen Fase 1"; ubah autor bila perlu, lihat owner-actions).
- `docs-phase0.zip`: 25 berkas Fase 0 (sama dengan docs/phase0 pada repositori).
- Dokumen ini: docs/HANDOFF.md pada repositori.

## 11. Prompt awal untuk AI berikutnya

```
Anda melanjutkan proyek situs jasa Andika Putra Dev (pemilik: Wahyu Andika Putra). Baca docs/HANDOFF.md lebih dulu, lalu docs/phase0/00-ringkasan-eksekutif.md, docs/phase1/plan.md, docs/phase1/verification-log.md, dan ADR di docs/phase1/adr. Aturan mutlak: bahasa Indonesia formal teknis; tidak ada em dash atau en dash di keluaran, kode, dokumen, dan pesan commit; beri label [Terverifikasi], [Inferensi], [Asumsi], [Belum diketahui]; jangan mengarang fakta, versi, atau hasil uji; jangan menyatakan kode teruji bila tidak dijalankan dan catat perintah, kode keluar, dan keluaran di verification-log; tidak ada placeholder atau TODO; jangan meminta atau menyimpan rahasia; jangan mengubah data produksi tanpa konfirmasi pemilik; jangan membuat testimoni, klien, atau angka proyek fiktif. Keadaan: Fase 1 M1 sampai M4 selesai dan terbukti; M5 sampai M13 belum dikerjakan karena teks brief berhenti di M4. Minta pemilik mengirim sisa brief, atau lanjutkan berdasarkan kriteria keberhasilan Fase 1 pada HANDOFF bagian 7. Mulai dengan menjalankan pnpm install --frozen-lockfile dan seluruh gerbang kualitas untuk memastikan baseline hijau, lalu kerjakan satu modul per cabang dengan Conventional Commits. Akhiri tiap respons dengan satu pertanyaan lanjutan yang tajam.
```
