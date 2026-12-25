import { docFromText } from '@/features/content/rich-text/transform';
import { serviceContent } from './service-content';
import type {
  faqs,
  portfolioProjects,
  products,
  servicePackages,
  services,
} from '@/server/db/schema';

type ServiceSeed = typeof services.$inferInsert;
type PackageSeed = Omit<typeof servicePackages.$inferInsert, 'serviceId'> & { serviceSlug: string };
type FaqSeed = Omit<typeof faqs.$inferInsert, 'serviceId'> & { serviceSlug?: string };
type PortfolioSeed = typeof portfolioProjects.$inferInsert;
type ProductSeed = typeof products.$inferInsert;

const GUARANTEE = 'Garansi perbaikan 30 hari';

const baseServices: ServiceSeed[] = [
  {
    slug: 'pembuatan-website',
    category: 'website',
    name: 'Pembuatan Website',
    summary:
      'Landing page, profil usaha, website sekolah dengan pendaftaran, toko atau katalog, dan sistem informasi.',
    sortOrder: 1,
    status: 'published',
  },
  {
    slug: 'pembuatan-aplikasi-android',
    category: 'aplikasi_android',
    name: 'Pembuatan Aplikasi Android',
    summary:
      'Aplikasi bisnis, aplikasi sekolah, media pembelajaran interaktif, dan konversi website menjadi aplikasi.',
    sortOrder: 2,
    status: 'published',
  },
  {
    slug: 'upload-play-store',
    category: 'upload_play_store',
    name: 'Upload Play Store',
    summary:
      'Pengiriman dan pengajuan aplikasi ke Google Play lewat Play Console. Lama tinjauan ditentukan Google.',
    sortOrder: 3,
    status: 'published',
  },
  {
    slug: 'joki-koding',
    category: 'joki_koding',
    name: 'Joki Koding',
    summary:
      'Bantuan koding untuk proyek pribadi dan bisnis: perbaikan bug, fitur, refactor, integrasi API, deploy, pairing, dan konsultasi. Tidak untuk karya yang dinilai secara akademik.',
    sortOrder: 4,
    status: 'published',
  },
  {
    slug: 'keamanan-siber',
    category: 'keamanan_siber',
    name: 'Keamanan Siber Defensif',
    summary:
      'Tinjauan keamanan aplikasi web dan API, tinjauan kode, dan pengerasan konfigurasi dengan acuan OWASP. Hanya untuk sistem milik klien atau yang berizin tertulis.',
    sortOrder: 5,
    status: 'draft',
  },
  {
    slug: 'web3-blockchain',
    category: 'web3_blockchain',
    name: 'Pengembangan Web3 dan Smart Contract',
    summary:
      'Smart contract Solidity, pengujian, integrasi dApp, dan tinjauan keamanan awal. Tidak menggantikan audit independen dan tidak mencakup nasihat investasi.',
    sortOrder: 6,
    status: 'draft',
  },
];

export const serviceSeeds: ServiceSeed[] = baseServices.map((service) => {
  const content = serviceContent[service.slug];
  if (content === undefined) return service;
  const { headline, seoTitle, seoDescription, body } = content;
  return { ...service, headline, seoTitle, seoDescription, bodyJson: body };
});

const HWPOS_BODY = `HW POS adalah aplikasi kasir dan back office untuk toko. Versi 1.0.0 berjalan di Windows 10 dan 11 64-bit.

Aplikasi memerlukan server HW POS, yaitu API dan basis data PostgreSQL, yang dipasang terpisah. Perangkat baru harus disetujui di server sebelum dapat dipakai.

Saat internet putus, penjualan tetap dicatat di perangkat lalu dikirim ketika sambungan kembali.

Batas versi 1.0.0: pemasang belum bertanda tangan digital, dan versi Android belum tersedia. Pemasangan penuh di komputer bersih, sambungan dari PC kasir kedua, serta printer Epson TM-T88IV dan Blueprint BP-R80WD belum diuji.`;

