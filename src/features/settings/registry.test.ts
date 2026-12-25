import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { isSocialUrl, readSetting, settingDefaults, settingKeys, settingSchemas } from './registry';
import { settingLabels } from './labels';

describe('registri pengaturan', () => {
  it('nilai bawaan lolos skema masing-masing', () => {
    for (const key of settingKeys) {
      expect(settingSchemas[key].safeParse(settingDefaults[key]).success).toBe(true);
      expect(settingLabels[key].length).toBeGreaterThan(0);
    }
  });

  it('kembali ke bawaan bila nilai tersimpan rusak', () => {
    fc.assert(
      fc.property(fc.constantFrom(...settingKeys), fc.anything(), (key, stored) => {
        expect(settingSchemas[key].safeParse(readSetting(key, stored)).success).toBe(true);
      }),
    );
    expect(readSetting('contact', { email: 'bukan-email' })).toEqual(settingDefaults.contact);
  });

  it.each([
    'https://instagram.com/a',
    'https://www.tiktok.com/@a',
    'https://t.me/a',
    'https://github.com/a',
  ])('menerima %s', (url) => {
    expect(isSocialUrl(url)).toBe(true);
  });

  it.each([
    'http://instagram.com/a',
    'https://instagram.com.jahat.example',
    'https://instagram.com@jahat.example',
    'https://instagram.com:8443/',
    'javascript:alert(1)',
    'instagram.com/a',
  ])('menolak %s', (url) => {
    expect(isSocialUrl(url)).toBe(false);
  });

  it('menolak kunci templat ganda', () => {
    const item = {
      key: 'umum',
      label: 'Umum',
      serviceCategory: null,
      message: 'Halo, saya tertarik.',
    };
    const parsed = settingSchemas.whatsapp_templates.safeParse({ items: [item, item] });
    expect(parsed.error?.issues[0]?.path).toEqual(['items', 1, 'key']);
  });

  it('mengunci ProfessionalService pada usaha yang menampilkan alamat', () => {
    const base = settingDefaults.publication;
    const parse = (patch: object) =>
      settingSchemas.publication.safeParse({ ...base, ...patch }).success;
    expect(parse({})).toBe(true);
    expect(parse({ businessSchemaType: 'ProfessionalService' })).toBe(false);
    expect(parse({ businessSchemaType: 'ProfessionalService', publicAddressVisible: true })).toBe(
      true,
    );
    expect(parse({ portfolioMinProjects: 0 })).toBe(false);
    expect(parse({ testimonialsMinItems: 2.5 })).toBe(false);
  });
});
