# Peralihan andikadev.com dari Situs Lama

Keadaan pada 2026-12-22: andikadev.com dilayani proyek Vercel `andikadev` dari repositori `andikaputradev/andikadev`. Repositori ini menggantikannya setelah halaman publik (Fase 4) selesai. [Terverifikasi: Vercel API, hanya baca]

**Panel admin saja belum cukup untuk peralihan.** Halaman publik repositori ini masih berupa halaman sementara. Memindahkan domain sebelum Fase 4 selesai akan menghilangkan halaman yang sudah terindeks.

## Prasyarat

- [ ] Halaman publik Fase 4 selesai, `SITE_STAGE=live` diuji di preview.
- [ ] Keempat artikel situs lama sudah dipindahkan dengan slug yang sama.
- [ ] Layanan Keamanan Siber dan Web3 sudah **terbit**. Selama masih draf, redirect dari alamat lamanya berakhir pada 404.
- [ ] `/hwpos` dan `/hwpos/unduhan/HWPOS-Setup-1.0.0.exe` menjawab 200, dan sidik jari berkasnya sama dengan yang tercatat pada docs/phase3/handoff.md bagian 8.
- [ ] Halaman `/hwpos` menampilkan harga atau ajakan bertanya harga, dan syarat pemakaiannya sudah terbit (owner-actions 37 dan 38).
- [ ] `/feed.xml`, `/llms.txt`, `/llms-full.txt`, dan berkas kunci IndexNow dibuat ulang atau sengaja dihentikan.
- [ ] `docs/phase3/redirect-situs-lama.csv` diimpor ke basis data produksi lewat panel.
- [ ] Pemulihan Neon pernah diuji.
- [ ] TTL DNS diperiksa; akses ke registrar dan Vercel siap.

## Langkah

1. Catat daftar URL yang terindeks dari Google Search Console.
2. Pada proyek baru, uji setiap URL lama terhadap alamat deployment produksi. Yang diterima hanya 200, 301, 308, atau 410 yang disengaja.
3. Vercel: lepaskan `andikadev.com` dan `www.andikadev.com` dari proyek lama, lalu pasang pada proyek baru. Keduanya berada pada tim yang sama, sehingga DNS tidak perlu berubah bila nameserver tetap. [Belum diketahui, periksa saat pelaksanaan]
4. Pastikan `www` dialihkan ke apex, dan `andikadev.my.id` serta `andikadev.ai.id` tetap dialihkan.
5. Setel `SITE_URL` dan `BETTER_AUTH_URL` ke `https://andikadev.com`, lalu deploy ulang.
6. Setel `SITE_INDEXING=enabled` paling akhir, setelah langkah 2 diulang pada domain asli.
7. Kirim sitemap baru di Search Console.

## Kembali ke situs lama

Pindahkan kedua domain kembali ke proyek `andikadev`. Jangan hapus proyek dan repositori lama sebelum situs baru stabil minimal 30 hari. [Asumsi] Pengalihan 301 yang sudah tersimpan di peramban pengunjung tidak dapat ditarik, jadi uji langkah 2 dengan teliti.
