# Serah Terima Fase 3 ke Fase 4

- Status: kode dan dokumentasi selesai; checkpoint C1 sampai C3 menunggu pemilik
- Tanggal: 2026-12-22
- Sumber: kode pada cabang `claude/nifty-gauss-m1wbqa`; ADR 017 sampai 028
- Alat: tinjauan kode, pengujian lokal

Dokumen ini adalah kontrak antara panel admin dan halaman publik. Fase 4 memakai fungsi di bawah dan tidak menulis kueri konten sendiri.

## 1. Membaca konten

Berkas: `src/server/repositories/content/public-reads.ts`.

| Fungsi                                             | Hasil                                                               |
| -------------------------------------------------- | ------------------------------------------------------------------- |
| `listVisible(db, entity, { page, pageSize, now })` | satu halaman konten yang tampil saat `now`                          |
| `findVisible(db, entity, slug, now)`               | satu konten, atau `undefined`                                       |
| `sitemapEntries(db, siteUrl, now)`                 | path dan tanggal ubah; `noindex` dan kanonik ke tempat lain dibuang |

- `entity`: `service`, `product`, `project`, `article`, `testimonial`, `faq`.
- Syarat tampil berada di satu tempat, `visibleNow` pada `lifecycle.ts`: tidak di Sampah, berstatus terbit atau terjadwal, dan waktunya sudah lewat.
- Hasilnya bertipe `PublicContents`. Catatan izin, bukti, dan nama klien tanpa izin sudah dibuang; nama yang boleh tampil ada pada `clientLabel`.
- `listVisible` memuat isi per baris (satu sampai tiga kueri untuk tiap konten). **Wajib di-cache dengan tag**, dan jangan memanggilnya dengan `pageSize` besar pada rute dinamis.

Aturan arsitektur tetap berlaku: halaman memanggil layanan, bukan repository. Fase 4 menambah layanan baca publik tipis di `src/server/services` yang membungkus ketiga fungsi itu dengan cache.

## 2. Tag cache

Didefinisikan pada `src/lib/routes.ts` (`cacheTags`) dan diinvalidasi setelah commit dengan `revalidateTag(tag, { expire: 0 })`.

| Tag                     | Diinvalidasi saat                                                   |
| ----------------------- | ------------------------------------------------------------------- |
| `content:<entity>`      | konten jenis itu disimpan, terbit, ditarik, dihapus, atau diurutkan |
| `content:<entity>:<id>` | satu konten berubah                                                 |
| `redirects`             | redirect berubah, termasuk otomatis dari slug                       |
| `settings`              | pengaturan disimpan                                                 |
| `media`                 | media didaftarkan, diubah, atau dihapus permanen                    |
| `taxonomy`              | kategori atau tag berubah                                           |

Konten terjadwal muncul karena waktu berjalan, bukan karena mutasi. Halaman yang di-cache harus punya umur maksimum, misalnya lima menit, supaya tidak bergantung pada cron. (ADR-022)

## 3. Media

- Komponen: `CloudinaryImage` pada `src/components/media/cloudinary-image.tsx`. Isi `asset`, `shape`, `sizes`; `eager` hanya untuk gambar LCP.
- Pembangun URL murni: `deliveryUrl` dan `loaderUrl` pada `src/lib/media/delivery.ts`. Gambar OG memakai bentuk `191x100`.
- Bentuk yang ada: `16x9`, `4x3`, `1x1`, `3x4`, `191x100`, `fit`. Menambah bentuk atau lebar memerlukan `pnpm media:sync --terapkan` **sebelum** deploy.
- Media diambil dengan `findMediaByIds`; buang yang `deletedAt` terisi.
- CSP publik perlu tetap memuat `res.cloudinary.com` pada `img-src`.

## 4. Teks kaya

`RichText` pada `src/features/content/render/rich-text.tsx` menerima `doc` dan `context` (`media: ReadonlyMap<string, ImageAsset>`, `whatsappHref(preset)`). Tidak ada HTML mentah.

`deriveContent(doc)` pada `src/features/content/rich-text/derive.ts` memberi daftar isi (`headings`, dengan id yang sama seperti hasil render), waktu baca, teks polos, dan `mediaIds` yang perlu dimuat sebelum render.

## 5. Pratinjau draf

- Panel membuat tautan `<SITE_URL>/api/pratinjau?token=...`, berlaku 15 menit. **Rute itu belum ada**; Fase 4 membuatnya.
- Rute tersebut memanggil `verifyPreviewToken(secret, token, now)` dari `src/server/security/preview-token.ts`, mengaktifkan `draftMode()`, lalu mengalihkan ke `path` dari hasil verifikasi. Jangan memakai tujuan dari query string.
- Dalam mode draf, baca lewat layanan konten, bukan `findVisible`.

## 6. Pengaturan

