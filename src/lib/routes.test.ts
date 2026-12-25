import { describe, expect, it } from 'vitest';
import { needsFullLoad } from './routes';

describe('needsFullLoad', () => {
  it.each(['/kontak', '/kontak?layanan=pembuatan-website', '/kontak#formulir'])(
    'memuat penuh %s karena CSP-nya berbeda',
    (href) => {
      expect(needsFullLoad(href)).toBe(true);
    },
  );

  it('memuat penuh portofolio tersaring karena server menulis ulang alamatnya', () => {
    expect(needsFullLoad('/portofolio?layanan=pembuatan-website')).toBe(true);
  });

  it.each(['/', '/portofolio', '/portofolio#daftar', '/portofolio/contoh', '/kontak/terima-kasih'])(
    'membiarkan %s berpindah di klien',
    (href) => {
      expect(needsFullLoad(href)).toBe(false);
    },
  );
});
