import type { ServiceCategory } from '@/features/content/entities';

interface FinderNeed {
  id: string;
  label: string;
  category: ServiceCategory;
  notReady: string;
  purposes: readonly { id: string; label: string; packageSlug: string }[];
}

export const finderNeeds: readonly FinderNeed[] = [
  {
    id: 'website',
    label: 'Website',
    category: 'website',
    notReady: 'Teks halaman dapat kami tuliskan sebagai tambahan.',
    purposes: [
      { id: 'profil', label: 'Memperkenalkan usaha', packageSlug: 'profil-usaha' },
      { id: 'jualan', label: 'Menjual produk', packageSlug: 'toko-katalog' },
      { id: 'sekolah', label: 'Pendaftaran sekolah', packageSlug: 'sekolah' },
      { id: 'sistem', label: 'Sistem atau dasbor', packageSlug: 'sistem-kustom' },
    ],
  },
  {
    id: 'aplikasi',
    label: 'Aplikasi Android',
    category: 'aplikasi_android',
    notReady: 'Kami kirimkan daftar materi yang perlu disiapkan bersama estimasi.',
    purposes: [
      { id: 'konversi', label: 'Dari website saya', packageSlug: 'konversi-website' },
      { id: 'bisnis', label: 'Aplikasi bisnis', packageSlug: 'aplikasi-bisnis' },
      { id: 'sekolah', label: 'Aplikasi sekolah', packageSlug: 'aplikasi-sekolah' },
      { id: 'belajar', label: 'Media pembelajaran', packageSlug: 'media-pembelajaran' },
    ],
  },
  {
    id: 'play-store',
    label: 'Terbit di Play Store',
    category: 'upload_play_store',
    notReady: 'Daftar berkas yang diperlukan ada di halaman layanan.',
    purposes: [
      { id: 'pertama', label: 'Baru pertama terbit', packageSlug: 'basic' },
      {
        id: 'pembaruan',
        label: 'Sudah terbit dan butuh pembaruan',
        packageSlug: 'standard',
      },
    ],
  },
  {
    id: 'koding',
    label: 'Bantuan koding',
    category: 'joki_koding',
    notReady: 'Mulai dari penjelasan masalah; kriteria selesai kita tulis bersama.',
    purposes: [
      { id: 'perbaikan', label: 'Perbaikan', packageSlug: 'perbaikan-cepat' },
      { id: 'fitur', label: 'Fitur baru', packageSlug: 'fitur' },
      { id: 'proyek', label: 'Proyek kecil', packageSlug: 'proyek-kecil' },
      { id: 'pairing', label: 'Pairing', packageSlug: 'pairing' },
    ],
  },
];