`readSetting(key, stored)` pada `src/features/settings/registry.ts` mengembalikan nilai bertipe dan memakai nilai bawaan bila baris tidak ada atau tidak sah. Kunci: `brand`, `contact`, `social`, `whatsapp_templates`, `seo_defaults`. `src/config/site.ts` masih dipakai halaman sementara dan digantikan pada Fase 4.

## 7. Redirect

`publicRedirects(db)` pada `src/server/repositories/redirect-repository.ts` mengembalikan `fromPath`, `toPath`, `statusCode`. `toPath` kosong berarti 410. Fase 4 menerapkannya sebelum halaman 404 dan meng-cache dengan tag `redirects`. Data situs lama: `docs/phase3/redirect-situs-lama.csv`.

## 8. Rute

`publicPathFor(entity, slug)` pada `src/lib/routes.ts` adalah satu-satunya pembuat alamat konten. Produk, testimoni, dan FAQ mengembalikan `null` karena tidak punya halaman detail pada peta URL Fase 0. Validasi tautan internal, sitemap, dan redirect memakai fungsi yang sama.

### Halaman HW POS

`/hwpos` adalah halaman tetap dengan alamat yang sama seperti situs lama (D3-35). Naskahnya ada pada `app/hwpos/page.tsx` dan `lib/hwpos.ts` di repositori `andikaputradev/andikadev`, SHA 1618ca1.

- Berkas `/hwpos/unduhan/HWPOS-Setup-1.0.0.exe` wajib tetap pada alamat itu dan identik: 16.801.792 byte, SHA-256 `c99f2aa3086d9cb87bddae09fbc97c55216eb1a863e5d5f0dda28c70081fbd55`. [Terverifikasi: dihitung ulang dari berkas pada repositori lama]
- Pindahkan juga tes situs lama yang mencocokkan ukuran dan sidik jari dengan berkasnya (`tests/hwpos-unduhan.test.ts`).
- HW POS berbayar (D3-36). Baca harga dari produk terbit dengan slug `hwpos`. Bila produk itu belum terbit, slugnya berubah, atau harganya kosong, tampilkan Tanya harga lewat WhatsApp; jangan menulis angka di kode.
- Tulis berbayar dan syarat pemakaian di dekat tombol unduh. Pemasang boleh tetap terbuka: tanpa server HW POS aplikasinya tidak dapat dipakai [Terverifikasi pada docs/fakta-resmi.md situs lama]. Apakah server membatasi jumlah perangkat menurut lisensi [Belum diketahui].
- Pakai nama HW POS saja. Nama panjang HolyWings POS ditahan sampai owner-actions 38 selesai.
- Pertahankan bagian batas versi: pemasang belum bertanda tangan digital, server dipasang terpisah, dan hal yang belum diuji.
- Paket server dan APK Android tidak boleh dipublikasikan; paket server memuat kode sumber API.

## 9. Leads

Panel hanya membaca dan menindaklanjuti. Fase 4 menulis jalur masuknya: formulir publik, validasi `leads_*`, `consent_recorded_at`, `retain_until`, hash IP, batas laju, dan perlindungan bot. Nomor dinormalkan dengan `normalizeWhatsApp`.

## 10. Yang harus dikerjakan atau diputuskan di Fase 4

1. Seluruh halaman publik, metadata, JSON-LD, sitemap, dan robots.
2. Rute `/api/pratinjau` dan penerapan redirect.
3. Formulir leads dan kebijakan privasi, termasuk transfer data ke luar Indonesia.
4. Pemindahan empat artikel situs lama, serta naskah dan tanya jawab dua halaman layanan (Keamanan Siber, Web3).
5. Enam halaman layanan, bukan empat seperti peta URL Fase 0 (ADR-028). Formulir leads menanyakan kepemilikan atau izin tertulis bila layanan yang dipilih Keamanan Siber.
6. Peninjauan CSP publik (ADR-018).
7. `/feed.xml`, `/llms.txt`, dan `/llms-full.txt`: ada di situs lama, belum ada pada rencana. Buat ulang atau hentikan dengan sengaja. Berkas kunci IndexNow ikut rencana pada `docs/phase0/07-seo-teknis.md`.
8. Peralihan domain menurut `docs/runbooks/08-peralihan-domain.md`.

## 11. Yang belum terbukti

| Hal                                                       | Mengapa                                                          |
| --------------------------------------------------------- | ---------------------------------------------------------------- |
| Unggah, transformasi, dan penghapusan di Cloudinary nyata | host ditolak sandbox agen dan kunci hanya boleh dipegang pemilik |
| Cron, migrasi saat build, dan region di Vercel            | belum ada proyek Vercel untuk repositori ini                     |
| Neon: pooling dan pemulihan                               | belum ada proyek Neon                                            |
| Skrip tugas pemilik dan pembaca layar                     | memerlukan orang dan perangkat nyata                             |
