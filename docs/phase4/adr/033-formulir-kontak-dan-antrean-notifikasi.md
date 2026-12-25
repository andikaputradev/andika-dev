# ADR-033: Formulir kontak dengan nonce, penyaring spam berlapis, dan antrean notifikasi

- Status: diterima untuk C2, menunggu tinjauan pemilik
- Tanggal: 2026-12-23
- Sumber: brief Fase 4 modul H9; docs/phase0/10-kepatuhan-risiko.md (R-07); dokumentasi Turnstile (https://developers.cloudflare.com/turnstile/) dan kunci idempoten Resend (https://resend.com/docs/dashboard/emails/idempotency-keys), diakses 2026-12-23
- Alat: Next.js 16.4.6, PostgreSQL 16.16, Playwright 1.64.1

## Konteks

Halaman publik lain statis dan memakai CSP tanpa nonce. Turnstile memerlukan skrip dan bingkai dari `challenges.cloudflare.com`, sedangkan kehilangan satu lead lebih merugikan daripada satu notifikasi ganda.

## Keputusan

1. `/kontak` berada pada grup rute `(contact)` yang dinamis. Proxy memberi CSP dengan nonce dan `strict-dynamic`; `challenges.cloudflare.com` hanya diizinkan pada rute ini. Tautan menuju `/kontak` memuat dokumen penuh supaya kebijakan halaman asal tidak terbawa.
2. Pemeriksaan kiriman berurutan dari yang termurah: token formulir bertanda tangan (usia 3 detik sampai 24 jam), isian jebakan, validasi, token Turnstile kosong, 5 kiriman per jaringan per jam, verifikasi Turnstile, lalu 3 kiriman per kontak per hari.
3. Lead dan baris antrean notifikasi ditulis dalam satu transaksi. Pengiriman pertama berjalan setelah respons; job `lead-outbox` tiap 5 menit mengulang dengan jeda bertambah, paling banyak 8 kali.
4. Persetujuan dicatat dengan waktu dan versi: versi teks persetujuan ditambah versi kebijakan privasi yang sedang terbit. Formulir tidak tampil bila kebijakan privasi belum terbit atau kunci belum dipasang; WhatsApp dan email tetap tampil.
5. Alamat IP tidak disimpan. Yang disimpan adalah HMAC harian atas jaringan (IPv6 dipotong ke /64), dan dikosongkan setelah 30 hari.
6. Resend dan Telegram dipanggil dengan `fetch`, tanpa SDK.

## Alternatif

| Alternatif                                    | Alasan ditolak                                                                                |
| --------------------------------------------- | --------------------------------------------------------------------------------------------- |
| Mengizinkan Turnstile pada CSP semua halaman  | memperluas izin skrip pihak ketiga ke halaman yang tidak membutuhkannya                       |
| Mengirim email langsung di dalam aksi         | gangguan Resend membuat pengunjung melihat galat walau lead tersimpan, atau notifikasi hilang |
| Vercel Queues                                 | menambah layanan dan biaya untuk volume puluhan pesan per hari                                |
| Batas kontak sebelum Turnstile, seperti brief | pihak lain dapat menghabiskan jatah nomor seseorang tanpa lolos Turnstile                     |

## Konsekuensi

- Formulir memerlukan JavaScript. Tanpa JavaScript, halaman menampilkan pemberitahuan dan tautan WhatsApp.
- Jadwal 5 menit memerlukan paket Vercel Pro. Pada paket Hobby deploy akan ditolak.
- Notifikasi Telegram dapat terkirim dua kali bila proses mati tepat setelah pengiriman. Email memakai kunci idempoten.
- Pesan untuk batas laju dan gangguan sengaja sama, supaya pengirim spam tidak tahu batas mana yang tercapai.

## Tingkat keyakinan

tinggi untuk CSP dan antrean (diuji dengan layanan tiruan); sedang untuk angka batas; [Belum diketahui] untuk perilaku Turnstile dan Resend nyata
