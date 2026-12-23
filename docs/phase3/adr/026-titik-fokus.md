# ADR-026: Titik fokus otomatis, bukan manual

- Status: diterima, ditinjau ulang pada C1
- Tanggal: 2026-12-22
- Sumber: kode pada cabang kerja Fase 3; verification-log.md Fase 3
- Alat: tinjauan kode, uji otomatis lokal

## Konteks

Brief mewajibkan keputusan tentang titik fokus pada pemotongan gambar. Titik fokus manual menghasilkan koordinat berbeda untuk tiap gambar, yang berarti transformasi berbeda untuk tiap gambar.

## Keputusan

Pemotongan memakai `c_fill,g_auto` di dalam transformasi bernama. Titik fokus manual tidak dibangun. Gambar yang tidak boleh terpotong memakai bentuk `fit`.

## Alternatif

- Koordinat pada URL: ditolak Strict Transformations.
- `custom_coordinates` pada aset dengan `g_custom`: tetap kompatibel dengan transformasi bernama, dan menjadi jalur peningkatan bila hasil otomatis mengecewakan. [Belum diverifikasi pada akun nyata]

## Konsekuensi

Hasil potongan tidak dapat disetel pemilik. Bila pada C1 terlihat potongan yang buruk, opsi `g_custom` dibuka lewat ADR baru.

## Tingkat keyakinan

sedang
