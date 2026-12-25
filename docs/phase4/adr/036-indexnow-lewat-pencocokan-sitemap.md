# ADR-036: IndexNow dikirim dengan mencocokkan sitemap tiap 15 menit

- Status: diterima untuk C2, menunggu tinjauan pemilik
- Tanggal: 2026-12-23
- Sumber: https://www.indexnow.org/documentation, https://www.indexnow.org/faq, https://yandex.com/support/webmaster/en/indexnow/reference (diakses 2026-12-23)
- Alat: msw 3.0.3 untuk endpoint tiruan, PostgreSQL 16.16

## Konteks

Brief meminta pemberitahuan saat konten terbit, berubah, atau dicabut. Satu perubahan di panel dapat memengaruhi beberapa halaman: hub, kategori, dan ambang portofolio. Draf dan halaman `noindex` tidak boleh terkirim.

## Keputusan

1. Job `search-notify` tiap 15 menit membandingkan sitemap dengan tabel `search_submissions`, lalu mengirim alamat yang baru, berubah, atau hilang.
2. Sumbernya hanya sitemap, sehingga draf dan halaman `noindex` tidak mungkin terkirim. Alamat lama dan alamat yang dicabut ikut dikirim sekali.
3. Paling banyak 10.000 alamat per kiriman. Kegagalan membuat job tercatat gagal, dan semua alamat dicoba lagi pada putaran berikutnya.
4. Hanya aktif pada produksi, saat pengindeksan dibuka, dan bila `INDEXNOW_KEY` diisi. Berkas kunci dilayani pada `/<kunci>.txt` tanpa pengalihan.

## Alternatif

| Alternatif                                 | Alasan ditolak                                                                                   |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------ |
| Mengirim langsung di setiap mutasi (brief) | satu suntingan beruntun mengirim alamat yang sama berkali-kali; Yandex menyarankan jeda 10 menit |
| Mengirim seluruh sitemap tiap hari         | mengirim alamat yang tidak berubah                                                               |

## Konsekuensi

- Pemberitahuan terlambat paling lama sekitar 15 menit. Ini penyimpangan dari "saat terbit" pada brief.
- **Google tidak memakai IndexNow.** Google tetap mengandalkan sitemap dan perayapan biasa.
- Kode 200 atau 202 berarti kiriman diterima, bukan jaminan diindeks.
- Halaman yang diubah menjadi `noindex` tidak diberitahukan; mesin pencari mengetahuinya saat merayap ulang.

## Tingkat keyakinan

tinggi untuk pemilihan alamat; [Belum diketahui] untuk layanan nyata, karena belum pernah dipanggil
