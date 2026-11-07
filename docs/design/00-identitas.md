# 00 Identitas Visual: Rakit

- Status: draf untuk checkpoint C1 (menunggu persetujuan tertulis pemilik)
- Tanggal: 2026-10-30
- Sumber: brief Fase 2; docs/phase0 (08, 08b, 08c, 08d, 06, 05); logo pemilik (design/brand/source/ap-logo-original.jpg dan public/brand/logo-ap.svg); perhitungan kontras dengan culori 4.0.2 (2026-10-30); ukuran berkas huruf dari paket @fontsource-variable/archivo 5.3.0 (registry npm, diakses 2026-10-30); keluaran generator ui-ux-pro-max (bagian 9 dan docs/design/candidates-ui-ux-pro-max.md)
- Alat: skill frontend-design, skill ui-ux-pro-max, culori 4.0.2, Node 24.22.2

## 1. Ringkasan temuan

- **Konsep Rakit dipertahankan dari Fase 0 dan dipertajam.** Situs berperilaku seperti bengkel komponen: pengunjung memasang modul (profil usaha, katalog, admin, formulir, aplikasi) ke bingkai perangkat, lalu melihat kisaran biaya dan tombol WhatsApp pada layar yang sama. Kata "rakitan" sudah akrab bagi pembeli Indonesia lewat "komputer rakitan": barang dipilih per komponen sesuai kebutuhan dan anggaran. [Inferensi: kedekatan istilah ini belum diuji pada responden]
- **Elemen yang paling diingat: "klik".** Sebuah modul meluncur sepanjang kemiringan huruf A pada logo, mengunci ke slotnya dengan overshoot kecil, berubah kuning, dan garis dimensi harga ikut memanjang. Bagian lain situs tenang dan disiplin.
- **Bahasa bentuk memakai sudut tanda tangan logo.** Kaki kiri huruf A pada logo miring sekitar 57,4 derajat dan palang A sekitar 57,1 derajat dari horizontal (dihitung dari koordinat path public/brand/logo-ap.svg). [Terverifikasi: dihitung] Sudut ini menggantikan chamfer 45 derajat pada draf Fase 0 dan dipakai pada semua potongan sudut, sisi modul, dan takik. Palang A yang terpisah dari kaki-kakinya adalah "modul lepas" pertama di situs ini.
- **Temuan kontras baru:** Hijau Lulus #0B7A4F hanya 4,42 pada latar Semen (di bawah 4,5), sedangkan Fase 0 menghitungnya hanya pada Kertas Gambar. Diperbaiki menjadi #05734A (4,87 pada Semen, 5,61 pada Kertas Gambar).
- **Generator ui-ux-pro-max ditolak untuk keputusan akhir.** Keluarannya (Bento Grid, Poppins dan Open Sans, biru dongker dan emas, bayangan lembut seragam) tepat berada pada daftar ciri bawaan generator (bagian 9).
- **Belum terbukti:** uji lima detik, uji tanpa logo, dan uji tukar nama (butuh responden manusia); kelancaran gerak di Android kelas menengah; ukuran akhir berkas huruf (diukur pada N4).

## 2. Tahap 1: rencana ringkas (titik awal Fase 2)

Titik awal adalah konsep Rakit Fase 0 ditambah masukan skill. Draf ini sengaja ditulis sebelum ditinjau.

- **Palet terang (nama dan hex):** Tinta Biru #0D1B3E, Semen #E6EAE7, Kertas Gambar #F8F9F7, Kobalt #2447E8, Kuning Takik #FFC800, Hijau Lulus #0B7A4F. Status galat: Merah Galat #B3261E.
- **Palet gelap (draf):** Latar Gelap #0B1430, Permukaan Gelap #132046, Teks Gelap #EDF1FF, Kobalt Muda #8FA5FF.
- **Huruf:** satu keluarga variabel, Archivo (sumbu bobot dan lebar). Judul lebar mengembang, badan teks lebar normal, label lebar sempit.
- **Tata letak:** halaman disusun sebagai rangkaian modul yang saling mengunci; teks rata kiri di kolom kiri, bingkai perangkat di kanan pada layar lebar dan bertumpuk pada seluler.
- **Bentuk:** chamfer 45 derajat dan takik penyambung; tanpa radius seragam.
- **Prinsip:** (1) setiap blok punya takik yang cocok dengan blok berikutnya; (2) harga selalu terlihat; (3) satu momen gerak, sisanya diam; (4) semua gerak punya padanan statis.

## 3. Tahap 2: tinjauan terhadap brief dan daftar ciri bawaan generator

Pembanding: brief Fase 2 (unik, dipahami awam dalam hitungan detik, koreografi gerak, aksesibel, dua tema), daftar ciri generator dari skill frontend-design (kotak 1 sampai 5) dan tabel tinjauan Fase 0 (08-arah-desain.md bagian 3).

