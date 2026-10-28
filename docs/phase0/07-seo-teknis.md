# 07 Rencana SEO Teknis dan Data Terstruktur

- Status: draf (menunggu verifikasi dokumen Google yang ditandai [Belum diketahui])
- Tanggal: 2026-10-25
- Sumber: registry npm, Next.js 16.4.3 stabil terbaru (https://registry.npmjs.org, diakses 2026-10-25); meta HTML naz-media.com dan bilcode.id (https://naz-media.com dan https://bilcode.id, diakses 2026-10-25); brief Fase 0 (WP8)
- Alat: web_fetch (membaca meta), skill seo-technical-audit dan seo-schema-structured-data (acuan umum)

## 1. Ringkasan temuan

- Dua pengamatan teknis pada kompetitor rujukan menjadi pelajaran: satu situs memakai locale Open Graph en_US pada konten Indonesia (naz-media.com), dan satu situs mengembalikan HTML tanpa isi halaman pada pengambilan statis, yang menandakan render sisi klien (bilcode.id) [Inferensi: bisa jadi karena pengambil tidak menjalankan JavaScript]. Rencana kita: id_ID konsisten dan seluruh konten penting dirender di server.
- Markup FAQ, HowTo, dan Review **tidak direncanakan** sampai kelayakannya diverifikasi di Google Search Central. [Belum diketahui: pengetahuan penyusun menyebut FAQ dibatasi untuk situs tertentu dan HowTo dihentikan, tetapi belum diverifikasi pada sesi ini; keputusan default: tidak dipakai]
- Data terstruktur dipakai untuk kejelasan entitas, bukan mengejar tampilan khusus di hasil pencarian.

## 2. Asumsi

- [Asumsi] Domain utama https://andikadev.com tanpa www; andikaputradev.my.id sementara.
- [Asumsi] Next.js 16 App Router; metadata lewat API metadata bawaan; sitemap dan robots lewat berkas konvensi. [Inferensi: verifikasi pada dokumentasi Next.js 16 saat implementasi]

## 3. Matriks metadata per template

| Template                           | Title (sekitar 60)                                                | Description (sekitar 155) | Canonical                      | OG                     | Robots                                 |
| ---------------------------------- | ----------------------------------------------------------------- | ------------------------- | ------------------------------ | ---------------------- | -------------------------------------- |
| Beranda                            | tetap, lihat 06 bagian 5                                          | tetap                     | https://andikadev.com/         | gambar OG tetap, id_ID | index, follow                          |
| Hub /jasa                          | "Layanan Andika Putra Dev: Website, Aplikasi, Play Store, Koding" | ringkasan empat layanan   | URL sendiri                    | OG tetap               | index, follow                          |
| Layanan                            | tetap per halaman (06)                                            | tetap                     | URL sendiri                    | OG dinamis per layanan | index, follow                          |
| Harga                              | tetap (06)                                                        | tetap                     | URL sendiri                    | OG tetap               | index, follow                          |
| Portofolio hub                     | tetap (06)                                                        | tetap                     | URL sendiri                    | OG tetap               | index, follow                          |
| Studi kasus                        | "{judul proyek}                                                   | Contoh Pekerjaan"         | satu kalimat masalah dan hasil | URL sendiri            | OG dinamis dari judul                  | index, follow |
| Blog hub                           | "Blog dan Panduan Website, Aplikasi, Play Store"                  | ringkasan empat pilar     | URL sendiri                    | OG tetap               | index, follow                          |
| Artikel dan pilar                  | judul artikel + merek (dipangkas 60)                              | ringkasan jawaban         | URL sendiri                    | OG dinamis             | index, follow                          |
| Tentang, FAQ, Kontak               | tetap (06)                                                        | tetap                     | URL sendiri                    | OG tetap               | index, follow                          |
| Hukum                              | nama halaman + merek                                              | satu kalimat isi          | URL sendiri                    | OG tetap               | index, follow                          |
| /kontak/terima-kasih, /404, /admin | nama halaman                                                      | tanpa                     | tanpa canonical bermakna       | tanpa                  | noindex (header X-Robots-Tag dan meta) |

## 4. Data terstruktur per tipe

| Tipe                                                                                                                                                   | Halaman              | Isi                                                                                                                | Catatan                                                                                              |
| ------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------- | ------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------- |
| Organization dan ProfessionalService                                                                                                                   | Beranda, Tentang     | nama, URL, logo, kontak, areaServed Indonesia, sameAs                                                              | LocalBusiness hanya bila alamat atau area layanan nyata dan Business Profile layak [Belum diketahui] |
| Person                                                                                                                                                 | Tentang, artikel     | nama, jobTitle, sameAs (GitHub, LinkedIn)                                                                          | tanpa gelar yang belum terbukti                                                                      |
| WebSite                                                                                                                                                | Beranda              | nama, URL                                                                                                          | kotak pencarian situs tidak diklaim                                                                  |
| Service dengan Offer                                                                                                                                   | Layanan              | nama layanan, penyedia, areaServed; harga hanya setelah pemilik menyetujui dan harus sama dengan harga yang tampak | tujuan kejelasan entitas; tidak diharapkan memicu tampilan khusus                                    |
| BlogPosting                                                                                                                                            | Artikel              | headline, author (Person), datePublished, dateModified, image                                                      | tanggal harus sesuai isi                                                                             |
| BreadcrumbList                                                                                                                                         | Semua selain beranda | itemListElement                                                                                                    | tampilan di hasil pencarian dapat berubah [Belum diketahui]                                          |
| URL profil sosial pada sameAs dibentuk dari nama akun @andikaputradev dan wajib dibuka satu per satu sebelum dipakai [Asumsi]. Contoh JSON-LD beranda: |

```json
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "ProfessionalService",
      "@id": "https://andikadev.com/#bisnis",
      "name": "Andika Putra Dev",
      "url": "https://andikadev.com/",
      "email": "wahyuandikaputra.co.id@gmail.com",
      "telephone": "+6287730139582",
      "areaServed": { "@type": "Country", "name": "Indonesia" },
      "founder": { "@id": "https://andikadev.com/tentang#wahyu" },
      "sameAs": [
        "https://github.com/andikaputradev",
        "https://www.linkedin.com/in/wahyu-andika-putra"
      ]
    },
    {
      "@type": "Person",
      "@id": "https://andikadev.com/tentang#wahyu",
      "name": "Wahyu Andika Putra",
      "jobTitle": "Pengembang perangkat lunak",
      "worksFor": { "@id": "https://andikadev.com/#bisnis" },
      "sameAs": [
        "https://github.com/andikaputradev",
        "https://www.linkedin.com/in/wahyu-andika-putra"
      ]
    }
  ]
}
```

## 5. Kebijakan canonical, redirect, sitemap, robots

- **Canonical:** satu URL per konten, tanpa parameter pelacakan; https dan apex; tanpa garis miring akhir (konsisten dengan konfigurasi Next.js).
- **Redirect:** perubahan slug dicatat pada tabel redirect di repositori; status permanen. Domain sementara dialihkan ke domain utama dengan status 301 sesuai brief. [Inferensi: di Next.js, opsi permanent menghasilkan 308; untuk 301 tetap gunakan statusCode atau pengaturan domain di Vercel; verifikasi saat implementasi]
- **Sitemap:** dibuat otomatis, memuat hanya halaman terbit dan beranotasi lastmod yang jujur; tidak memuat /admin, /404, /kontak/terima-kasih, atau halaman bersyarat yang belum terbit.
- **Robots:** izinkan semua halaman publik; Disallow /admin sebagai tambahan, bukan satu-satunya kendali noindex.
- **Gambar OG dinamis:** dibuat per layanan, studi kasus, dan artikel; teks id-ID; ukuran 1200 kali 630.
- **IndexNow (Bing):** kirim URL baru dan berubah setelah terbit; Google tidak memakainya. [Belum diketahui: verifikasi dokumentasi IndexNow saat implementasi]
- **Migrasi domain:** (1) verifikasi properti Domain kedua domain di Search Console; (2) 301 satu-ke-satu dari andikaputradev.my.id ke URL setara di andikadev.com; (3) gunakan alat Change of Address bila tersedia; (4) pertahankan domain lama dan redirect minimal satu tahun; (5) pantau laporan pengindeksan tiap minggu selama 8 minggu. [Belum diketahui: durasi minimal menurut dokumentasi Google belum diverifikasi]

## 6. SEO lokal

- Google Business Profile sebagai bisnis area layanan **hanya bila layak**: pedoman Google mensyaratkan interaksi langsung dengan pelanggan atau perjalanan ke pelanggan; bisnis yang sepenuhnya daring dapat tidak memenuhi syarat. [Belum diketahui: verifikasi pedoman Business Profile sebelum mendaftar]
- Konsistensi NAP: nama Andika Putra Dev, nomor +6287730139582, email yang sama di situs, profil, dan sosial.
- Satu halaman lokal bermakna (/jasa/website-jawa-tengah), bersyarat (lihat 04-ia-url.md). Tidak ada halaman per kota.

## 7. Sinyal kepercayaan

Profil pemilik dan penulis (Person dengan sameAs), studi kasus nyata dengan izin, kebijakan privasi, syarat layanan, informasi kontak jelas, tanggal terbit dan pembaruan artikel, sumber primer pada artikel.

## 8. Target performa

LCP sampai 2,5 detik, INP sampai 200 milidetik, CLS sampai 0,1 pada persentil 75 data lapangan; diuji pada Android kelas menengah dengan jaringan terbatas. [Inferensi: ambang sesuai brief; verifikasi di https://web.dev/articles/vitals] Anggaran: berkas huruf hingga 90,1 KB (diukur untuk Archivo latin wdth dan wght), JS gerak jalur kritis 12 KB gzip (lihat 08-arah-desain.md).

## 9. Risiko dan batasan

- Pengukuran PageSpeed Insights dan Lighthouse kompetitor tidak dapat dijalankan dari lingkungan ini; lihat 02-kompetitor.md.
- Sebagian ketentuan Google belum diverifikasi; semuanya ditandai dan masuk open-questions.md.
