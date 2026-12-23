# ADR-017: Autentikasi pemilik tunggal dengan TOTP wajib

- Status: diterima
- Tanggal: 2026-12-22
- Sumber: kode pada cabang kerja Fase 3; verification-log.md Fase 3
- Alat: tinjauan kode, uji otomatis lokal

## Konteks

Seluruh mutasi Fase 3 bergantung pada `requireOwner()`, yang belum ada saat Fase 1 berhenti di M4. Pemilik memerintahkan sisa Fase 1 disusun pada 2026-12-22. Situs hanya punya satu pengelola.

## Keputusan

Better Auth 1.7.30 dengan adaptor Drizzle, dipanggil dari Server Action milik aplikasi.

- Pendaftaran dan rute HTTP bawaan Better Auth tidak dibuka. Akun dibuat lewat `pnpm auth:create-owner` di terminal interaktif, dan indeks unik basis data membatasi satu akun.
- TOTP wajib sebelum halaman admin mana pun terbuka. Sepuluh kode pemulihan disimpan terenkripsi.
- Sesi 12 jam tanpa perpanjangan, disimpan di basis data, cookie HttpOnly dan SameSite=Lax.
- Kunci langkah kedua setelah lima kode salah selama 900 detik, ditambah batas laju per alamat di basis data.
- Sesi dibaca dari `cookies()`, bukan `headers()`, supaya cookie yang baru dirotasi pada permintaan yang sama langsung dikenali.

## Alternatif

- Auth.js: tidak menyediakan TOTP dan kode pemulihan bawaan.
- Penyedia terkelola (Clerk, Auth0): menambah vendor dan pemrosesan data pemilik di luar untuk satu pengguna.
- Passkey: lebih tahan phishing, tetapi pemulihan saat perangkat hilang lebih rumit bagi satu pemilik. Layak ditambahkan kemudian.

## Konsekuensi

- Tidak ada pemulihan lewat email. Kehilangan ponsel sekaligus kode pemulihan memerlukan akses basis data (runbook 07).
- Rotasi `BETTER_AUTH_SECRET` mematikan TOTP yang tersimpan.
- Satu akun berarti tidak ada pemisahan tugas; menambah pengguna memerlukan peran dan ADR baru.

## Tingkat keyakinan

tinggi untuk logika (teruji integrasi dan e2e), sedang untuk operasi di Vercel