| Bagian rencana                          | Temuan                                                                                                                                                                        | Revisi dan alasan                                                                                                                                                                                                                                           |
| --------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Chamfer 45 derajat                      | Potongan 45 derajat adalah tampilan clip-path yang lazim untuk kesan teknologi dan tidak terkait dengan merek ini                                                             | Diganti sudut logo, sekitar 57 derajat dari horizontal (rasio run terhadap rise 0,65). Potongan hanya pada sudut kiri atas dan kanan bawah sehingga bidang terbaca sebagai jajaran genjang yang dipangkas, bukan kotak berpinggang sama                         |
| Tidak ada radius                        | Tanpa aturan kapan membulat, bentuk terasa tajam seragam                                                                                                                      | Bulat hanya pada ujung kanan Label AP (gelembung huruf P pada logo). Aturannya tertulis di bagian 4                                                                                                                                                          |
| Hijau Lulus #0B7A4F                     | Kontras 4,42 pada Semen, gagal AA untuk teks                                                                                                                                  | Digelapkan ke #05734A (OKLCH 0,49 0,11 159,6)                                                                                                                                                                                                                |
| Tema gelap sebagai pembalikan terang    | Brief meminta dua komposisi, bukan inversi                                                                                                                                    | Terang: gambar kerja di atas semen (bidang terisi kertas, garis tinta). Gelap: cetak biru (lembar biru, garis biru muda, permukaan berlapis tiga tingkat)                                                                                                    |
| Kuning Takik di banyak tempat           | Biru dan kuning mudah terbaca sebagai palet generik; kuning pada latar terang hanya 1,28 sehingga tidak layak untuk teks atau garis                                           | Peran kuning dibatasi pada tombol WhatsApp, keadaan "terpasang", dan cincin fokus luar. Tidak pernah dipakai sebagai teks atau garis tunggal                                                                                                                  |
| Harga ditulis sebagai teks biasa        | Cara paling umum, tidak khas                                                                                                                                                  | Kisaran harga digambar sebagai **garis dimensi** gambar teknik: dua penanda ujung, garis, dan teks "Rp 3.000.000 sampai Rp 8.000.000" di tengah. Garis memanjang saat modul dipasang                                                                         |
| Latar polos                             | Datar, tanpa tekstur yang terkait dengan konsep                                                                                                                               | **Papan berlubang** (pegboard): titik 2 px berjarak 24 px pada semen. Hanya dekorasi; hilang pada forced-colors dan tidak membawa informasi                                                                                                                   |
| Ikon lucide membulat                    | Ujung dan sudut bulat bertentangan dengan bahasa bentuk                                                                                                                       | Tetap lucide-react (ISC), tetapi ujung persegi dan siku runcing lewat CSS, goresan 2 px                                                                                                                                                                      |
| Hero dengan angka besar dan gradien     | Ciri bawaan generator (kotak 4 dan 5); angka belum terbukti                                                                                                                   | Tidak dipakai. Hero adalah demo Perakit dan garis dimensi harga resmi                                                                                                                                                                                         |
| Kartu seragam untuk empat layanan       | Ciri kotak 4 (kartu SaaS: satu radius dan satu bayangan abu-abu)                                                                                                              | Papan perkakas asimetris: satu pelat besar dan tiga pelat berbeda ukuran, tiap layanan punya bentuk penyambung sendiri                                                                                                                                       |
| Bayangan abu-abu lembut                 | Ciri kotak 4                                                                                                                                                                  | Bayangan tinta bergeser keras (2 px dan 4 px, tanpa blur) memakai warna garis; pada bentuk terpotong lewat drop-shadow pada pembungkus                                                                                                                        |
| Krem, serif, terakota                   | Ciri kotak 1                                                                                                                                                                  | Tidak dipakai: latar semen abu kehijauan, grotesk, aksi kobalt                                                                                                                                                                                              |
| Hitam kebiruan sebagai pengganti hitam | Ciri kotak 5 bila tidak disengaja                                                                                                                                             | Tinta Biru #0D1B3E jelas berwarna (chroma OKLCH 0,07) dan bernama; bukan hitam yang diberi sedikit warna                                                                                                                                                      |
| Label kapital berspasi di atas judul    | Ciri kotak 5                                                                                                                                                                  | Tidak dipakai. Label memakai huruf kecil kalimat dan lebar sempit pada keluarga yang sama                                                                                                                                                                     |
| Huruf monospace untuk label dan angka   | Ciri kotak 5                                                                                                                                                                  | Tidak dipakai. Angka harga memakai Archivo, angka tabular bila berkas huruf menyediakannya (dicek pada N4)                                                                                                                                                  |
| Teks tautan dengan panah                | Ciri kotak 5                                                                                                                                                                  | Tidak dipakai. Tombol WhatsApp memakai ikon balon percakapan; aksi modul memakai ikon tambah dan centang                                                                                                                                                      |
| Satu kata judul diberi warna atau miring | Ciri bawaan                                                                                                                                                                   | Tidak dipakai. Judul berdiri sebagai satu blok dengan lebar huruf mengembang                                                                                                                                                                                |
| Animasi masuk pada tiap section         | Ciri bawaan dan melanggar anggaran perhatian                                                                                                                                  | Tidak dipakai. Gerak hanya pada hero, lini perakitan, dan respons aksi                                                                                                                                                                                      |
| Penomoran 01, 02, 03                    | Hanya sah untuk urutan nyata                                                                                                                                                  | Hanya pada lini perakitan (lima langkah proses)                                                                                                                                                                                                             |
| Seret-lepas sebagai satu-satunya cara   | Gagal bagi papan ketik dan sentuh terbatas (WCAG 2.2, 2.5.7)                                                                                                                  | Tombol Pasang dan Lepas pada tiap modul; seret hanya pemanis                                                                                                                                                                                                 |

