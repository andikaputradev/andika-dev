# Menyiapkan Preview untuk Ditelusuri di Ponsel

- Status: menunggu keputusan paket Vercel dan tindakan pemilik
- Tanggal: 2026-12-25
- Sumber: gladi build preview pada verification-log.md bagian 8; dokumentasi Vercel dan Neon (daftar di bagian 6)
- Alat: Vercel API (hanya baca), pencarian web

**Rahasia tidak dikirim lewat percakapan, berkas, atau tangkapan layar.** Masukkan langsung ke Vercel dan tandai Sensitive.

Situs lama di andikadev.com memakai proyek `andikadev` dan repositori lain. Langkah di bawah tidak menyentuhnya.

## 1. Pilih paket Vercel

Tim Anda memakai paket Hobby. [Terverifikasi: Vercel API, 2026-12-25]

| Pilihan               | Biaya                                                        | Akibat                                                                                                                                                            |
| --------------------- | ------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Pro** (rekomendasi) | 20 dolar AS per bulan, termasuk kredit pemakaian 20 dolar AS | sesuai rencana Fase 1; jadwal cron tidak berubah; berlaku untuk seluruh tim, termasuk situs lama. Pasang batas belanja, karena kelebihan ditagih otomatis         |
| Tetap Hobby           | gratis                                                       | dua cron (antrean email dan IndexNow) harus diturunkan menjadi harian, karena Hobby menolak deploy dengan jadwal lebih sering. Syaratnya hanya untuk nonkomersial |

Ketentuan Layanan Vercel membatasi Hobby untuk pemakaian pribadi atau nonkomersial. Situs jasa berbayar kemungkinan besar termasuk komersial. [Inferensi, bukan nasihat hukum]

Cron hanya berjalan pada deployment produksi, jadi pilihan ini tidak mengubah apa yang terlihat di preview.

## 2. Pembagian kerja

| Urutan | Pelaksana | Tindakan                                                                                                                                                    |
| ------ | --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1      | Pemilik   | Naikkan tim ke Pro dan pasang batas belanja, bila Pro dipilih                                                                                               |
| 2      | Agen      | Buat proyek `andika-dev` terhubung ke repositori ini, tanpa deployment dan tanpa domain, dengan Vercel Authentication aktif dan bilah alat Vercel dimatikan |
| 3      | Agen      | Isi tiga variabel yang bukan rahasia (bagian 3, baris "Agen")                                                                                               |
| 4      | Pemilik   | Pasang Neon dan isi tujuh variabel (bagian 3 dan 4)                                                                                                         |
| 5      | Agen      | Jalankan deployment preview, periksa hasilnya, lalu kirim alamatnya                                                                                         |
| 6      | Pemilik   | Telusuri di ponsel (bagian 5)                                                                                                                               |

Proyek sebaiknya tidak dibuat lewat tombol Import di dasbor. Tombol itu langsung men-deploy cabang `main` sebagai produksi, padahal `main` masih berisi Fase 2. [Inferensi]

## 3. Variabel untuk lingkungan Preview

Centang **Preview** saja. Jangan mencentang Production atau Development.

