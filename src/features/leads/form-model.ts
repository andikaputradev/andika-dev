import type { ServiceCategory } from '@/features/content/entities';

export const leadChannels = ['whatsapp', 'email'] as const;
export type LeadChannel = (typeof leadChannels)[number];

export const leadLimits = {
  name: { min: 2, max: 120 },
  message: { min: 5, max: 2000 },
  purpose: { min: 10, max: 500 },
} as const;

export const OTHER_NEED = 'lainnya';
export const TRAP_FIELD = 'situs_web';

const CONSENT_TEXT_VERSION = 'formulir-1';

export const consentText = {
  before:
    'Saya setuju data pada formulir ini dipakai untuk membalas pesan saya dan menyusun estimasi, sesuai',
  link: 'Kebijakan Privasi',
} as const;

export function consentVersion(policyVersion: number): string {
  return `${CONSENT_TEXT_VERSION}/kebijakan-${policyVersion}`;
}

export interface LeadNeed {
  slug: string;
  label: string;
  category: ServiceCategory;
  packages: readonly { slug: string; name: string }[];
}

export function needsPurpose(category: ServiceCategory | null): boolean {
  return category === 'joki_koding';
}

export const leadFieldLabels = {
  nama: 'Nama',
  saluran: 'Balas lewat',
  whatsapp: 'Nomor WhatsApp',
  email: 'Alamat email',
  kebutuhan: 'Kebutuhan',
  paket: 'Paket',
  tujuan: 'Untuk apa kode ini dipakai?',
  pesan: 'Pesan',
  persetujuan: 'Persetujuan',
} as const;
export type LeadField = keyof typeof leadFieldLabels;

export type LeadFieldErrors = Partial<Record<LeadField, string>>;

export type LeadRejection =
  'invalid' | 'too_fast' | 'stale' | 'challenge' | 'challenge_expired' | 'unavailable';

export type LeadFormState =
  | { status: 'idle' }
  | { status: 'sent' }
  | {
      status: 'rejected';
      reference: string;
      reason: LeadRejection;
      fieldErrors: LeadFieldErrors;
    };

export const rejectionMessages: Record<LeadRejection, string> = {
  invalid: 'Periksa isian berikut, lalu kirim lagi.',
  too_fast: 'Formulir terkirim terlalu cepat. Tunggu beberapa detik, lalu kirim lagi.',
  stale:
    'Formulir ini sudah terlalu lama terbuka. Salin pesan Anda, muat ulang halaman, lalu kirim lagi.',
  challenge:
    'Pemeriksaan bot belum berhasil. Tunggu sampai kotaknya bertanda selesai, lalu kirim lagi.',
  challenge_expired: 'Pemeriksaan bot sudah kedaluwarsa. Pemeriksaan baru dimuat; kirim lagi.',
  unavailable: 'Pesan belum dapat kami terima. Coba lagi nanti.',
};