**Hasil tinjauan:** setelah revisi, tidak ada bagian yang identik dengan situs jasa web lain pada tingkat konsep. Tiga bagian masih berisiko dibaca generik bila diimplementasikan buruk: palet biru dan kuning (dijaga lewat pembatasan peran kuning), hero "bingkai perangkat" (dibedakan oleh slot, klik, dan garis dimensi), dan bentuk terpotong (dibedakan oleh sudut logo). Risiko ini perlu diuji manusia (bagian 10). [Inferensi: penilaian penyusun, bukan hasil uji pengguna]

## 4. Bahasa bentuk

Semua aturan berikut diwujudkan sebagai token dan utilitas pada N3 (src/styles/tokens.css dan shapes.css) dan ditampilkan di /design.

| Unsur                | Aturan                                                                                                                                                                                                          | Alasan                                                                                                                                |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Sudut tanda tangan   | 57 derajat dari horizontal. Potongan sudut memiliki rise (vertikal) sebesar S dan run (horizontal) sebesar 0,65 S. Ukuran S: kecil 8 px, sedang 16 px, besar 24 px                                              | sudut kaki dan palang A pada logo                                                                                                     |
| Pelat                | Wadah dan permukaan utama. Dipotong pada sudut kiri atas dan kanan bawah; dua sudut lain tetap siku. Ukuran potongan mengikuti hierarki: besar untuk panel utama, sedang untuk kartu paket, kecil untuk chip   | memberi arah miring yang sama dengan huruf A tanpa membuat semua bidang tampak berpinggang sama                                      |
| Modul                | Potongan berbentuk jajaran genjang penuh: sisi kiri dan kanan miring pada sudut tanda tangan. Dipakai untuk chip modul pada hero dan penanda langkah                                                            | meniru palang A yang terpisah; ini bentuk yang "dipasang"                                                                             |
| Label AP             | Label kecil: ujung kiri miring pada sudut tanda tangan, ujung kanan membulat penuh. Dipakai untuk harga, status, dan lencana                                                                                    | gabungan A (miring) dan P (gelembung bulat). Satu-satunya tempat radius penuh                                                         |
| Takik                | Penyambung kunci berbentuk trapesium: dalam 6 px, lebar 24 px pada garis permukaan, sisi miring pada sudut tanda tangan. Dipakai pada tepi atas pelat dan pada rel antarbagian                                  | menandai "blok ini mengait ke blok berikutnya"                                                                                         |
| Slot                 | Wadah kosong tempat modul dipasang: pelat cekung berisi warna slot (lebih gelap dari permukaan), tanpa garis putus-putus                                                                                        | garis putus tidak dapat mengikuti potongan sudut dan menambah derau                                                                   |
| Radius               | Hanya `radius-pill` (ujung Label AP). Tidak ada radius sedang atau kecil                                                                                                                                        | aturan "kapan membulat" harus sempit agar bermakna                                                                                    |
| Garis                | 2 px (garis komponen, warna `line`), 1 px (rel dan pemisah, warna `line-soft`), 3 px (cincin fokus). Garis pada bentuk terpotong dibuat dengan dua poligon (pelat luar warna garis, pelat dalam warna isi)      | konsisten dengan gambar teknik; poligon dalam menjaga ketebalan diagonal sekitar sama                                                |
| Pola                 | Papan berlubang: titik 2 px, pitch 24 px, kontras sengaja rendah (1,39 pada terang). Hanya sebagai latar halaman                                                                                                | tekstur terkait konsep (papan perkakas); dekorasi saja                                                                               |
| Kedalaman            | Tingkat 0 datar; tingkat 1 bayangan tinta 2 px; tingkat 2 bayangan tinta 4 px. Tanpa blur. Tema gelap menambah lapisan permukaan (page, surface, raised) dan memakai garis biru muda                              | satu model kedalaman, bukan satu bayangan abu-abu untuk semua                                                                         |
| Tata ruang (grid)    | 4 kolom seluler, 8 tablet, 12 desktop; kontainer maksimal 1200 px; spasi basis 4 px. Hero dan papan perkakas sengaja asimetris: teks 5 kolom, bingkai 7 kolom yang naik 24 px dari garis dasar teks              | asimetri terkendali menggantikan grid kartu seragam                                                                                   |
| Ikon                 | lucide-react, goresan 2 px, ujung persegi, siku runcing, 20 atau 24 px. Ikon dekoratif `aria-hidden`; ikon tombol tanpa teks diberi nama aksesibel                                                              | selaras dengan garis 2 px dan sudut tajam                                                                                             |
| Ilustrasi            | Tanpa ilustrasi bitmap. Penjelasan lewat gambar teknik buatan CSS atau SVG: garis dimensi, pelat, slot, modul                                                                                                   | ringan dan konsisten; menghindari ilustrasi stok yang membuat situs tampak templat                                                    |
| Gambar dan tangkapan | Tangkapan layar proyek berizin masuk ke bingkai perangkat berupa pelat dengan empat lubang pemasangan (dekoratif) dan pelat nama di bawahnya berisi judul dan teknologi. Contoh buatan sendiri berlabel "Demo" | konsisten dengan bahasa pelat; label menjaga kejujuran (ADR-009)                                                                      |
| **Tanda tangan**     | **Klik**: modul turun sepanjang kemiringan logo ke slot, mengunci dengan overshoot, menjadi kuning, dan garis dimensi harga memanjang. Satu-satunya gerak penanda                                               | satu elemen paling diingat; seluruh bahasa bentuk di atas adalah panggungnya                                                          |

