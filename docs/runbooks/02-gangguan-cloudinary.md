# Gangguan Cloudinary

## Gejala dan artinya

| Gejala                                            | Kemungkinan                                                     |
| ------------------------------------------------- | --------------------------------------------------------------- |
| Semua gambar gagal tampil, teks tetap terbaca     | Cloudinary terganggu, akun dinonaktifkan, atau cloud name salah |
| Gambar gagal hanya pada ukuran tertentu, kode 401 | transformasi belum diizinkan untuk Strict Transformations       |
| Unggahan gagal, gambar lama tampil                | kunci API salah atau dicabut, atau kuota habis                  |
| Dasbor menulis pemakaian **Tidak diketahui**      | Admin API tidak terjangkau atau kuncinya salah                  |

## Dampak yang sudah dibatasi

Situs tetap terbaca: lebar, tinggi, teks alternatif, dan gambar buram kecil disimpan di basis data, jadi tata letak tidak bergeser dan isi tetap bermakna. Panel tetap dapat menyunting dan menerbitkan konten yang tidak memerlukan unggahan baru.

## Langkah

1. Periksa halaman status Cloudinary dan email dari Cloudinary (peringatan kuota atau penonaktifan).
2. Buka satu alamat gambar dari situs di tab baru. Baca kode status dan header `x-cld-error` pada alat pengembang peramban.
3. Kode 401 pada transformasi: jalankan sinkronisasi (langkah di bawah), lalu coba lagi.
4. Unggahan gagal: cocokkan nama kunci aktif di konsol dengan yang dipasang di Vercel. Ikuti runbook 01 bila perlu.
5. Bila gangguan berlangsung lebih dari satu jam, tunda penerbitan yang memerlukan gambar baru.
6. Setelah pulih, buka **Media**, **Kesehatan media**, tekan **Cocokkan sekarang**, dan tangani temuan dengan runbook 05.

## Sinkronisasi transformasi

Dijalankan pemilik dari komputernya, dengan kunci pada berkas `.env` lokal. Perintah pertama hanya mencetak rencana.

```bash
pnpm media:sync
```

```bash
pnpm media:sync --terapkan
```

Kode keluar 0 berarti seluruh 32 transformasi siap. Kode keluar 2 berarti ada yang tertunda; ikuti petunjuk pada keluarannya. **Jangan aktifkan Strict Transformations selama masih ada yang tertunda.**
