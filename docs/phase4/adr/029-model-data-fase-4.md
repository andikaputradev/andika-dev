# ADR-029: Model data Fase 4

- Status: diterima
- Tanggal: 2026-12-23
- Sumber: brief Fase 4 bagian 7; docs/phase0/04-ia-url.md; docs/phase0/06-pesan-dan-naskah.md bagian 3; migrasi `0005_fase4`
- Alat: drizzle-kit 0.31, PostgreSQL 16.16 lokal, uji integrasi

## Konteks

Fase 4 memerlukan halaman statis yang disunting pemilik, antrean pemberitahuan leads, dan pengukuran harian tanpa data pribadi. Naskah Fase 0 juga memberi setiap layanan H1 yang berbeda dari nama layanannya, misalnya nama "Pembuatan Website" dengan H1 "Jasa Pembuatan Website untuk Usaha, Sekolah, dan Bisnis Kecil".

## Keputusan

- `pages` memakai pola konten Fase 3 sepenuhnya: status, jadwal, versi, riwayat, SEO, dan redirect otomatis saat slug berubah. Alamatnya berada di akar situs (`/tentang`), sehingga slug yang dipakai rute bawaan ditolak.
- `services.headline` (boleh kosong) menyimpan H1. Bila kosong, nama layanan dipakai. Kolom ini **menambah** struktur yang disepakati pada Fase 3.
- Bagian layanan yang berupa prosa (untuk siapa, yang didapat, tidak termasuk, syarat) tetap berada pada isi teks kaya layanan, bukan kolom baru.
- `lead_outbox` unik per lead dan saluran, dan ikut terhapus saat lead dihapus, supaya penghapusan data pribadi tidak meninggalkan sisa.
- `analytics_events_daily` memakai kunci unik `NULLS NOT DISTINCT` supaya kolom opsional yang kosong tetap menambah baris yang sama.
- `pages` dan `services.headline` hanya bersifat tambahan (expand), sehingga versi aplikasi sebelumnya tetap berjalan pada skema baru.

## Alternatif

- H1 dari nama layanan: tanpa kolom baru, tetapi menu, breadcrumb, dan kartu akan memuat kalimat panjang.
- Kolom terpisah untuk tiap bagian layanan: struktur lebih ketat, tetapi mengubah formulir admin dan mengunci urutan bagian. Dapat ditambah kemudian bila isi antarhalaman mulai tidak seragam.
- Tabel kunci-nilai untuk halaman statis: lebih kecil, tetapi kehilangan jadwal, riwayat, dan pemeriksaan terbit.

## Konsekuensi

- `NULLS NOT DISTINCT` memerlukan PostgreSQL 15 atau lebih baru. CI memakai 17. [Asumsi] Neon memakai versi yang sama; periksa saat proyek dibuat.
- Tautan internal ke `/tentang`, `/kebijakan-privasi`, dan `/syarat-layanan` kini diperiksa terhadap basis data, sehingga konten yang menautkannya baru dapat terbit setelah halaman itu terbit.

## Tingkat keyakinan

tinggi