Rumus garis dalam bentuk terpotong (untuk dua poligon): bila tebal garis w, potongan dalam memiliki rise S dikurangi 0,703 w dan run (0,65 S) dikurangi 0,457 w, diturunkan dari offset tegak lurus sisi miring pada rasio 0,65. [Terverifikasi: dihitung; diuji visual pada papan identitas]

## 5. Palet dan kontras

Tiap tema adalah komposisi sendiri. Nilai OKLCH adalah sumber kebenaran (src/styles/tokens.css); hex di bawah hanya untuk rujukan manusia.

**Warna bernama (merek):**

| Nama           | Hex (terang dan gelap)                 | Peran                                                                                          |
| -------------- | -------------------------------------- | ---------------------------------------------------------------------------------------------- |
| Tinta Biru     | #0D1B3E                                | teks dan garis pada tema terang; keluarga biru tinta 11 langkah (tinta-50 sampai tinta-950)    |
| Semen          | #E6EAE7                                | latar halaman terang; Kertas Gambar #F8F9F7 adalah permukaannya                                |
| Kobalt         | #2447E8 (terang), #8FA5FF (gelap)      | aksi utama dan tautan; skala kobalt-50 sampai kobalt-950                                       |
| Kuning Takik   | #FFC800                                | WhatsApp, keadaan terpasang, cincin fokus luar; sama pada kedua tema                           |
| Hijau Lulus    | #05734A (terang), #58D6A0 (gelap)      | berhasil                                                                                       |
| Merah Galat    | #B3261E (terang), #FF8A80 (gelap)      | galat                                                                                          |
| Cetak Biru     | #0B1430                                | latar halaman gelap (tinta-950); Lembar Malam #132046 (tinta-800) adalah permukaannya          |

**Token semantik (peran, bukan warna):**

| Token          | Terang                | Gelap                | Fungsi                                    |
| -------------- | --------------------- | -------------------- | ----------------------------------------- |
| page           | semen-100             | tinta-950            | latar halaman                             |
| surface        | semen-50              | tinta-800            | permukaan pelat                           |
| raised         | semen-50              | tinta-700            | permukaan di atas permukaan               |
| slot           | semen-200             | tinta-900            | wadah kosong                              |
| ink            | tinta-900             | tinta-50             | teks utama                                |
| ink-muted      | tinta-600             | tinta-200            | teks sekunder                             |
| line           | tinta-900             | kobalt-300           | garis komponen 2 px                       |
| line-soft      | tinta-200             | tinta-600            | rel dan pemisah (dekoratif)               |
| hole           | semen-300             | tinta-800            | titik papan berlubang (dekoratif)         |
| action         | kobalt-600            | kobalt-300           | latar tombol utama                        |
| action-hover   | kobalt-700            | kobalt-200           | tombol utama saat disorot                 |
| action-ink     | semen-50              | tinta-950            | teks pada tombol utama                    |
| link           | kobalt-600            | kobalt-300           | teks tautan                               |
| signal         | kuning-400            | kuning-400           | tombol WhatsApp, keadaan terpasang        |
| signal-ink     | tinta-900             | tinta-900            | teks pada signal                          |
| success        | hijau-700             | hijau-300            | pesan berhasil                            |
| danger         | merah-700             | merah-300            | pesan galat                               |
| focus-accent | kuning-400 | kuning-400 | lapisan dalam cincin fokus (menempel pada komponen) |
| focus-ring | tinta-900 | kobalt-100 | lapisan luar cincin fokus (berkontras tinggi terhadap latar) |
| danger-ink | semen-50 | tinta-950 | teks pada latar danger |

**Kontras terhitung (rumus WCAG 2.x, culori 4.0.2, 2026-10-30).** [Terverifikasi: dihitung; diulang oleh tes N3]