export const productSeeds: ProductSeed[] = [
  {
    slug: 'hwpos',
    name: 'HW POS',
    summary:
      'Aplikasi kasir dan back office untuk toko di Windows 10 dan 11. Penjualan tetap tercatat saat internet putus. Memerlukan server HW POS yang dipasang terpisah.',
    bodyJson: docFromText(HWPOS_BODY),
    seoTitle: 'HW POS: Aplikasi Kasir dan Back Office Toko untuk Windows',
    seoDescription:
      'HW POS mencatat penjualan, stok, dan pembelian toko di Windows 10 dan 11, tetap berjalan saat internet putus. Lihat fitur, kebutuhan server, dan batas versinya.',
    sortOrder: 1,
    status: 'draft',
  },
];

export const packageSeeds: PackageSeed[] = [
  {
    serviceSlug: 'pembuatan-website',
    slug: 'landing',
    name: 'Landing',
    audience: 'Usaha kecil yang butuh satu halaman untuk satu tujuan',
    outcome: 'Halaman tunggal yang nyaman di HP dengan tombol pesan WhatsApp',
    includes: [
      '1 halaman, hingga 6 bagian',
      'Tombol pesan WhatsApp',
      'Desain responsif',
      'Domain dan hosting atas nama klien',
      '2 putaran revisi',
      GUARANTEE,
    ],
    durationText: '5 sampai 10 hari kerja',
    priceMinIdr: 750_000,
    priceMaxIdr: 2_500_000,
    revisionCount: 2,
    sortOrder: 1,
    status: 'published',
  },
  {
    serviceSlug: 'pembuatan-website',
    slug: 'profil-usaha',
    name: 'Profil Usaha',
    audience: 'Usaha yang butuh profil lengkap agar mudah ditemukan dan dipercaya',
    outcome: 'Website beberapa halaman dengan formulir kontak dan peta',
    includes: [
      '5 sampai 8 halaman',
      'Formulir kontak dan peta',
      'Desain responsif',
      'Domain dan hosting atas nama klien',
      '3 putaran revisi',
      GUARANTEE,
    ],
    durationText: '10 sampai 20 hari kerja',
    priceMinIdr: 3_000_000,
    priceMaxIdr: 8_000_000,
    revisionCount: 3,
    sortOrder: 2,
    status: 'published',
  },
  {
    serviceSlug: 'pembuatan-website',
    slug: 'sekolah',
    name: 'Sekolah',
    audience: 'Sekolah dan instansi pendidikan yang menerima pendaftaran daring',
    outcome: 'Website sekolah dengan formulir pendaftaran dan panel admin',
    includes: [
      'Profil sekolah dan berita',
      'Formulir pendaftaran (SPMB atau PPDB)',
      'Panel admin dan ekspor data',
      'Domain dan hosting atas nama klien',
      '3 putaran revisi',
      GUARANTEE,
    ],
    durationText: '20 sampai 40 hari kerja',
    priceMinIdr: 4_500_000,
    priceMaxIdr: 12_000_000,
    revisionCount: 3,
    sortOrder: 3,
    status: 'published',
  },
  {
    serviceSlug: 'pembuatan-website',
    slug: 'toko-katalog',
    name: 'Toko atau Katalog',
    audience: 'Usaha yang ingin menampilkan dan menjual produk sendiri',
    outcome: 'Katalog produk dengan pesanan lewat WhatsApp dan panel admin produk',
    includes: [
      'Katalog produk',
      'Pesan lewat WhatsApp',
      'Panel admin produk',
      'Pembayaran daring sebagai add-on',
      '3 putaran revisi',
      GUARANTEE,
    ],
    durationText: '20 sampai 45 hari kerja',
    priceMinIdr: 3_500_000,
    priceMaxIdr: 15_000_000,
    revisionCount: 3,
    sortOrder: 4,
    status: 'published',
  },
  {
    serviceSlug: 'pembuatan-website',
    slug: 'sistem-kustom',
    name: 'Sistem Kustom',
    audience: 'Perusahaan kecil dan startup yang butuh sistem informasi, portal, atau dasbor',
    outcome: 'Sistem sesuai ruang lingkup tertulis dengan serah terima repositori',
    includes: [
      'Sesi lingkup sebelum harga final',
      'Sistem informasi, portal, atau dasbor admin',
      'Jadwal dan milestone tertulis',
      'Serah terima repositori dan dokumentasi',
    ],
    durationText: 'Ditentukan tertulis setelah sesi lingkup',
    priceMinIdr: 20_000_000,
    sortOrder: 5,
    status: 'published',
  },
  {
    serviceSlug: 'pembuatan-website',
    slug: 'penulisan-naskah',
    name: 'Penulisan Naskah',
    audience: 'Pemilik usaha yang belum punya teks halaman',
    outcome: 'Teks satu halaman yang siap tayang',
    includes: ['Naskah satu halaman'],
    priceMinIdr: 300_000,
    priceUnit: 'per_page',
    sortOrder: 6,
    status: 'published',
  },
  {
    serviceSlug: 'pembuatan-website',
    slug: 'integrasi-pembayaran',
    name: 'Integrasi Pembayaran',
    audience: 'Toko yang ingin menerima pembayaran daring',
    outcome: 'Satu penyedia pembayaran tersambung ke toko',
    includes: ['Satu integrasi pembayaran'],
    priceMinIdr: 1_000_000,
    priceUnit: 'per_integration',
    sortOrder: 7,
    status: 'published',
  },
  {
    serviceSlug: 'pembuatan-aplikasi-android',
    slug: 'konversi-website',
    name: 'Konversi Website',
    audience: 'Pemilik website yang ingin versi aplikasi Android',
    outcome: 'Aplikasi Android dari website yang sudah ada, siap diunggah',
    includes: [
      'Website menjadi aplikasi Android',
      'Syarat: klien memiliki situs dan haknya',
      'Berkas rilis siap diunggah',
      '3 putaran revisi',
      GUARANTEE,
    ],
    durationText: '3 sampai 7 hari kerja',
    priceMinIdr: 1_000_000,
    priceMaxIdr: 2_500_000,
    revisionCount: 3,
    sortOrder: 1,
    status: 'published',
  },
  {
    serviceSlug: 'pembuatan-aplikasi-android',
    slug: 'aplikasi-bisnis',
    name: 'Aplikasi Bisnis atau Profil',
    audience: 'Usaha yang ingin aplikasi sendiri untuk pelanggan',
    outcome: 'Aplikasi Android bisnis atau profil yang berjalan di Android kelas menengah',
    includes: [
      'Aplikasi bisnis atau profil',
      'Berkas rilis siap diunggah',
      'Panduan singkat penggunaan',
      '3 putaran revisi',
      GUARANTEE,
    ],
    durationText: '20 sampai 45 hari kerja',
    priceMinIdr: 5_000_000,
    priceMaxIdr: 15_000_000,
    revisionCount: 3,
    sortOrder: 2,
    status: 'published',
  },
  {
    serviceSlug: 'pembuatan-aplikasi-android',
    slug: 'aplikasi-sekolah',
    name: 'Aplikasi Sekolah atau Absensi',
    audience: 'Sekolah yang butuh aplikasi absensi atau layanan siswa',
    outcome: 'Aplikasi sekolah atau absensi dengan integrasi sesuai kebutuhan',
    includes: [
      'Aplikasi sekolah atau absensi',
      'Berkas rilis siap diunggah',
      'Panduan singkat penggunaan',
      '3 putaran revisi',
      GUARANTEE,
    ],
    durationText: '30 sampai 60 hari kerja',
    priceMinIdr: 10_000_000,
    priceMaxIdr: 30_000_000,
    revisionCount: 3,
    sortOrder: 3,
    status: 'published',
  },
  {
    serviceSlug: 'pembuatan-aplikasi-android',
    slug: 'media-pembelajaran',
    name: 'Media Pembelajaran Interaktif',
    audience: 'Guru dan dosen yang butuh media belajar interaktif',
    outcome: 'Aplikasi media pembelajaran interaktif untuk Android',
    includes: [
      'Materi dan evaluasi interaktif',
      'Berkas rilis siap diunggah',
      'Panduan singkat penggunaan',
      '3 putaran revisi',
      GUARANTEE,
    ],
    durationText: '15 sampai 40 hari kerja',
    priceMinIdr: 3_000_000,
    priceMaxIdr: 12_000_000,
    revisionCount: 3,
    sortOrder: 4,
    status: 'published',
  },
  {
    serviceSlug: 'pembuatan-aplikasi-android',
    slug: 'integrasi-api',
    name: 'Integrasi API',
    audience: 'Pemilik aplikasi yang perlu terhubung ke layanan lain',
    outcome: 'Satu integrasi API yang berjalan dan teruji',
    includes: ['Satu integrasi API', 'Pengujian dasar', 'Dokumentasi singkat'],
    durationText: '3 sampai 10 hari kerja',
    priceMinIdr: 1_000_000,
    priceUnit: 'per_integration',
    sortOrder: 5,
    status: 'published',
  },
  {
    serviceSlug: 'upload-play-store',
    slug: 'basic',
    name: 'Basic',
    audience: 'Pemilik aplikasi yang butuh satu kali publikasi',
    outcome: 'Aplikasi dikirim dan diajukan ke Play Console',
    includes: ['Satu publikasi awal', 'Pengisian data toko', 'Tanpa jatah pembaruan'],
    durationText: 'Lama tinjauan ditentukan Google',
    priceMinIdr: 200_000,
    priceMaxIdr: 200_000,
    sortOrder: 1,
    status: 'published',
  },
  {
    serviceSlug: 'upload-play-store',
    slug: 'standard',
    name: 'Standard',
    audience: 'Pemilik aplikasi yang butuh publikasi dan beberapa pembaruan',
    outcome: 'Publikasi awal dan pembaruan dalam 90 hari',
    includes: ['Satu publikasi awal', '2 pembaruan dalam 90 hari', 'Pengisian data toko'],
    durationText: 'Lama tinjauan ditentukan Google',
    priceMinIdr: 350_000,
    priceMaxIdr: 350_000,
    sortOrder: 2,
    status: 'published',
  },
  {
    serviceSlug: 'upload-play-store',
    slug: 'pro',
    name: 'Pro',
    audience: 'Pemilik aplikasi yang aktif memperbarui aplikasinya',
    outcome: 'Publikasi, pembaruan, dan penanganan penolakan',
    includes: [
      'Satu publikasi awal',
      '5 pembaruan dalam 180 hari',
      'Penanganan 2 penolakan',
      'Pengisian data toko',
    ],
    durationText: 'Lama tinjauan ditentukan Google',
    priceMinIdr: 550_000,
    priceMaxIdr: 550_000,
    sortOrder: 3,
    status: 'published',
  },
  {
    serviceSlug: 'upload-play-store',
    slug: 'premium',
    name: 'Premium',
    audience: 'Pemilik aplikasi yang butuh pendampingan sepanjang tahun',
    outcome: 'Publikasi, pembaruan 12 bulan, dan pemeriksaan kepatuhan tiap pembaruan',
    includes: [
      'Satu publikasi awal',
      '10 pembaruan dalam 12 bulan',
      'Penanganan penolakan',
      'Pemeriksaan kepatuhan tiap pembaruan',
    ],
    durationText: 'Lama tinjauan ditentukan Google',
    priceMinIdr: 850_000,
    priceMaxIdr: 850_000,
    sortOrder: 4,
    status: 'published',
  },
  {
    serviceSlug: 'joki-koding',
    slug: 'perbaikan-cepat',
    name: 'Perbaikan Cepat',
    audience: 'Pemilik proyek dengan satu bug yang menghambat',
    outcome: 'Satu bug diperbaiki dalam batas dua jam kerja',
    includes: ['Satu bug, hingga 2 jam kerja', 'Akses terbatas dan dicabut setelah selesai'],
    priceMinIdr: 150_000,
    sortOrder: 1,
    status: 'published',
  },
  {
    serviceSlug: 'joki-koding',
    slug: 'fitur',
    name: 'Fitur',
    audience: 'Pemilik proyek yang butuh satu fitur baru',
    outcome: 'Satu fitur dengan kriteria selesai tertulis',
    includes: [
      'Satu fitur',
      'Kriteria selesai tertulis',
      'Akses terbatas dan dicabut setelah selesai',
    ],
    priceMinIdr: 400_000,
    sortOrder: 2,
    status: 'published',
  },
  {
    serviceSlug: 'joki-koding',
    slug: 'proyek-kecil',
    name: 'Proyek Kecil',
    audience: 'Pemilik proyek dengan ruang lingkup jelas dan terbatas',
    outcome: 'Proyek kecil dengan harga tetap sesuai ruang lingkup tertulis',
    includes: ['Ruang lingkup tertulis', 'Harga tetap', 'Serah terima kode'],
    priceMinIdr: 1_500_000,
    sortOrder: 3,
    status: 'published',
  },
  {
    serviceSlug: 'joki-koding',
    slug: 'pairing',
    name: 'Pairing',
    audience: 'Pengembang yang ingin dipandu langsung saat mengerjakan proyeknya',
    outcome: 'Sesi pairing programming daring',
    includes: ['Minimum 1 jam', 'Sesi daring'],
    priceMinIdr: 100_000,
    priceUnit: 'per_hour',
    sortOrder: 4,
    status: 'published',
  },
  {
    serviceSlug: 'joki-koding',
    slug: 'konsultasi',
    name: 'Konsultasi',
    audience: 'Pemilik proyek yang butuh arahan teknis',
    outcome: 'Konsultasi teknis daring',
    includes: ['Sesi 30 menit', 'Sesi daring'],
    priceMinIdr: 75_000,
    priceUnit: 'per_30_minutes',
    sortOrder: 5,
    status: 'published',
  },
];

