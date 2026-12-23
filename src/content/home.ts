import type { ServiceCategory } from '@/features/content/entities';

export const homeCopy = {
  title: 'Website dan aplikasi Android, dirakit sesuai kebutuhan Anda.',
  seo: {
    title: 'Andika Putra Dev: Jasa Website dan Aplikasi Android',
    description:
      'Website dan aplikasi Android dirakit sesuai kebutuhan usaha. Lihat kisaran biaya, lalu mulai lewat WhatsApp. Harga akhir tertulis sebelum uang muka.',
  },
  intro: 'Pasang modul yang Anda perlukan, lihat kisaran biayanya, lalu mulai lewat WhatsApp.',
  promise: 'Harga akhir tertulis sebelum uang muka.',
  toolboard: 'Apa yang Anda butuhkan?',
  process: {
    title: 'Lima langkah dari pesan pertama sampai serah terima',
    intro: 'Urutannya sama untuk setiap pekerjaan, kecil atau besar.',
  },
  finder: {
    title: 'Tiga pertanyaan, satu nota estimasi',
    intro:
      'Jawab tiga pertanyaan, lalu terima paket yang cocok, kisaran harga, dan ringkasan siap kirim ke WhatsApp.',
  },
  faq: 'Yang sering ditanyakan',
  closing: {
    title: 'Punya kebutuhan? Ceritakan lewat WhatsApp.',
    detail: 'Anda menerima estimasi tertulis sebelum memutuskan apa pun.',
  },
} as const;

export const toolboardCopy: Partial<Record<ServiceCategory, { title: string; detail: string }>> = {
  website: {
    title: 'Saya butuh website',
    detail: 'Untuk memperkenalkan usaha, berjualan, atau menerima pendaftaran sekolah.',
  },
  aplikasi_android: {
    title: 'Saya butuh aplikasi Android',
    detail: 'Aplikasi bisnis, aplikasi sekolah, atau aplikasi dari website yang sudah ada.',
  },
  upload_play_store: {
    title: 'Aplikasi saya mau terbit di Play Store',
    detail:
      'Kami mengirim dan mengajukan aplikasi Anda ke Play Console. Lama tinjauan ditentukan Google.',
  },
  joki_koding: {
    title: 'Saya butuh bantuan koding',
    detail:
      'Perbaiki bug, tambah fitur, atau berpasangan dengan programmer untuk proyek pribadi dan bisnis.',
  },
};