| Pasangan                       | Terang | Gelap | Batas | Jenis |
| ------------------------------ | ------ | ----- | ----- | ----- |
| ink pada page                  | 13,90  | 16,10 | 4,5   | teks  |
| ink pada surface               | 15,99  | 14,08 | 4,5   | teks  |
| ink pada raised                | 15,99  | 9,34  | 4,5   | teks  |
| ink pada slot | 12,17 | 14,98 | 4,5 | teks |
| ink-muted pada page            | 5,67   | 11,84 | 4,5   | teks  |
| ink-muted pada raised          | 6,52   | 6,87  | 4,5   | teks  |
| link pada page                 | 5,50   | 7,77  | 4,5   | teks  |
| link pada surface              | 6,33   | 6,80  | 4,5   | teks  |
| action-ink pada action         | 6,33   | 7,77  | 4,5   | teks  |
| action-ink pada action-hover   | 8,22   | 12,19 | 4,5   | teks  |
| signal-ink pada signal         | 10,87  | 10,87 | 4,5   | teks  |
| danger-ink pada danger | 6,19 | 7,95 | 4,5 | teks |
| success pada page | 4,87 | 9,97 | 4,5 | teks |
| success pada surface | 5,61 | 8,72 | 4,5 | teks |
| danger pada page               | 5,38   | 7,95  | 4,5   | teks  |
| danger pada surface            | 6,19   | 6,95  | 4,5   | teks  |
| line pada page                 | 13,90  | 7,77  | 3     | UI    |
| action pada page               | 5,50   | 7,77  | 3     | UI    |
| focus-ring pada page | 13,90 | 14,74 | 3 | UI |
| focus-accent pada page | 1,28 | 11,68 | tidak berlaku | pendamping |

Catatan: `focus-accent` (kuning) pada latar terang hanya 1,28, jadi cincin fokus selalu dua lapis dengan urutan dari komponen ke luar: kuning 2 px (`focus-accent`), lalu lapisan berkontras tinggi 3 px (`focus-ring`, 13,90 pada terang dan 14,74 pada gelap terhadap latar). Urutan ini membalik rancangan Fase 0 (kuning di luar) karena lapisan terluar yang bersentuhan dengan latar harus selalu memenuhi 3:1 (WCAG 1.4.11); kuning tetap memisahkan cincin dari komponen gelap. Kuning tidak pernah menjadi teks atau garis tunggal pada latar terang. Pasangan dekoratif yang sengaja berkontras rendah (tidak membawa informasi): line-soft pada page 1,26 (terang) dan 2,64 (gelap); hole pada page 1,39 (terang) dan 1,14 (gelap); slot pada page 1,14 (terang). Karena itu keadaan modul tidak boleh hanya bergantung pada warna slot: teks "terpasang" atau "pasang" dan bentuk modul selalu menyertainya.

**Keluarga skala OKLCH** dibangun dengan culori: kecerahan (L) ditetapkan per langkah, chroma dan hue mengikuti warna dasar keluarga, lalu chroma dijepit ke gamut sRGB; langkah yang bertepatan dengan warna merek dipaku persis pada nilai merek. Modul penurunan (src/lib/design/palette.ts) dan skripnya (`pnpm tokens:palette`) ada di repositori; tes memastikan tokens.css identik dengan hasil penurunan. Daftar lengkap token dan seluruh matriks kontras ada di docs/design/01-token.md (dibangkitkan dari CSS oleh `pnpm tokens:docs`).

## 6. Tipografi

- **Keluarga:** Archivo, huruf variabel dengan sumbu bobot (wght) dan lebar (wdth). Lisensi SIL OFL 1.1 (terverifikasi pada berkas LICENSE paket, Copyright 2020 The Archivo Project Authors). Subset latin mencakup huruf Indonesia dan tanda baca tipografis yang dipakai. [Terverifikasi: ketersediaan subset latin pada paket; kecukupan glif diuji visual pada N4]
- **Alasan:** grotesk dengan sumbu lebar memberi dua "suara" dari satu berkas: judul mengembang menyerupai papan nama bengkel, label menyempit seperti pelat nama. Satu keluarga berarti satu permintaan dan nol pergeseran antarkeluarga. [Inferensi: kesan papan nama belum diuji]
- **Alternatif yang ditolak:** Plus Jakarta Sans (sangat umum pada situs rintisan Indonesia, sehingga berisiko generik), Instrument Sans dan Inter (bawaan yang terlalu lazim), serta Poppins dengan Open Sans (keluaran generator).
- **Anggaran berkas:** subset latin dengan sumbu wght dan wdth penuh berukuran 90.104 byte, sudah melebihi 90 KB (90.000 byte). **Hasil N4:** rentang sumbu dipangkas (wght 400 sampai 800, wdth 85 sampai 112) dan glif dibatasi ke 119 (huruf Latin dasar, angka, tanda baca, spasi tak terputus, tanda kutip tipografis, elipsis, © dan ×); berkas akhir 39.788 byte, 44 persen dari anggaran; instans bawaan dijadikan bobot 400 dan lebar 100 agar metrik fallback sama dengan teks badan (D2-15). Berkas dibangun deterministik oleh `scripts/fonts/build-archivo.sh` dan SHA-256 dicatat pada docs/design/asset-register.csv. Jalur cadangan (berkas wght saja) tidak diperlukan. [Terverifikasi: ukuran, glif, sumbu, dan fitur diperiksa dengan fontTools 4.62.1 pada 2026-11-03; kecukupan tampilan diuji visual pada papan identitas]
- **Metrik fallback:** `adjustFontFallback` bawaan next/font (Arial, size-adjust 102,8 persen dari instans bobot 600) diganti dengan fallback kustom `Archivo Fallback` pada src/styles/fonts.css: size-adjust 98,67 persen, ascent-override 88,99 persen, descent-override 21,28 persen, line-gap-override 0 persen. Angka dihitung oleh `scripts/fonts/measure-fallback.py` (Liberation Sans sebagai pengganti metrik Arial) dari korpus naskah beranda Fase 0. [Terverifikasi: pengukuran A/B pada papan /design, viewport 390x844, Slow 4G (1,6 Mbps, RTT 150 ms) dan CPU 4x, 5 run per konfigurasi: CLS median 0,145 dengan fallback Arial otomatis menjadi 0,0177 dengan fallback kustom; LCP median sekitar 1,0 detik pada keduanya] Judul tampilan memakai lebar 112 persen yang tidak dapat disamai fallback; sisa pergeseran itu dibatasi oleh tes e2e (CLS di bawah 0,1). Nilai size-adjust sensitif terhadap korpus (korpus tabel penawaran memberi 95,41 persen), sehingga angka diukur ulang pada beranda C2. [Inferensi: hasil mewakili papan identitas, bukan beranda]