const generalFaqs: FaqSeed[] = [
  {
    slug: 'biaya-website',
    groupLabel: 'Biaya',
    question: 'Berapa biaya membuat website?',
    answer:
      'Landing page mulai Rp 750.000, profil usaha mulai Rp 3.000.000. Harga akhir ditulis setelah ruang lingkup disepakati.',
    sortOrder: 1,
  },
  {
    slug: 'yang-tidak-termasuk',
    groupLabel: 'Biaya',
    question: 'Apa yang tidak termasuk dalam harga?',
    answer: 'Biaya domain dan hosting, foto produk, iklan berbayar, dan jaminan peringkat Google.',
    sortOrder: 2,
  },
  {
    slug: 'lama-pengerjaan',
    groupLabel: 'Pengerjaan',
    question: 'Berapa lama pengerjaannya?',
    answer:
      'Landing page sekitar 5 sampai 10 hari kerja. Waktu sebenarnya bergantung pada kecepatan Anda mengirim isi website.',
    sortOrder: 3,
  },
  {
    slug: 'domain-hosting',
    groupLabel: 'Kepemilikan dan batasan',
    question: 'Domain dan hosting atas nama siapa?',
    answer: 'Atas nama Anda. Kami membantu menyiapkannya, lalu menyerahkan aksesnya.',
    sortOrder: 4,
  },
  {
    slug: 'lolos-play-store',
    groupLabel: 'Kepemilikan dan batasan',
    question: 'Apakah aplikasi saya pasti lolos Play Store?',
    answer:
      'Tidak ada yang bisa menjamin. Google yang memutuskan. Kami memeriksa kelengkapan dan menangani revisi sesuai paket.',
    sortOrder: 5,
  },
  {
    slug: 'tugas-kuliah',
    groupLabel: 'Kepemilikan dan batasan',
    question: 'Bisakah mengerjakan tugas kuliah atau skripsi?',
    answer: 'Tidak. Kami hanya mengerjakan proyek pribadi dan bisnis.',
    sortOrder: 6,
  },
  {
    slug: 'cara-pembayaran',
    groupLabel: 'Biaya',
    question: 'Bagaimana pembayarannya?',
    answer: 'Uang muka dulu, sisanya saat serah terima. Rinciannya tertulis di estimasi.',
    sortOrder: 7,
  },
  {
    slug: 'revisi',
    groupLabel: 'Pengerjaan',
    question: 'Bagaimana jika saya ingin revisi?',
    answer:
      'Setiap paket memuat jumlah putaran revisi. Perubahan di luar kesepakatan dihitung terpisah dengan estimasi tertulis.',
    sortOrder: 8,
  },
];

