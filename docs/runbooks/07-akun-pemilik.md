# Akun Pemilik

Situs hanya mengizinkan satu akun. Pendaftaran publik dan setel ulang lewat email tidak ada, jadi pemulihan dilakukan dari komputer yang memegang akses basis data.

## Membuat akun pertama

1. Siapkan `.env` lokal dengan `DATABASE_URL_UNPOOLED`, `BETTER_AUTH_SECRET`, dan `BETTER_AUTH_URL` milik lingkungan tujuan. Nilainya disalin dari Vercel oleh pemilik sendiri.
2. Jalankan perintah berikut di terminal. Kata sandi diketik langsung dan tidak tampil; perintah menolak masukan dari pipa supaya tidak tercatat di riwayat.

```bash
pnpm auth:create-owner
```

3. Hapus nilai produksi dari `.env` lokal.
4. Buka `/admin/masuk`, masuk, pindai kode QR, dan simpan sepuluh kode pemulihan di pengelola kata sandi.

## Ponsel hilang, kode pemulihan masih ada

Masuk dengan kata sandi, tekan **Pakai kode pemulihan**. Setelah masuk, buka **Keamanan akun** dan buat kode pemulihan baru.

## Ponsel dan kode pemulihan hilang, atau kata sandi lupa

```bash
pnpm auth:create-owner --reset
```

Perintah ini mengganti kata sandi, menonaktifkan TOTP, dan mengakhiri semua sesi. Pendaftaran TOTP diminta lagi saat masuk berikutnya. Tindakan ini tercatat di log audit.

## Akun terkunci

Lima kode autentikator salah mengunci langkah kedua selama 15 menit. Percobaan masuk dibatasi 10 kali per 15 menit per alamat jaringan. Tunggu; tidak perlu setel ulang. Bila bukan Anda yang mencoba, ganti kata sandi dan periksa **Log audit**.
