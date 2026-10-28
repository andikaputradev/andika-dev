# ADR-009: Testimoni berbasis persetujuan dan penolakan data dummy

- Status: diterima
- Tanggal: 2026-10-27
- Sumber: registry npm (https://registry.npmjs.org, diakses 2026-10-27); keluaran perintah pada verification-log.md
- Alat: npm view, pnpm 12.15.0, Node 24.22.1

## Konteks

Pemilik meminta testimoni dummy untuk diganti nanti. Brief Fase 0 melarang testimoni fiktif dan brief Fase 1 melarang seed yang memuat testimoni fiktif.

## Keputusan

Permintaan data dummy tidak dijalankan. Skema membuat penerbitan testimoni mustahil tanpa persetujuan tercatat, bukti arsip, dan tanggal terbit; pencabutan persetujuan memaksa testimoni ditarik dari terbit (constraint basis data, diuji). Seed tidak memuat testimoni. Data sintetis berlabel "bukan testimoni nyata" hanya ada di berkas tes. Testimoni nyata yang pemilik miliki dimasukkan lewat admin atau seed berizin saat tersedia.

## Alternatif

Dummy berlabel pada seed pengembangan (ditolak: dapat terbawa ke produksi).

## Konsekuensi

Tampilan testimoni baru dapat dirancang dengan data nyata.

## Tingkat keyakinan

tinggi