| Peran                 | Bobot | Lebar   | Ukuran                                       | Tinggi baris | Catatan                                                                  |
| --------------------- | ----- | ------- | -------------------------------------------- | ------------ | ------------------------------------------------------------------------ |
| Tampilan (hero)       | 800   | 112     | clamp(2rem, 1.2rem + 3.5vw, 3.5rem)          | 1,05         | lebar 92 pada seluler agar kata panjang tidak patah; `text-wrap: balance` |
| Judul bagian          | 700   | 100     | 1,953rem sampai 3,052rem (fluid)             | 1,15         | `text-wrap: balance`                                                     |
| Judul kecil           | 700   | 100     | 1,25rem sampai 1,5625rem                     | 1,25         |                                                                          |
| Badan teks            | 400   | 100     | 1rem                                         | 1,55         | panjang baris sampai 68 karakter; `text-wrap: pretty`                    |
| Label dan harga       | 600   | 85      | 0,875rem sampai 1rem                         | 1,3          | huruf kecil kalimat; angka tabular bila tersedia                         |

Skala modular rasio 1,25 dari 16 px: 12,8; 14; 16; 20; 25; 31; 39; 49. Teks terkecil yang dipakai 14 px. Judul diperlakukan sebagai elemen desain lewat kontras lebar dan bobot, bukan lewat warna, miring, atau kapital. Lebar huruf tidak dianimasikan.

## 7. Prinsip gerak

Gerak adalah koreografi, bukan taburan efek: seluruh pengalaman terasa hidup, tetapi tiap gerak menjelaskan sesuatu.

1. **Satu momen penanda:** urutan pembuka hero (tiga modul terpasang berurutan, sampai 1,2 detik, dapat dilewati, tidak diulang pada kunjungan berikutnya dalam sesi yang sama).
2. **Satu narasi gulir:** lini perakitan (proses lima langkah). Animasi CSS berbasis gulir sebagai peningkatan progresif di balik `@supports (animation-timeline: view())`, tampilan akhir statis yang benar tanpa animasi. Pada seluler berupa linimasa vertikal tanpa pin.
3. **Umpan balik untuk tiap aksi pengunjung:** pasang dan lepas modul, jawab penentu paket, buka FAQ, kirim formulir. Tidak ada efek hover pada elemen yang tidak dapat diklik.
4. **Anggaran perhatian:** paling banyak dua gerak yang menuntut perhatian pada satu layar pada saat yang sama; mikro-interaksi yang menjawab aksi tidak dihitung.
5. **Arah gerak mengikuti sudut logo.** Modul bergerak sepanjang vektor sudut tanda tangan (kiri bawah, miring 57 derajat), bukan horizontal atau vertikal murni.
6. **Mode:** full, reduced, dan minimal. Reduced memakai prefers-reduced-motion, sinyal Save-Data, atau tombol Kurangi animasi yang tersimpan; setiap gerak besar punya padanan statis yang setara informasinya.
7. **Hierarki teknik:** CSS (transform dan opacity) lebih dulu; gulir berbasis CSS; Motion hanya untuk presence, layout, dan gestur; GSAP hanya bila terbukti perlu (N6, dengan ADR). Tanpa scroll-jacking. Lenis mati.

| Token gerak   | Nilai                               | Pemakaian                                |
| ------------- | ----------------------------------- | ---------------------------------------- |
| durasi-instan | 100 ms                              | tekan tombol                             |
| durasi-cepat  | 150 ms                              | umpan balik kontrol, keluar              |
| durasi-sedang | 240 ms                              | pasang modul, buka akordeon              |
| durasi-lambat | 400 ms                              | pergantian blok besar (nota estimasi)    |
| easing-standar| cubic-bezier(0.2, 0, 0, 1)          | masuk umum                               |
| easing-keluar | cubic-bezier(0.4, 0, 1, 1)          | keluar (sekitar 65 persen durasi masuk)  |
| easing-klik   | cubic-bezier(0.34, 1.56, 0.64, 1)   | hanya klik modul (overshoot kecil)       |
| stagger       | 40 ms per item                      | urutan pembuka hero                      |

