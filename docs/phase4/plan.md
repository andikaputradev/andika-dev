# Rencana Fase 4: Situs Publik dan SEO

- Status: C1 disetujui 2026-12-23; H6 sampai H11 selesai; berhenti di C2 menunggu persetujuan pemilik
- Tanggal: 2026-12-23
- Sumber: brief Fase 4 (teks dari pemilik, 2026-12-23); docs/HANDOFF.md; docs/phase0 (03, 04, 05, 06, 07, 07b); docs/design; docs/phase3/handoff.md; kode pada SHA 8b82dbf; dokumentasi Next.js 16.4.6 yang terpasang pada `node_modules/next/dist/docs`
- Alat: Node 24.24.0, pnpm 12.15.0, PostgreSQL 16.16, Playwright 1.64.1 dengan Chromium bawaan lingkungan

## 1. Ringkasan temuan saat masuk

1. **Prasyarat fase belum lulus, tetapi dapat ditandai dengan alasan** (bagian 2). Perintah pemilik untuk melanjutkan dicatat sebagai izin mulai Fase 4, bukan sebagai persetujuan checkpoint fase sebelumnya (D4-01).
2. **Komponen Fase 2 baru sampai C1.** Token, bentuk, dan tipografi tersedia; komponen beranda (N5 sampai N13) belum ada. Fase 4 membangun bagian yang diperlukan langsung di atas token itu (D4-02).
3. **Lapisan baca publik sudah siap** (`listVisible`, `findVisible`, `sitemapEntries`, `visibleNow`), tetapi belum punya cache, DTO, dan pembaca draf.
4. **Naskah layanan Fase 0 belum masuk basis data.** Empat layanan terbit tanpa isi dan SEO; delapan FAQ masih draf.
5. **Artikel nyata belum ada.** Brief artikel Fase 0 mensyaratkan pengalaman nyata pemilik. Templat artikel dibuktikan dengan isi contoh pada basis data uji saja (D4-05).

## 2. Gerbang masuk

| Gerbang                                  | Keadaan                                                         | Alasan ditandai                               |
| ---------------------------------------- | --------------------------------------------------------------- | --------------------------------------------- |
| CI hijau pada basis kerja                | Lulus: run CI dan Keamanan pada SHA 8b82dbf sukses (2026-12-23) | [Terverifikasi] GitHub REST API               |
| Tes lokal pada basis kerja               | Lulus: 655 tes, cakupan baris 90,37 persen                      | [Terverifikasi] verification-log.md baris 1   |
| Fase 1 M5 sampai M10                     | Dikerjakan pada Fase 3 kecuali Sentry dan proyek Vercel         | Menunggu tindakan pemilik                     |
| Fase 2 C1                                | Belum disetujui tertulis; N5 sampai N13 belum dibangun          | Ditandai: D4-02                               |
| Fase 3 C1 sampai C3                      | Belum disetujui tertulis; PR 9 dan 10 belum digabung            | Ditandai: D4-01                               |
| Integrasi nyata Cloudinary, Neon, Vercel | [Belum diketahui]                                               | Menunggu akun pemilik; lihat owner-actions.md |

## 3. Urutan kerja

| Tahap                | Modul                                                                                                                           | Keluaran               |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------- | ---------------------- |
| Sekarang             | H1 sampai H5, ditambah potongan minimum H7 (satu templat artikel dan daftar), H11 (robots, sitemap), H12 (JSON-LD), H15 (audit) | Irisan vertikal **C1** |
| Setelah C1 disetujui | H6 sampai H11                                                                                                                   | **C2**                 |
| Setelah C2 disetujui | H12 sampai H16                                                                                                                  | **C3**                 |

Potongan minimum H7, H11, H12, dan H15 ditarik ke depan karena brief meminta C1 membuktikan metadata, JSON-LD, dan audit SEO pada satu halaman layanan dan satu artikel.

### Rincian sampai C1

| Modul | Isi                                                                                                                                                                     | Bukti                                               |
| ----- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- |
| H1    | Variabel lingkungan baru, migrasi `0005`, entitas `halaman` lengkap dengan CRUD admin, bagian pengaturan publikasi, port integrasi dan adaptor palsu, aturan dependensi | Uji unit, integrasi, migrasi dari basis data kosong |
| H2    | Layanan baca publik dengan DTO, cache bertag, metadata, JSON-LD, pratinjau draf, aturan URL, 404 dan galat                                                              | Uji integrasi dan e2e, termasuk uji peracunan cache |
| H3    | Beranda "Rakit"                                                                                                                                                         | e2e, axe, tangkapan layar                           |
| H4    | `/jasa` dan `/jasa/[slug]`                                                                                                                                              | Sama, ditambah audit SEO                            |
| H5    | `/harga` dengan perbandingan dan penentu paket                                                                                                                          | Sama                                                |
| C1    | `/blog` dan `/blog/[slug]` minimum, robots, sitemap, `scripts/seo-audit.ts`                                                                                             | Laporan audit dua mode                              |

