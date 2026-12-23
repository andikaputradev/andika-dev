# ADR-024: Redirect di basis data, dibuat dalam transaksi yang sama dengan perubahan slug

- Status: diterima
- Tanggal: 2026-12-22
- Sumber: kode pada cabang kerja Fase 3; verification-log.md Fase 3
- Alat: tinjauan kode, uji otomatis lokal

## Konteks

Mengganti slug tanpa pengalihan mematikan tautan yang sudah terindeks. Situs lama juga punya peta URL yang berbeda.

## Keputusan

- Perubahan slug pada konten yang pernah terbit menulis redirect 301, memperbarui tautan internal di artikel, dan meratakan rantai lama, semuanya dalam satu transaksi.
- Redirect manual dan impor CSV (maksimal 500 baris) melewati validasi yang sama: deteksi putaran, awalan terlarang (`/admin`, `/api`, `/_next`, `/design`), larangan menutupi halaman hidup, dan daftar host tujuan luar.
- Kode yang didukung: 301, 302, 307, 308, 410.
- Fase 3 hanya mengelola data. Penerapannya pada lalu lintas publik adalah pekerjaan Fase 4 lewat `publicRedirects` dan tag cache `redirects`.

## Alternatif

- `redirects` di `next.config`: setiap perubahan memerlukan deploy.
- Bulk Redirects Vercel: mengikat ke vendor dan terpisah dari transaksi slug.

## Konsekuensi

- Sampai Fase 4 memasangnya, redirect tersimpan tetapi belum bekerja.
- Redirect 301 disimpan peramban pengunjung, jadi kesalahan sulit ditarik.

## Tingkat keyakinan

tinggi