**Koreografi klik (240 ms):** modul mulai 24 px di atas slot dan bergeser 15,6 px ke kanan (vektor kemiringan logo), turun ke slot dengan easing-klik, melewati sasaran sekitar 3 px lalu menetap; pada 60 persen durasi slot berganti dari cekung ke terisi dan modul berubah kuning; garis dimensi harga memanjang dalam 240 ms. Padanan statis: modul langsung terpasang dan kuning. Bantuan opsional: getar 8 ms pada perangkat yang mendukungnya, hanya setelah ketukan dan tidak pada mode reduced.

Papan identitas menampilkan satu demo klik tanpa JavaScript (kotak centang asli) agar nuansanya dapat dirasakan pada perangkat nyata sebelum hero dibangun.

## 8. Wireframe ASCII per momen

Tanda: `/` dan `\` menandai potongan sudut miring; `o` lubang pemasangan; `[ ]` kontrol; `(takik)` penyambung. Teks rata kiri. Satu CTA primer per layar.

**1. Hero Perakit.** Pengunjung memasang modul ke bingkai perangkat dan langsung melihat kisaran biaya dan tombol WhatsApp.

```
+-------------------------------------------------------------------+
| [AP] Andika Putra Dev        Jasa  Harga  Contoh  Blog  [Tema] [WA] |
+-------------------------------------------------------------------+
| Website dan aplikasi          /-----------------------------\      |
| Android, dirakit sesuai      / o        bingkai          o   |     |
| kebutuhan Anda.             |  [Profil usaha ]  terpasang    |     |
|                             |  [Katalog      ]  terpasang    |     |
| Pasang modul, lihat         |  [Admin        ]  (pasang)     |     |
| kisaran biayanya, mulai      \ o                         o  /      |
| lewat WhatsApp.               \-----------------------------/      |
|  |------ Rp 3.000.000 sampai Rp 8.000.000 ------|                  |
|  [ Tanya harga lewat WhatsApp ]   [ Lihat paket ]                   |
+==(takik)===========================================================+
```

**2. Papan perkakas (empat kebutuhan).** Empat pelat berbeda ukuran dan penyambung, bukan empat kartu sama besar.

```
+==(takik)===========================================================+
| +--------------------------+ +----------------+ +---------------+  |
| | Saya butuh website       | | Saya butuh     | | Aplikasi saya |  |
| | untuk siapa, hasil,      | | aplikasi       | | mau terbit di |  |
| | mulai Rp 750.000         | | Android        | | Play Store    |  |
| | [ Tanya harga ]          | | mulai Rp ...   | | Rp 200.000    |  |
| |                          | +----------------+ +---------------+  |
| |                          | +---------------------------------+   |
| |                          | | Saya butuh bantuan koding       |   |
| +--------------------------+ +---------------------------------+   |
+==(takik)===========================================================+
```

**3. Lini perakitan (proses lima langkah).** Unit proyek bergerak sepanjang rel; penomoran sah karena ini urutan nyata. Seluler: linimasa vertikal tanpa pin.

```
 1 Kirim kebutuhan === 2 Estimasi dan kesepakatan === 3 Uang muka
 === 4 Pengerjaan === 5 Serah terima dan pelunasan
 [unit proyek] bergerak sesuai posisi gulir; tiap stasiun menyala saat dicapai
 Reduced: semua stasiun menyala, unit di stasiun terakhir
```

**4. Paket dan nota estimasi.** Penentu tiga pertanyaan di kiri, nota estimasi tercetak di kanan; harga dalam garis dimensi.

```
| Kebutuhan  ( ) Website ( ) Aplikasi ...  |  +-- nota estimasi --+  |
| Skala      ( ) kecil   ( ) menengah      |  | Paket: Profil Usaha |  |
| Tenggat    ( ) cepat   ( ) biasa         |  | |-- Rp 3 jt sampai Rp 8 jt --| |
| [ Lihat paket yang cocok ]               |  | [ Kirim ke WhatsApp ] |  |
```

**5. Rak contoh (bersyarat: hanya bila ada minimal 3 proyek berizin).** Galeri geser menyamping dalam bingkai perangkat dengan pelat nama; tombol sebelumnya dan berikutnya.

```
 [<]  /--------\  /--------\  /--------\  [>]
      | proyek |  | proyek |  | proyek |
      \--------/  \--------/  \--------/
      pelat nama: judul, teknologi, "Demo" bila buatan sendiri
```

**6. Buku bukti (bersyarat: hanya bila ada bukti terverifikasi).** Testimoni dan angka berarsip dalam format buku kas; tanpa data modul tidak dirender dan tata letak tetap seimbang.

**7. Tanya jawab.** Akordeon asli (details) dengan takik pada label; jangkar per pertanyaan.

```
 > Berapa biaya membuat website?
 v Apa yang tidak termasuk?
   Biaya domain dan hosting, foto produk, iklan berbayar ...
```

**8. Penutup dan bilah tetap seluler.** Satu CTA WhatsApp dengan pesan terisi; bilah tetap tidak menutup konten akhir dan fokus papan ketik.

```
 Punya kebutuhan? Ceritakan lewat WhatsApp.     [ Tanya harga lewat WhatsApp ]
 ------------------------------------------------------------ bilah tetap (seluler)
