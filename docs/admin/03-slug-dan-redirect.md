# Mengubah Alamat Halaman (Slug)

Slug adalah bagian akhir alamat, misalnya `cara-memilih-domain` pada `/blog/cara-memilih-domain`.

## Langkah

1. Buka konten yang akan diubah.
2. Ganti isi **Slug**. Pakai huruf kecil, angka, dan tanda hubung.
3. Bila halaman sudah pernah terbit, panel memberi tahu bahwa alamat lama akan dialihkan.
4. Tekan **Simpan perubahan**.

Yang terjadi otomatis, dalam satu proses:

- alamat lama dialihkan permanen (301) ke alamat baru;
- tautan internal pada artikel lain ikut diperbarui;
- pengalihan lama yang menuju alamat itu diarahkan langsung ke alamat baru, supaya tidak berantai.

Ganti slug hanya bila perlu. Mesin pencari memerlukan waktu untuk mengenali alamat baru.

## Pengalihan manual

Buka **Redirect** untuk alamat yang bukan dari konten, misalnya halaman dari situs lama.

- Tujuan boleh berupa halaman di situs ini, atau alamat `https` pada wa.me, play.google.com, dan github.com. Situs lain ditolak.
- Kode 301 untuk pindah permanen, 302 untuk sementara, 410 untuk halaman yang memang dihapus.
- Panel menolak pengalihan yang berputar dan alamat yang masih dipakai halaman hidup.\n- Bila pengalihan baru akan membentuk rantai, panel meminta Anda mencentang **Ratakan rantai ke tujuan akhir**. Pengalihan lama ikut diarahkan ke tujuan akhir.

## Mengimpor banyak pengalihan

Siapkan berkas CSV dengan kolom `dari,ke,kode`, maksimal 500 baris. Panel menampilkan hasil pemeriksaan sebelum menyimpan; baris bermasalah dilewati dan disebutkan alasannya. Berkas untuk situs lama sudah tersedia pada `docs/phase3/redirect-situs-lama.csv`.
