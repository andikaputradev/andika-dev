# ADR-027: Satu jalur mutasi: defineAction, layanan, uow.mutate, dan tag cache

- Status: diterima
- Tanggal: 2026-12-22
- Sumber: kode pada cabang kerja Fase 3; verification-log.md Fase 3
- Alat: tinjauan kode, uji otomatis lokal

## Konteks

Ukuran keberhasilan Fase 3 menuntut setiap mutasi melewati satu jalur yang memeriksa sesi, batas laju, masukan, audit, dan cache.

## Keputusan

- `defineAction` menjalankan `requireOwner`, batas laju, zod, lalu handler. Mutasi tanpa entri audit ditolak.
- `defineAuthAction` khusus untuk masuk dan pendaftaran TOTP, sebelum sesi penuh ada.
- Hanya `uow.mutate` yang memberi tipe `WriteTx`. Repository yang menulis menuntut tipe itu, sehingga penulisan di luar transaksi gagal saat kompilasi.
- Audit ditulis dalam transaksi yang sama. Invalidasi tag dijalankan setelah commit dengan `revalidateTag(tag, { expire: 0 })`.
- Halaman server admin berada di `_pages`; `_ui` dilarang mengimpor kode server lewat `dependency-cruiser`.
- Galat yang tidak dikenal menghasilkan kode rujukan tanpa rincian teknis.

## Alternatif

- Route handler REST: menduplikasi pemeriksaan sesi dan tipe.
- tRPC: lapisan tambahan tanpa konsumen lain.

## Konsekuensi

- Semua mutasi baru wajib lewat jalur ini; pengecualian memerlukan ADR.
- Bila proses mati di antara commit dan invalidasi, cache dapat usang sampai mutasi berikutnya. Fase 4 perlu memberi umur maksimum pada cache.

## Tingkat keyakinan

tinggi