| Variabel                                                     | Pengisi | Isi                                                  |
| ------------------------------------------------------------ | ------- | ---------------------------------------------------- |
| `SITE_STAGE`                                                 | Agen    | `preview`                                            |
| `SITE_URL`, `BETTER_AUTH_URL`                                | Agen    | alamat cabang, dipastikan setelah deployment pertama |
| `DATABASE_URL`, `DATABASE_URL_UNPOOLED`                      | Neon    | terisi sendiri saat Neon dihubungkan                 |
| `CLOUDINARY_CLOUD_NAME`, `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | Pemilik | cloud name, nilainya sama                            |
| `CLOUDINARY_API_KEY`                                         | Pemilik | kunci khusus staging                                 |
| `CLOUDINARY_API_SECRET`                                      | Pemilik | rahasia kunci staging, Sensitive                     |
| `BETTER_AUTH_SECRET`, `CRON_SECRET`, `PREVIEW_TOKEN_SECRET`  | Pemilik | tiga nilai acak yang berbeda, Sensitive              |

`SITE_INDEXING` tidak perlu diisi; bawaannya `disabled`. Daftar ini cukup untuk build dan menjalankan situs. [Terverifikasi: gladi dengan lingkungan bersih]

Buat nilai acak satu per satu dengan perintah berikut:

```bash
openssl rand -base64 48
```

Pembangkit sandi di pengelola kata sandi juga boleh, asal minimal 48 karakter acak. Simpan `BETTER_AUTH_SECRET` di pengelola kata sandi: nilai Sensitive tidak dapat dibaca kembali dari Vercel, dan Anda membutuhkannya untuk membuat akun admin.

## 4. Memasang Neon

1. Buka proyek `andika-dev` di Vercel, tab **Storage**, lalu buat basis data **Neon**.
2. Pilih region **Singapura** (`aws-ap-southeast-1`) dan paket Free.
3. Saat menghubungkan ke proyek, centang **Preview** saja.
4. Jangan aktifkan pembuatan cabang basis data per deployment (ADR-007).
5. Kosongkan awalan nama variabel.

Nama tombol dapat sedikit berbeda karena dasbornya tidak dapat dibuka dari lingkungan agen. [Belum diketahui]

Migrasi berjalan saat build. Bila basis data masih kosong, naskah Fase 0 ikut diisikan, jadi `pnpm db:seed` tidak perlu dijalankan dari komputer Anda (D4-53).

## 5. Penelusuran di ponsel

Preview meminta login Vercel. Masuk dengan akun Anda di peramban ponsel.

### Tahap 1: langsung setelah deployment

Tampil: beranda, halaman layanan, harga, tanya jawab, dan kontak. Formulir masih tertutup dan pengunjung diarahkan ke WhatsApp atau email.

- [ ] Menu, tema gelap, dan tombol WhatsApp di setiap halaman.
- [ ] Teks terbaca tanpa memperbesar, dan tidak ada bagian yang bergeser ke samping.
- [ ] Ulangi satu halaman dengan huruf sistem diperbesar.

### Tahap 2: setelah akun admin dibuat

Portofolio, blog, testimoni, Tentang, dan kebijakan memberi 404 sampai isinya terbit. Agen tidak boleh mengisinya dengan contoh karangan.

1. Buat akun pemilik mengikuti `docs/runbooks/07-akun-pemilik.md`. Perintahnya dijalankan di komputer Anda karena kata sandinya tidak boleh melewati agen.
2. Tinjau lalu terbitkan empat halaman yang masih draf: Tentang, Kebijakan Privasi, Syarat Layanan, dan Pernyataan Aksesibilitas.
3. Lengkapi dan terbitkan tiga proyek yang sudah ada sebagai draf. Halaman portofolio muncul pada proyek ketiga.
4. Tulis satu artikel nyata bersampul. LCP artikel dan portofolio diukur ulang di sini.
5. Formulir kontak dapat dicoba setelah kebijakan privasi terbit dan OA4-05 sampai OA4-07 selesai.

Testimoni baru tampil setelah lima testimoni berizin. Tanpa itu, halamannya hanya dapat ditinjau lewat tangkapan layar pada `tinjauan-c2/README.md`.

## 6. Sumber

Isi halaman berikut dibaca lewat kutipan mesin pencari pada 2026-12-25, tidak dibuka langsung. Periksa kembali sebelum membayar. [Terverifikasi sebagian]

| Klaim                                                                                       | Sumber                                                                 |
| ------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| Hobby hanya menerima cron harian; jadwal lebih sering menggagalkan deploy                   | https://vercel.com/docs/cron-jobs/usage-and-pricing                    |
| Hobby untuk pemakaian pribadi atau nonkomersial                                             | https://vercel.com/legal/terms                                         |
| Harga Pro dan kreditnya                                                                     | https://vercel.com/docs/plans/pro-plan                                 |
| Proyek baru terlindungi Vercel Authentication, tersedia di semua paket                      | https://vercel.com/docs/deployment-protection                          |
| Bilah alat aktif di preview dan memerlukan pelonggaran CSP; dapat dimatikan                 | https://vercel.com/docs/vercel-toolbar/managing-toolbar                |
| Neon mengisi kedua variabel basis data untuk lingkungan yang dipilih                        | https://neon.com/docs/guides/vercel-managed-integration                |
| Neon tersedia di Singapura                                                                  | https://neon.com/docs/introduction/regions                             |
| Repositori privat: Vercel memeriksa penulis commit. Berlaku bila repositori ini diprivatkan | https://vercel.com/docs/deployments/troubleshoot-project-collaboration |
