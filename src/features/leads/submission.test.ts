import { describe, expect, it } from 'vitest';
import {
  consentText,
  consentVersion,
  leadFieldLabels,
  OTHER_NEED,
  type LeadNeed,
} from './form-model';
import { sourceValue } from '@/lib/traffic-source';
import { needQuerySchema, parseSubmission } from './submission';

const needs: LeadNeed[] = [
  {
    slug: 'pembuatan-website',
    label: 'Pembuatan website',
    category: 'website',
    packages: [{ slug: 'profil', name: 'Profil' }],
  },
  { slug: 'joki-koding', label: 'Bantuan koding', category: 'joki_koding', packages: [] },
];

const valid = {
  nama: 'Sari Dewi',
  saluran: 'whatsapp',
  whatsapp: '0812-3456-7890',
  kebutuhan: 'pembuatan-website',
  paket: 'profil',
  pesan: 'Butuh situs untuk toko roti.',
  persetujuan: 'ya',
  utm_source: 'Google',
  utm_medium: 'cpc',
  utm_campaign: '<script>',
};

describe('isian formulir kontak', () => {
  it('menormalkan kontak, layanan, paket, dan sumber kunjungan', () => {
    expect(parseSubmission(valid, needs)).toEqual({
      ok: true,
      value: {
        name: 'Sari Dewi',
        whatsapp: '6281234567890',
        email: null,
        serviceCategory: 'website',
        packageSlug: 'profil',
        purposeStatement: null,
        message: 'Butuh situs untuk toko roti.',
        utmSource: 'google',
        utmMedium: 'cpc',
        utmCampaign: null,
      },
    });
  });

  it('memakai email bila dipilih dan mengabaikan nomor yang ikut terkirim', () => {
    const parsed = parseSubmission(
      { ...valid, saluran: 'email', email: ' Sari@Contoh.com ', kebutuhan: OTHER_NEED, paket: '' },
      needs,
    );
    expect(parsed).toMatchObject({
      ok: true,
      value: { email: 'sari@contoh.com', whatsapp: null, serviceCategory: null, packageSlug: null },
    });
  });

  it('melaporkan semua isian yang salah sekaligus dengan satu pesan per isian', () => {
    const parsed = parseSubmission({}, needs);
    expect(parsed).toEqual({
      ok: false,
      fieldErrors: {
        nama: 'tulis nama Anda',
        saluran: 'pilih WhatsApp atau email',
        whatsapp: 'isi nomor WhatsApp Anda',
        kebutuhan: 'pilih kebutuhan Anda',
        pesan: 'tulis pesan Anda',
        persetujuan: 'centang persetujuan sebelum mengirim',
      },
    });
  });

  it.each([
    [{ whatsapp: '+1 555 0100' }, 'whatsapp'],
    [{ saluran: 'email', email: 'bukan-email' }, 'email'],
    [{ kebutuhan: 'layanan-karangan' }, 'kebutuhan'],
    [{ paket: 'paket-layanan-lain' }, 'paket'],
    [{ kebutuhan: OTHER_NEED }, 'paket'],
    [{ kebutuhan: 'joki-koding', paket: '' }, 'tujuan'],
    [{ pesan: 'a'.repeat(2001) }, 'pesan'],
    [{ persetujuan: 'tidak' }, 'persetujuan'],
  ])('menolak %j pada isian %s', (change, field) => {
    const parsed = parseSubmission({ ...valid, ...change }, needs);
    expect(parsed.ok).toBe(false);
    if (!parsed.ok) expect(Object.keys(parsed.fieldErrors)).toContain(field);
  });

  it('meminta tujuan pemakaian untuk bantuan koding', () => {
    const parsed = parseSubmission(
      {
        ...valid,
        kebutuhan: 'joki-koding',
        paket: '',
        tujuan: 'Merapikan aplikasi kasir milik sendiri',
      },
      needs,
    );
    expect(parsed).toMatchObject({
      ok: true,
      value: { purposeStatement: 'Merapikan aplikasi kasir milik sendiri' },
    });
  });

  it('membersihkan sumber kunjungan dan parameter pilihan awal', () => {
    expect(sourceValue(' Instagram ')).toBe('instagram');
    expect(sourceValue('a'.repeat(65))).toBeNull();
    expect(sourceValue('surel@contoh.com')).toBeNull();
    expect(sourceValue(undefined)).toBeNull();
    expect(needQuerySchema.parse({ layanan: 'joki-koding', paket: '../x' })).toEqual({
      layanan: 'joki-koding',
      paket: undefined,
    });
    expect(needQuerySchema.parse({ layanan: ['a', 'b'] })).toEqual({ layanan: undefined });
  });
});

describe('teks persetujuan', () => {
  it('mengharuskan versi baru setiap kali teksnya berubah', () => {
    expect([consentVersion(3), consentText, leadFieldLabels.persetujuan]).toEqual([
      'formulir-1/kebijakan-3',
      {
        before:
          'Saya setuju data pada formulir ini dipakai untuk membalas pesan saya dan menyusun estimasi, sesuai',
        link: 'Kebijakan Privasi',
      },
      'Persetujuan',
    ]);
  });
});