export const faqSeeds: FaqSeed[] = [
  ...generalFaqs,
  ...Object.entries(serviceContent).flatMap(([serviceSlug, { faqs: items }]) =>
    items.map((item, index) => ({ ...item, serviceSlug, sortOrder: index + 1 })),
  ),
].map((faq) => ({ ...faq, status: 'published' }));

const PERMISSION_NOTE =
  'Pemilik mengizinkan pembuatan studi kasus pada percakapan Fase 1 (2026-10-26). Izin tertulis klien belum diverifikasi dan kepemilikan proyek belum diketahui.';
const PERMISSION_RECORDED_AT = new Date('2026-10-26T00:00:00.000Z');

export const portfolioSeeds: PortfolioSeed[] = [
  {
    slug: 'media-pembelajaran-jarkom',
    title: 'Media Pembelajaran Jarkom',
    categoryLabel: 'Aplikasi Android',
    serviceCategory: 'aplikasi_android',
    summary:
      'Platform pembelajaran jaringan komputer dan internet di Android dengan materi interaktif, visualisasi perangkat 3D, simulasi topologi, dan evaluasi belajar terstruktur.',
    techStack: ['Flutter', 'Dart', 'Firebase Auth'],
    sourceUrl: 'https://wahyuandikaputra.my.id/work/media-pembelajaran-jarkom/',
    publicationPermission: 'owner_confirmed',
    permissionRecordedAt: PERMISSION_RECORDED_AT,
    permissionNote: PERMISSION_NOTE,
    sortOrder: 1,
  },
  {
    slug: 'fake-gps',
    title: 'Fake GPS',
    categoryLabel: 'Aplikasi Android',
    serviceCategory: 'aplikasi_android',
    summary:
      'Aplikasi Android untuk pengujian dan pengembangan GPS dengan clean architecture dan native Kotlin, dilengkapi simulasi rute, pengujian geofence, dan keamanan biometrik.',
    techStack: ['Flutter', 'Dart', 'Kotlin'],
    sourceUrl: 'https://wahyuandikaputra.my.id/work/fakegps/',
    publicationPermission: 'owner_confirmed',
    permissionRecordedAt: PERMISSION_RECORDED_AT,
    permissionNote: PERMISSION_NOTE,
    sortOrder: 2,
  },
  {
    slug: 'akademi-crypto',
    title: 'Akademi Crypto',
    categoryLabel: 'Platform Web dan Blockchain',
    serviceCategory: 'website',
    summary:
      'Platform edukasi cryptocurrency dan blockchain dengan modul kursus terstruktur, video materi, pelacak progres belajar, sertifikat kelulusan, dan administrasi terpusat.',
    techStack: ['Express.js', 'MongoDB', 'Blockchain'],
    sourceUrl: 'https://wahyuandikaputra.my.id/work/akademi-crypto/',
    publicationPermission: 'owner_confirmed',
    permissionRecordedAt: PERMISSION_RECORDED_AT,
    permissionNote: PERMISSION_NOTE,
    sortOrder: 3,
  },
];

export const settingSeeds = [
  {
    key: 'contact',
    value: {
      whatsapp: '+6287730139582',
      email: 'wahyuandikaputra.co.id@gmail.com',
      domicile: 'Wonosobo, Jawa Tengah',
      serviceArea: 'Seluruh Indonesia (daring)',
    },
  },
  {
    key: 'brand',
    value: { name: 'Andika Putra Dev', owner: 'Wahyu Andika Putra', logo: '/brand/logo-ap.svg' },
  },
] as const;