```

**9. Header dan footer.** Maksimal 6 item navigasi, tautan skip, tombol tema tiga keadaan dan Kurangi animasi; footer berisi kontak, tautan sosial terverifikasi, dan tautan kebijakan.

## 9. Sumber kandidat: generator ui-ux-pro-max

Dijalankan dengan dial variasi 8, gerak 8, kepadatan 3, produk "layanan web freelance Indonesia, UMKM, WhatsApp, harga, perakitan modular". Keluaran dicatat dan dipakai sebagai kandidat, bukan keputusan.

| Domain      | Keluaran generator                                                                                                                | Keputusan                                                                                                                                  |
| ----------- | --------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Pola        | Bento Grid Showcase, kartu #F5F5F7, ikon warna cerah                                                                               | Ditolak: kartu seragam ber-radius lembut (kotak 4 daftar ciri generator)                                                                   |
| Gaya        | Bento Grids (Apple-style, membulat, lembut)                                                                                        | Ditolak                                                                                                                                    |
| Warna       | Primer #1E3A8A, aksen #B45309, latar #F8FAFC, teks #0F172A; catatan: biru dongker otoritas dan emas kepercayaan                    | Ditolak sebagai palet; kontras dan peran semantik (primer, aksen, latar, teks, redam, galat, cincin) dipakai sebagai daftar periksa        |
| Huruf       | Poppins untuk judul, Open Sans untuk badan                                                                                         | Ditolak: pasangan paling umum; dua keluarga menambah permintaan                                                                            |
| Efek        | skala 1,02 saat hover, bayangan lembut membesar, pergeseran tata letak halus                                                       | Ditolak: efek hover pada semua kartu adalah ciri generator                                                                                 |
| Gerak       | transisi halaman GSAP Flip 500 sampai 800 ms                                                                                       | Ditolak: GSAP belum lolos matriks N6 dan transisi halaman eksperimental butuh ADR                                                          |
| Gaya (cari) | Neo Brutalism: latar krem, merah panas, kuning cerah, garis hitam 4 px, bayangan keras                                              | Ditolak sebagai gaya; bayangan keras bergeser dipinjam secara konsep (bayangan tinta), tanpa krem dan garis 4 px                           |
| Daftar periksa | tanpa emoji sebagai ikon, kursor pointer, transisi 150 sampai 300 ms, kontras 4,5, fokus terlihat, reduced motion, responsif 375 sampai 1440 | Dipakai sebagai daftar periksa tambahan pada gerbang N11                                                                                   |

Perintah dan keluaran mentah (tanda pisah panjang diganti koma) tersimpan pada docs/design/candidates-ui-ux-pro-max.md.

## 10. Protokol uji (untuk pemilik dan responden)

Tidak ada hasil yang diklaim sebelum responden manusia mengisi tabel pada decision-log.md.

1. **Uji lima detik (5 responden: pemilik UMKM, sekolah, usaha kecil, pemula, pemilik aplikasi).** Tampilkan tangkapan hero (lebar 360 dan 1440) selama 5 detik, lalu tutup. Tanyakan: (a) apa yang ditawarkan, (b) kisaran biayanya, (c) bagaimana cara memulai. Jawaban benar: (a) website dan aplikasi Android, (b) mulai Rp 750.000 untuk website atau kisaran yang tampil, (c) lewat WhatsApp. **Lulus** bila minimal 4 dari 5 responden menjawab ketiganya benar.
2. **Uji tanpa logo (3 peninjau independen).** Tutup logo dan nama. Tunjukkan satu tangkapan hero dan satu tangkapan komponen berdampingan dengan lima tangkapan dari situs jasa web acak. Tanyakan: "Mana yang tampak berasal dari perusahaan yang sama dengan tangkapan pertama?" **Lulus** bila ketiganya memilih "tidak ada" atau pilihan acak yang berbeda-beda.
3. **Uji tukar nama (3 peninjau).** Ganti nama pada tangkapan dengan tiga nama studio fiktif. Tanyakan: "Situs jasa web mana yang Anda kenal yang mirip ini?" **Lulus** bila tidak ada peninjau yang menyebut satu situs tertentu sebagai hampir sama.

## 11. Risiko, batasan, dan keputusan yang diminta

- **Risiko:** (1) bentuk terpotong dengan clip-path memotong garis, bayangan, dan cincin fokus; dikendalikan dengan teknik dua poligon, drop-shadow pada pembungkus, dan cincin fokus di luar bentuk (diuji di papan identitas); (2) palet biru dan kuning dibaca generik; dikendalikan dengan pembatasan peran kuning dan bentuk khas; (3) gerak berat pada perangkat murah; belum ada hero untuk diukur; (4) berkas huruf melebihi anggaran; ada jalur cadangan; (5) "rakitan" dan "klik" belum diuji pada responden.
- **Batasan:** semua nilai kontras dihitung, bukan diaudit alat pihak ketiga; axe dijalankan pada papan identitas (paket tinjauan). Skor dan kesan desain adalah penilaian penyusun.
- **Keputusan yang diminta dari pemilik pada C1:** (1) arah Rakit dengan sudut logo, (2) palet dua komposisi beserta pembatasan peran kuning, (3) satu keluarga huruf Archivo, (4) apakah tanda tangan "klik" dipertahankan sebagai satu-satunya momen gerak penanda. Tiga uji pada bagian 10 dijalankan oleh pemilik.
