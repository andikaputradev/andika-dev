# ADR-023: Teks kaya sebagai JSON tervalidasi, bukan HTML atau MDX

- Status: diterima
- Tanggal: 2026-12-22
- Sumber: kode pada cabang kerja Fase 3; verification-log.md Fase 3
- Alat: tinjauan kode, uji otomatis lokal

## Konteks

ADR-013 membiarkan pilihan MDX atau basis data terbuka. Pemilik menulis dari panel, jadi isi harus berada di basis data. HTML mentah dilarang brief.

## Keputusan

- Dokumen Tiptap 3.32.0 disimpan sebagai JSON. Skema zod di server memvalidasi ulang setiap simpul, tanda, dan atribut; yang tidak dikenal ditolak, bukan dibuang diam-diam.
- Batas: kedalaman 12, 5.000 simpul, 200.000 karakter.
- Dua profil: `full` untuk artikel, `limited` untuk FAQ, layanan, dan produk.
- Heading H2 sampai H4. H1 selalu judul halaman.
- Jumlah kata dan waktu baca artikel dihitung server saat menyimpan. Teks polos dan daftar isi diturunkan dari dokumen lewat `deriveContent` saat diperlukan, sehingga tidak pernah berbeda dari isinya.
- Satu renderer React tanpa `dangerouslySetInnerHTML`, dipakai pratinjau dan nanti halaman publik.
- Gambar merujuk `mediaId`, bukan URL.

ADR ini menutup pilihan terbuka ADR-013. `body_markdown` dibiarkan tanpa isi baru dan dihapus pada migrasi contract berikutnya.

## Alternatif

- MDX di repositori: setiap artikel memerlukan deploy dan mengeksekusi kode.
- HTML dengan sanitasi: satu kesalahan konfigurasi langsung menjadi XSS.

## Konsekuensi

- Menambah jenis simpul berarti mengubah skema, editor, dan renderer sekaligus; tes properti menjaga ketiganya selaras.
- Ekstensi gambar dan penghitung karakter Tiptap tidak dipakai; keduanya digantikan simpul dan penghitung sendiri.

## Tingkat keyakinan

tinggi