### Rincian sampai C2

| Modul          | Isi                                                          | Bukti                                                               |
| -------------- | ------------------------------------------------------------ | ------------------------------------------------------------------- |
| H6             | `/portofolio`, saringan layanan, studi kasus, ambang tampil  | `e2e/situs.spec.ts`, integrasi `public-site`                        |
| H7             | blog lengkap, paginasi, kategori, tag, RSS, artikel terkait  | sama                                                                |
| H8             | testimoni, FAQ, Tentang, tiga halaman kebijakan              | sama                                                                |
| H9             | formulir kontak, leads, antrean notifikasi                   | `e2e/kontak.spec.ts`, integrasi `leads-intake`, Turnstile uji di CI |
| H10            | kejadian, vitals, panel Analitik                             | `e2e/pengukuran.spec.ts`, integrasi `measurement`                   |
| H11            | redirect, 410, robots, sitemap bergambar, IndexNow, manifest | `e2e/situs.spec.ts`, integrasi `search-submission`                  |
| H13 (sebagian) | kartu berbagi 1200x630                                       | audit SEO memeriksa setiap kartu                                    |

## 4. Arsitektur singkat

```
rute publik (statis atau ISR)
  -> features/*/public   (cache bertag, DTO, tanpa SQL)
    -> layanan publicContent pada container
      -> repositories/content/public-reads (visibleNow)
        -> PostgreSQL
mutasi admin -> revalidateTag(content:entitas) -> halaman publik dirender ulang
/api/draft -> token bertanda tangan -> draftMode + kuki terikat path -> pembaca draf
```

```
/kontak -> aksi server -> penyaring -> transaksi (lead + antrean) -> after() atau cron -> Resend, Telegram
sendBeacon -> /api/events, /api/vitals -> jumlah harian -> panel Analitik
proxy -> peta redirect di memori -> 301, 302, 307, 308, atau 410
cron 15 menit -> sitemap dibandingkan search_submissions -> IndexNow
```

Pengecualian dinamis: `/api/*`, respons pratinjau, dan `/kontak`.

## 5. Asumsi

- [Asumsi] Naskah layanan, FAQ, dan beranda pada docs/phase0/06 dipakai sebagai naskah yang disetujui untuk **staging**, sesuai izin pada brief Fase 4 bagian 2. Produksi tetap menunggu konfirmasi pemilik.
- [Asumsi] Kontak WhatsApp dan email memakai nilai pada pengaturan; jam balas tidak ditampilkan karena masih berlabel asumsi pada Fase 0.
- [Inferensi] `revalidate = 300` cukup sebagai batas atas keterlambatan konten terjadwal, karena mutasi admin selalu memicu invalidasi tag (ADR-022).

## 6. Risiko

| Risiko                                              | Dampak                               | Mitigasi                                                                                 |
| --------------------------------------------------- | ------------------------------------ | ---------------------------------------------------------------------------------------- |
| Draf bocor ke cache bersama                         | Konten belum terbit tampil ke publik | `draftMode` melewati cache; kuki terikat path dan berumur 15 menit; uji peracunan cache  |
| Muatan JavaScript awal melampaui 170 KB             | Gerbang performa gagal               | Terukur 159 sampai 163 KB per templat untuk peramban modern; gerbang CI 170 KB (ADR-032) |
| Halaman situs tampil di produksi sebelum peluncuran | Konten belum disetujui terbuka       | Pada `SITE_STAGE=coming-soon` semua rute situs memberi 404 dan beranda tetap sementara   |
| Halaman tipis                                       | Kualitas indeks turun                | Rute hub hanya ada bila ada isi; layanan tanpa isi tidak dapat terbit                    |
| Bukti uji berasal dari layanan palsu                | Integrasi nyata belum terbukti       | Dicatat terpisah pada owner-actions.md                                                   |

## 7. Batas pekerjaan ini

Tidak mengubah `SITE_STAGE` atau `SITE_INDEXING` produksi, tidak menjalankan seed produksi, tidak membuat testimoni, proyek, atau artikel, dan tidak melewati C2 tanpa persetujuan tertulis.
