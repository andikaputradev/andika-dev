# Rotasi Kunci API Cloudinary dan Rahasia Aplikasi

Pakai saat kunci dicurigai bocor, seseorang yang punya akses berhenti, atau secara berkala.

## Kunci API Cloudinary (tanpa henti layanan)

1. Konsol Cloudinary, Settings, API Keys: buat kunci baru dengan nama yang memuat lingkungan dan tanggal. **Jangan** hapus yang lama dulu.
2. Vercel, Settings, Environment Variables: ganti `CLOUDINARY_API_KEY` dan `CLOUDINARY_API_SECRET` pada satu lingkungan saja. Tandai rahasia sebagai Sensitive.
3. Deploy ulang lingkungan itu.
4. Verifikasi: unggah satu gambar uji di panel, buka **Media**, **Kesehatan media**, dan pastikan pemakaian terbaca. Pindahkan gambar uji ke Sampah.
5. Nonaktifkan kunci lama di konsol. Tunggu satu jam, ulangi langkah 4, lalu hapus kunci lama.
6. Ulangi untuk lingkungan lain.

Bila kunci **sudah pasti** bocor, balik urutannya: nonaktifkan kunci lama lebih dulu. Unggahan berhenti sampai deploy ulang selesai, tetapi gambar yang sudah ada tetap tampil karena pengiriman publik tidak memakai kunci.

Batasan: pada paket Free, setiap kunci menjangkau seluruh aset akun, termasuk produksi. Pemisahan per lingkungan dijaga kode lewat awalan `public_id`, bukan oleh Cloudinary.

## Rahasia aplikasi

Bangkitkan nilai baru dengan perintah berikut, satu kali untuk tiap rahasia.

```bash
openssl rand -base64 48
```

| Variabel               | Akibat rotasi                                                                                                                                  |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `BETTER_AUTH_SECRET`   | semua sesi berakhir; **rahasia TOTP dan kode pemulihan tersimpan terenkripsi dengan kunci ini**, jadi 2FA harus didaftarkan ulang (runbook 07) |
| `CRON_SECRET`          | tidak terasa; Vercel mengirim nilai baru setelah deploy ulang                                                                                  |
| `PREVIEW_TOKEN_SECRET` | tautan pratinjau dan tautan ekspor yang belum dipakai menjadi tidak sah                                                                        |

Ketiga nilai harus berbeda. Build gagal bila ada yang sama.

Setelah rotasi, catat tanggal dan alasannya, tanpa nilainya.
