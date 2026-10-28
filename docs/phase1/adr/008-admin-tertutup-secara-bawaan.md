# ADR-008: Admin tertutup secara bawaan

- Status: diterima
- Tanggal: 2026-10-27
- Sumber: registry npm (https://registry.npmjs.org, diakses 2026-10-27); keluaran perintah pada verification-log.md
- Alat: npm view, pnpm 12.15.0, Node 24.22.1

## Konteks

Autentikasi (M5) belum ada pada teks brief yang diterima.

## Keputusan

Grup rute (admin) hanya memuat layout noindex, loading, dan error; tidak ada halaman, sehingga /admin menghasilkan 404. e2e membuktikan 404 pada /admin. `proxy.ts` ditambahkan bersama modul auth.

## Alternatif

Halaman admin dengan penjaga sementara (ditolak: kode pengganti yang bisa terlupa).

## Konsekuensi

Tidak ada permukaan admin yang dapat diserang sampai auth selesai.

## Tingkat keyakinan

tinggi
