export const pricingCopy = {
  title: 'Harga Website, Aplikasi Android, dan Layanan Koding',
  intro:
    'Semua angka adalah harga mulai dari dan kisaran. Harga akhir ditulis setelah ruang lingkup disepakati.',
  seo: {
    title: 'Harga Website dan Aplikasi Android | Andika Putra Dev',
    description:
      'Harga mulai dari dan kisaran untuk website, aplikasi Android, upload Play Store, dan bantuan koding. Harga akhir tertulis setelah ruang lingkup disepakati.',
  },
} as const;

export const costFactors = [
  {
    title: 'Jumlah halaman dan fitur',
    detail:
      'Kisaran bawah untuk lingkup paling sederhana pada paket itu. Halaman, formulir, dan panel admin tambahan menggeser harga ke atas.',
  },
  {
    title: 'Kesiapan isi',
    detail:
      'Teks, foto, dan logo yang sudah siap mempersingkat pengerjaan. Penulisan naskah dihitung terpisah.',
  },
  {
    title: 'Sambungan ke layanan lain',
    detail: 'Pembayaran, peta, atau sistem yang sudah Anda pakai membutuhkan integrasi dan uji.',
  },
] as const;

export const excludedCosts = [
  'Domain dan hosting dibayar langsung ke penyedianya, atas nama Anda.',
  'Akun pengembang, iklan, dan foto produk tidak termasuk dalam harga paket.',
  'Peringkat di Google dan hasil tinjauan Play Store tidak dapat dijanjikan oleh siapa pun.',
] as const;
