import type { PriceInput } from '@/lib/format';

interface PriceExample {
  readonly id: string;
  readonly name: string;
  readonly price: PriceInput;
}

export const fixtureNotice =
  'Contoh untuk galeri desain. Angka diambil dari tabel penawaran Fase 0 sebagai bahan tata letak; bukan penawaran dan bukan data publik.';

export const priceExamples: readonly PriceExample[] = [
  {
    id: 'landing',
    name: 'Landing',
    price: { minIdr: 750_000, maxIdr: 2_500_000, onRequest: false },
  },
  {
    id: 'profil-usaha',
    name: 'Profil Usaha',
    price: { minIdr: 3_000_000, maxIdr: 8_000_000, onRequest: false },
  },
  {
    id: 'upload-basic',
    name: 'Upload Play Store Basic',
    price: { minIdr: 200_000, maxIdr: 200_000, onRequest: false },
  },
  {
    id: 'sistem-kustom',
    name: 'Sistem Kustom',
    price: { minIdr: 20_000_000, maxIdr: null, onRequest: false },
  },
  {
    id: 'tanpa-harga',
    name: 'Paket tanpa harga tercatat',
    price: { minIdr: null, maxIdr: null, onRequest: true },
  },
];
