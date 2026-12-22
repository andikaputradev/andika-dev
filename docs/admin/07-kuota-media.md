# Membaca Peringatan Kuota Media

Gambar disimpan di Cloudinary. Paket Free punya batas bulanan yang dihitung dalam kredit: penyimpanan, pengiriman ke pengunjung, dan pengolahan ukuran gambar memakai jatah yang sama.

## Tempat melihat

Dasbor menampilkan persentase pemakaian. Rinciannya ada pada **Media**, lalu **Kesehatan media**.

| Tanda               | Arti                         | Yang dilakukan                                                                     |
| ------------------- | ---------------------------- | ---------------------------------------------------------------------------------- |
| **Aman**            | di bawah 70 persen           | tidak ada                                                                          |
| **Waspada**         | 70 sampai di bawah 90 persen | hapus gambar yang **Tidak terpakai**; kecilkan berkas sebelum mengunggah           |
| **Kritis**          | 90 persen atau lebih         | hentikan unggahan baru; pertimbangkan naik paket; ikuti runbook lonjakan pemakaian |
| **Tidak diketahui** | angka tidak dapat dibaca     | tunggu satu jam; bila tetap, ikuti runbook gangguan Cloudinary                     |

Angka disimpan satu jam, jadi perubahan tidak langsung terlihat.

## Kesehatan media

Setiap minggu sistem membandingkan isi Cloudinary dengan pustaka.

- **Aset tanpa catatan di pustaka**: berkas ada di Cloudinary tetapi tidak dikenal panel. Tidak dihapus otomatis.
- **Media terdaftar tanpa aset**: panel mengenalnya, tetapi berkasnya hilang. Gambar ini tidak tampil di situs; unggah ulang.

Laporan ini tidak menghapus apa pun. Langkah pembersihan ada pada `docs/runbooks/05-aset-yatim.md`.
