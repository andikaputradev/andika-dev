import type { pages } from '@/server/db/schema';
import { linked, pageBody } from './sections';

type PageSeed = typeof pages.$inferInsert;

export const pageSeeds: PageSeed[] = [
  {
    slug: 'tentang',
    kind: 'about',
    title: 'Tentang Andika Putra Dev',
    seoTitle: 'Tentang Andika Putra Dev dan Wahyu Andika Putra',
    seoDescription:
      'Kenali pemilik Andika Putra Dev, cara kerja, dan profil publik yang bisa Anda periksa. Layanan daring ke seluruh Indonesia dari Jawa Tengah.',
    bodyJson: pageBody(
      'Andika Putra Dev adalah merek jasa milik Wahyu Andika Putra, pengembang perangkat lunak yang berdomisili di Wonosobo, Jawa Tengah dan melayani seluruh Indonesia lewat daring.',
      [
        {
          title: 'Yang dikerjakan',
          items: [
            linked('', 'Pembuatan website', '/jasa/pembuatan-website', '.'),
            linked('', 'Pembuatan aplikasi Android', '/jasa/pembuatan-aplikasi-android', '.'),
            linked('', 'Upload aplikasi ke Play Store', '/jasa/upload-play-store', '.'),
            linked(
              '',
              'Bantuan koding',
              '/jasa/joki-koding',
              ' untuk proyek pribadi dan bisnis, bukan untuk karya yang dinilai secara akademik.',
            ),
          ],
        },
        {
          title: 'Cara kerja',
          items: [
            'Ruang lingkup, jadwal, dan harga ditulis sebelum uang muka dibayar.',
            'Anda menerima pembaruan dan pratinjau selama pengerjaan.',
            'Domain, hosting, dan akun dibuat atas nama Anda.',
            'Kode dan berkas diserahkan setelah pelunasan.',
          ],
        },
        {
          title: 'Profil yang dapat diperiksa',
          items: [
            linked('GitHub: ', 'andikaputradev', 'https://github.com/andikaputradev'),
            linked(
              'LinkedIn: ',
              'Wahyu Andika Putra',
              'https://www.linkedin.com/in/wahyu-andika-putra',
            ),
          ],
        },
        {
          title: 'Tentang klaim di situs ini',
          text: 'Gelar, sertifikasi, jumlah proyek, dan testimoni hanya ditampilkan bila ada dokumen bukti atau izin tertulisnya.',
        },
        {
          title: 'Menghubungi',
          items: [linked('Nomor WhatsApp dan email ada di halaman ', 'Kontak', '/kontak', '.')],
        },
      ],
    ),
  },
  {
    slug: 'kebijakan-privasi',
    kind: 'privacy',
    title: 'Kebijakan Privasi',
    seoTitle: 'Kebijakan Privasi | Andika Putra Dev',
    seoDescription:
      'Data apa yang diterima situs Andika Putra Dev, untuk apa dipakai, siapa penerimanya, berapa lama disimpan, dan cara meminta penghapusan.',
    bodyJson: pageBody(
      'Halaman ini menjelaskan data yang kami terima lewat situs ini, kegunaannya, penerimanya, dan lama penyimpanannya.',
      [
        {
          title: 'Pengendali data',
          items: [
            linked(
              'Wahyu Andika Putra (Andika Putra Dev), Wonosobo, Jawa Tengah. Alamat email ada di halaman ',
              'Kontak',
              '/kontak',
              '.',
            ),
          ],
        },
        {
          title: 'Data yang Anda kirim',
          items: [
            'Nama, nomor WhatsApp atau alamat email, kebutuhan, paket, dan isi pesan pada formulir kontak.',
            'Waktu dan versi teks persetujuan yang Anda centang.',
            'Isi percakapan bila Anda menghubungi lewat WhatsApp atau email.',
          ],
        },
        {
          title: 'Data teknis',
          items: [
            'Formulir membuat kode acak satu arah dari alamat IP untuk membatasi kiriman berulang. Alamat IP aslinya tidak disimpan di basis data kami.',
            'Penyedia hosting mencatat log teknis, termasuk alamat IP, menurut ketentuannya sendiri.',
            'Sumber kunjungan, misalnya nama kampanye pada tautan, disimpan di tab peramban Anda dan ikut terkirim bersama formulir.',
          ],
        },
        {
          title: 'Pengukuran kunjungan',
          text: 'Kami menghitung jumlah kejadian per hari, misalnya klik tombol WhatsApp, menurut halaman, layanan, dan jenis perangkat. Hitungan ini tidak memakai kuki, tidak memuat identitas, dan berhenti bila peramban Anda mengirim sinyal Do Not Track atau Global Privacy Control.',
        },
        {
          title: 'Tujuan dan dasar pemrosesan',
          items: [
            'Membalas pertanyaan dan menyusun estimasi atas permintaan Anda.',
            'Menjalankan pekerjaan yang Anda setujui.',
            'Mencegah penyalahgunaan formulir dan mengukur kinerja situs.',
            'Data formulir diproses atas dasar persetujuan Anda dan langkah sebelum kontrak yang Anda minta.',
          ],
        },
        {
          title: 'Penerima data',
          text: 'Data tidak dijual. Penyedia berikut memproses data untuk menjalankan situs, dan sebagian berada di luar Indonesia.',
          items: [
            'Vercel: hosting situs dan log teknis.',
            'Neon: basis data tempat pesan formulir disimpan.',
            'Cloudflare Turnstile: pemeriksaan bot pada halaman Kontak, saat Anda mulai mengisi formulir.',
            'Resend: email pemberitahuan kepada pemilik tanpa nama, kontak, dan isi pesan Anda.',
            'Cloudinary: penyedia gambar yang tampil di situs.',
            'WhatsApp: bila Anda memilih menghubungi lewat aplikasinya.',
          ],
        },
        {
          title: 'Lama penyimpanan',
          items: [
            'Pesan formulir dihapus otomatis 12 bulan setelah diterima.',
            'Data pekerjaan disimpan selama diperlukan untuk kewajiban kontrak dan pembukuan.',
          ],
        },
        {
          title: 'Hak Anda',
          text: 'Anda dapat meminta akses, perbaikan, atau penghapusan data, menarik persetujuan, dan mengajukan keberatan lewat email pada halaman Kontak.',
        },
        {
          title: 'Keamanan',
          text: 'Akses ke data dibatasi untuk pemilik dan dilindungi autentikasi dua langkah. Tidak ada sistem yang dapat dijanjikan sepenuhnya aman.',
        },
        {
          title: 'Anak',
          text: 'Situs ini tidak ditujukan bagi anak.',
        },
        {
          title: 'Perubahan',
          text: 'Versi baru diumumkan di halaman ini. Tanggal pembaruan tercantum di bagian bawah.',
        },
      ],
    ),
  },
  {
    slug: 'syarat-layanan',
    kind: 'terms',
    title: 'Syarat Layanan',
    seoTitle: 'Syarat Layanan | Andika Putra Dev',
    seoDescription:
      'Ketentuan kerja Andika Putra Dev: ruang lingkup, harga dan uang muka, revisi, hak milik kode, pembatalan, garansi, dan batas layanan koding.',
    bodyJson: pageBody(
      'Ketentuan ini berlaku bersama estimasi tertulis yang disetujui kedua pihak. Bila keduanya berbeda, estimasi tertulis yang dipakai.',
      [
        {
          title: 'Lingkup',
          text: 'Layanan mencakup website, aplikasi Android, publikasi Play Store, dan bantuan koding sesuai estimasi tertulis.',
        },
        {
          title: 'Harga dan uang muka',
          text: 'Harga final tertulis pada estimasi. Pengerjaan dimulai setelah uang muka diterima.',
        },
        {
          title: 'Revisi',
          text: 'Jumlah putaran revisi mengikuti paket. Perubahan ruang lingkup diestimasi terpisah.',
        },
        {
          title: 'Pembatalan dan pengembalian dana',
          items: [
            'Sebelum pengerjaan dimulai, uang muka dikembalikan dikurangi biaya yang sudah berjalan.',
            'Setelah pengerjaan dimulai, pembayaran dihitung setara pekerjaan yang sudah selesai.',
            'Dana dikembalikan bila pekerjaan tidak sesuai ruang lingkup tertulis setelah dua kali perbaikan.',
            'Perubahan selera setelah persetujuan tidak termasuk alasan pengembalian dana.',
          ],
        },
        {
          title: 'Garansi',
          text: 'Perbaikan cacat pada lingkup yang disepakati ditanggung selama 30 hari setelah serah terima.',
        },
        {
          title: 'Hak milik',
          text: 'Kode dan aset hasil kerja menjadi milik klien setelah pelunasan penuh. Komponen pihak ketiga tunduk pada lisensinya.',
        },
        {
          title: 'Kerahasiaan',
          text: 'Materi klien dirahasiakan dan akses dicabut setelah pekerjaan selesai.',
        },
        {
          title: 'Bantuan koding',
          text: 'Layanan ini tidak untuk skripsi, tugas, ujian, atau karya lain yang dinilai secara akademik. Kami berhak menolak atau menghentikan pesanan yang melanggar.',
        },
        {
          title: 'Play Store',
          text: 'Klien menjamin haknya atas aplikasi dan kontennya. Google yang memutuskan hasil dan lama tinjauan. Aplikasi yang melanggar kebijakan dapat ditolak atau dilepas dari akun.',
        },
        {
          title: 'Pihak ketiga',
          text: 'Domain, hosting, dan layanan pembayaran tunduk pada syarat penyedianya.',
        },
        {
          title: 'Batas tanggung jawab',
          text: 'Tanggung jawab terbatas pada nilai yang sudah dibayar dan tidak mencakup kerugian tidak langsung. Keterlambatan akibat hal di luar kendali wajar tidak dianggap pelanggaran.',
        },
        {
          title: 'Hukum dan sengketa',
          text: 'Ketentuan ini tunduk pada hukum Indonesia. Perselisihan diselesaikan lewat musyawarah lebih dulu.',
        },
      ],
    ),
  },
  {
    slug: 'pernyataan-aksesibilitas',
    kind: 'accessibility',
    title: 'Pernyataan Aksesibilitas',
    seoTitle: 'Pernyataan Aksesibilitas | Andika Putra Dev',
    seoDescription:
      'Sasaran aksesibilitas situs Andika Putra Dev, cara pengujiannya, keterbatasan yang diketahui, dan cara melaporkan hambatan yang Anda temui.',
    bodyJson: pageBody(
      'Situs ini dirancang supaya dapat dipakai lewat papan ketik, pembaca layar, dan layar kecil, pada tema terang maupun gelap.',
      [
        {
          title: 'Sasaran',
          text: 'Kami menargetkan kesesuaian dengan WCAG 2.2 tingkat AA. Pernyataan ini bukan sertifikasi dari pihak ketiga.',
        },
        {
          title: 'Cara pengujian',
          items: [
            'Setiap templat diperiksa dengan alat otomatis pada tema terang dan gelap.',
            'Alur utama diuji dengan papan ketik.',
          ],
        },
        {
          title: 'Keterbatasan yang diketahui',
          items: [
            'Alat otomatis tidak menemukan semua hambatan.',
            'Pemeriksaan bot pada formulir kontak disediakan Cloudflare dan berada di luar kendali kami. Tombol WhatsApp dan email tersedia sebagai jalur lain.',
          ],
        },
        {
          title: 'Melaporkan hambatan',
          items: [
            linked('Sebutkan halaman dan kendalanya lewat halaman ', 'Kontak', '/kontak', '.'),
          ],
        },
      ],
    ),
  },
];
