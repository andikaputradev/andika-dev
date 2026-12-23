# ADR-028: Keamanan Siber dan Web3 dipertahankan sebagai jenis layanan

- Status: diterima, diputuskan pemilik
- Tanggal: 2026-12-22
- Sumber: jawaban pemilik "Pertahankan keduanya"; halaman `/layanan/keamanan-siber` dan `/layanan/web3-blockchain` serta `docs/data-gap.md` pada repositori `andikaputradev/andikadev` SHA 1618ca1
- Alat: tinjauan kode, uji otomatis lokal

## Konteks

Situs lama menawarkan lima layanan, dua di antaranya tidak ada pada rencana Fase 0 yang menetapkan empat layanan. Jenis layanan adalah enum basis data yang dipakai layanan, portofolio, artikel, leads, dan templat WhatsApp, sehingga menambah layanan baru tanpa mengubah enum akan salah menggolongkan data.

## Keputusan

- Enum `service_category` ditambah `keamanan_siber` dan `web3_blockchain` lewat migrasi `0004_service_categories`. Nilai lama tidak berubah.
- Alamat baru: `/jasa/keamanan-siber` dan `/jasa/web3-blockchain`. Slug dipertahankan supaya alamat lama mudah dipetakan; kedua redirect ada pada `docs/phase3/redirect-situs-lama.csv`.
- Kedua layanan masuk data awal sebagai **draf tanpa paket dan tanpa harga**. Situs lama sengaja tidak mencantumkan harga, dan persetujuan harga Fase 0 hanya mencakup empat layanan lain.
- Batasan dari situs lama tetap berlaku dan tercermin pada ringkasan layanan: pengujian keamanan hanya untuk sistem milik klien atau yang berizin tertulis; tinjauan smart contract tidak menggantikan audit independen; tidak ada nasihat investasi dan tidak ada janji bebas celah.

Keputusan ini mengubah peta URL Fase 0 dari empat menjadi enam halaman layanan.

## Alternatif

- Memakai jenis `joki_koding` atau `website` untuk keduanya: tanpa migrasi, tetapi penyaringan leads dan pengelompokan artikel menjadi salah.
- Mengganti enum dengan tabel jenis layanan: lebih luwes, tetapi mengubah lima tabel dan belum diperlukan untuk enam nilai.
- Menerbitkan langsung dengan "harga menyesuaikan": gerbang terbit tetap menuntut paket, dan isinya akan menjadi karangan agen.

## Konsekuensi

- Nilai enum PostgreSQL tidak dapat dihapus dengan mudah. Bila layanan dihentikan, arsipkan layanannya dan biarkan nilainya.
- Redirect ke layanan yang masih draf berakhir pada 404. Kedua layanan harus terbit sebelum domain dialihkan (runbook 08).
- Formulir leads Fase 4 perlu menanyakan kepemilikan atau izin tertulis atas sistem bila calon klien memilih Keamanan Siber.

## Tingkat keyakinan

tinggi untuk skema; kesiapan operasional kedua layanan [Belum diketahui] sampai pemilik mengisi paketnya
