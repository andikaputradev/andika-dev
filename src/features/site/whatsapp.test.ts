import { describe, expect, it } from 'vitest';
import { settingDefaults } from '@/features/settings/registry';
import {
  packageHref,
  presetHref,
  serviceHref,
  templateHref,
  whatsappHref,
  type ContactSettings,
} from './whatsapp';

const settings: ContactSettings = settingDefaults;

const messageOf = (href: string) => new URL(href).searchParams.get('text');

describe('tautan WhatsApp', () => {
  it('memakai nomor pengaturan dan mengodekan pesan', () => {
    const href = whatsappHref(settings, 'Halo & salam? 100% + #1');
    expect(href).toMatch(/^https:\/\/wa\.me\/6287730139582\?text=/);
    expect(messageOf(href)).toBe('Halo & salam? 100% + #1');
  });

  it('mengikuti nomor yang diubah pemilik', () => {
    const contact = { ...settings.contact, whatsapp: '6281234567890' };
    expect(templateHref({ ...settings, contact }, 'beranda')).toContain('wa.me/6281234567890');
  });

  it('memilih templat halaman lalu kembali ke templat umum', () => {
    expect(messageOf(templateHref(settings, 'harga'))).toContain('sudah melihat daftar harga');
    expect(messageOf(templateHref(settings, 'tidak-ada'))).toContain('ingin bertanya');
    const empty = { ...settings, whatsapp_templates: { items: [] } };
    expect(messageOf(templateHref(empty, 'harga'))).toBe(
      'Halo Andika Putra Dev, saya ingin bertanya.',
    );
  });

  it('mengisi pesan sesuai layanan dan paket', () => {
    expect(
      messageOf(
        serviceHref(settings, { name: 'Upload Play Store', category: 'upload_play_store' }),
      ),
    ).toContain('Aplikasi saya:');
    expect(
      messageOf(serviceHref(settings, { name: 'Tinjauan', category: 'keamanan_siber' })),
    ).toContain('layanan Tinjauan');
    expect(messageOf(packageHref(settings, 'Landing'))).toBe(
      'Halo Andika Putra Dev, saya tertarik dengan paket Landing.',
    );
  });

  it('mengembalikan null untuk preset artikel yang sudah dihapus', () => {
    expect(presetHref(settings, 'tidak-ada')).toBeNull();
    expect(presetHref(settings, 'website')).toContain('wa.me');
  });
});
