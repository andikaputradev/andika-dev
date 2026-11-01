# Log Keputusan Fase 2

- Status: berjalan (diperbarui tiap modul)
- Tanggal: 2026-10-30
- Sumber: brief Fase 2; docs/phase2/plan.md; keluaran perintah pada verification-log.md; registry npm (https://registry.npmjs.org, diakses 2026-10-30)
- Alat: tinjauan meja

Label keyakinan: tinggi, sedang, rendah. Keputusan bertanda "menunggu C1" tidak berlaku sebagai final sebelum pemilik menyetujui.

## 1. Keputusan

| ID    | Keputusan                                                                                                                                                                                                   | Alasan                                                                                                                                | Alternatif yang ditimbang                                                                 | Keyakinan | Status                                      |
| ----- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- | --------- | ------------------------------------------- |
| D2-01 | Mengerjakan N1 sampai C1 walau gerbang masuk Fase 2 (Fase 1 lulus dan CI hijau) belum terpenuhi                                                                                                             | pemilik memerintahkan lanjut; N1 sampai N4 tidak bergantung pada auth, admin, Sentry, CSP, atau CI GitHub                             | berhenti dan menunggu sisa brief Fase 1 (menunda semua kemajuan desain)                   | sedang    | berlaku                                     |
| D2-02 | Pemilihan beranda berdasarkan SITE_STAGE ditunda ke C2, saat hero ada                                                                                                                                       | beranda baru belum ada, komponen dilarang sebelum C1, placeholder dilarang                                                            | membuat beranda sementara berisi naskah (melanggar larangan komponen sebelum C1)          | tinggi    | berlaku                                     |
| D2-03 | Mempertahankan konsep Rakit dengan sudut tanda tangan logo (57 derajat), garis dimensi untuk harga, tema gelap sebagai cetak biru, dan peran kuning dibatasi (docs/design/00-identitas.md)                  | skor Fase 0 tertinggi; sudut logo mengikat bentuk ke merek; tinjauan terhadap daftar ciri generator menghasilkan sepuluh lebih revisi | Jalur Rilis dan Tinjau (Fase 0); chamfer 45 derajat; generator ui-ux-pro-max (Bento Grid) | sedang    | menunggu C1                                 |
| D2-04 | Cabang per modul dari `phase2/c1`, digabung `--no-ff`; `main` tidak diubah                                                                                                                                  | tanpa remote GitHub, PR tidak ada; riwayat per modul tetap terlihat dan dapat ditinjau                                                | satu cabang tunggal (riwayat kurang terpilah)                                             | tinggi    | berlaku                                     |
| D2-05 | culori 4.0.2 sebagai dependensi produksi (bukan dev)                                                                                                                                                        | dipakai oleh rute /design dan modul src/lib/design, bukan hanya tes; lisensi MIT; umur 490 hari                                       | devDependency (SBOM produksi lebih ramping, tetapi salah mewakili pemakaian)              | tinggi    | berlaku                                     |
| D2-07 | Rute /design digerbang gagal-tertutup lewat SITE_STAGE dan dirender dinamis (ADR-015)                                                                                                                       | artefak build dipakai ulang lintas lingkungan; nilai salah harus menutup, bukan membuka                                               | gerbang statis saat build; bendera fitur eksternal; hanya VERCEL_ENV                      | tinggi    | berlaku                                     |
| D2-08 | Menaikkan lucide-react 1.59.0 ke 1.61.0                                                                                                                                                                     | minimum brief; kini berumur 9,2 hari sehingga memenuhi ADR-001                                                                        | tetap 1.59.0 (menyimpang dari minimum brief)                                              | tinggi    | berlaku                                     |
| D2-09 | Cincin fokus dua lapis berurutan dari komponen ke luar: kuning 2 px lalu lapisan kontras tinggi 3 px, kebalikan Fase 0                                                                                      | lapisan terluar bersentuhan dengan latar dan harus 3:1 (WCAG 1.4.11); kuning pada terang hanya 1,28                                   | kuning di luar dan tinta di dalam (Fase 0)                                                | tinggi    | berlaku                                     |
| D2-10 | Token: primitif bernama merek, semantik bernama peran (bahasa Inggris), komponen berawalan c-; palet bawaan Tailwind dan breakpoint sm dinonaktifkan; jembatan shadcn sementara sampai N5                   | utilitas tanpa nilai mentah dapat ditegakkan oleh tes; komponen lama tetap berjalan                                                   | mempertahankan palet bawaan (nilai mentah lolos)                                          | tinggi    | berlaku                                     |
| D2-11 | Bentuk dibuat pada pseudo-elemen dengan clip-path; outline dan cincin fokus tetap pada elemen sehingga tidak terpotong; bayangan tinta lewat drop-shadow pada elemen                                        | clip-path memotong outline dan box-shadow elemen yang sama                                                                            | clip-path pada elemen (cincin fokus hilang di sudut)                                      | sedang    | berlaku (diuji visual pada papan identitas) |
| D2-12 | Primitif diturunkan oleh modul dan skrip, dipastikan dalam gamut sRGB setelah pembulatan, dan dicek tes anti-drift terhadap tokens.css; docs/design/01-token.md dibangkitkan dari CSS dengan tes anti-drift | dokumen dan kode tidak boleh menyimpang; tiga primitif sempat keluar gamut 0,00005 akibat pembulatan                                  | menyunting nilai manual                                                                   | tinggi    | berlaku                                     |

Keputusan desain (D2-03 arah visual, D2-05 sampai D2-07, D2-09 dan seterusnya) ditambahkan pada modul yang menghasilkannya, dengan alasan, alternatif, dan tingkat keyakinan.

## 2. Persetujuan checkpoint

| Checkpoint | Isi                                            | Status           | Tanggal | Catatan |
| ---------- | ---------------------------------------------- | ---------------- | ------- | ------- |
| C1         | identitas: konsep, bentuk, palet, tipografi    | menunggu pemilik | belum   | belum   |
| C2         | irisan vertikal: token, hero, satu momen gulir | belum dimulai    | belum   | belum   |
| C3         | komposisi penuh dan semua gerbang              | belum dimulai    | belum   | belum   |

## 3. Hasil uji pemahaman (lima responden)

| Uji            | Hasil             | Tanggal | Catatan                                     |
| -------------- | ----------------- | ------- | ------------------------------------------- |
| uji lima detik | [Belum diketahui] | belum   | butuh 5 responden manusia (owner-actions 6) |
| uji tanpa logo | [Belum diketahui] | belum   | butuh peninjau manusia                      |
| uji tukar nama | [Belum diketahui] | belum   | butuh peninjau manusia                      |
