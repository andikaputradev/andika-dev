import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import {
  contentEntities,
  isStaticPublicPath,
  parseDetailPath,
  publicPathFor,
  staticPublicPaths,
} from './routes';
import { slugify, SLUG_MAX, SLUG_PATTERN, withSlugSuffix } from './slug';
import {
  endOfDay,
  formatDate,
  formatDateTime,
  fromInputDateTime,
  startOfDay,
  toInputDateTime,
} from './time';
import { cleanPlainText, isHttpsUrl, optionalText, slugField, text } from './validation';

describe('slug', () => {
  it.each([
    ['Café & Résumé 2026!', 'cafe-dan-resume-2026'],
    ['  --Halo__Dunia--  ', 'halo-dunia'],
    ['日本語', ''],
  ])('%s menjadi %j', (input, expected) => {
    expect(slugify(input)).toBe(expected);
  });

  it('selalu sah, idempoten, dan muat saat diberi sufiks', () => {
    fc.assert(
      fc.property(
        fc.string({ unit: 'grapheme', maxLength: 200 }),
        fc.integer({ min: 2, max: 9999 }),
        (input, suffix) => {
          const slug = slugify(input);
          fc.pre(slug !== '');
          expect(slug).toMatch(SLUG_PATTERN);
          expect(slugify(slug)).toBe(slug);
          const next = withSlugSuffix(slug, suffix);
          expect(next).toMatch(SLUG_PATTERN);
          expect(next.length).toBeLessThanOrEqual(SLUG_MAX);
        },
      ),
    );
  });
});

describe('peta rute', () => {
  it('bolak-balik antara entitas dan path', () => {
    for (const entity of contentEntities) {
      const path = publicPathFor(entity, 'contoh-slug');
      if (path !== null) expect(parseDetailPath(path)).toEqual({ entity, slug: 'contoh-slug' });
    }
    expect(publicPathFor('product', 'contoh')).toBeNull();
    expect(parseDetailPath('/produk/contoh')).toBeUndefined();
    expect(parseDetailPath('/blog/a/b')).toBeUndefined();
    expect(publicPathFor('page', 'tentang')).toBe('/tentang');
    expect(parseDetailPath('/tentang')).toEqual({ entity: 'page', slug: 'tentang' });
    for (const path of ['/harga', '/jasa', '/kontak', '/admin', '/api', '/design']) {
      expect(parseDetailPath(path)).toBeUndefined();
    }
    expect(staticPublicPaths.every(isStaticPublicPath)).toBe(true);
  });
});

describe('waktu WIB', () => {
  it('memformat dan membaca waktu lokal tanpa bergantung zona server', () => {
    const value = new Date('2026-12-31T17:30:00.000Z');
    expect(formatDateTime(value)).toBe('1 Jan 2027, 00.30 WIB');
    expect(formatDate(value)).toBe('1 Januari 2027');
    expect(toInputDateTime(value)).toBe('2027-01-01T00:30');
    expect(startOfDay('2027-01-01').toISOString()).toBe('2026-12-31T17:00:00.000Z');
    expect(endOfDay('2027-01-01').toISOString()).toBe('2027-01-01T17:00:00.000Z');
  });

  it('bolak-balik pada ketelitian menit dan menolak tanggal mustahil', () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 3_000_000 }), (minutes) => {
        const value = new Date(Date.UTC(2026, 0, 1) + minutes * 60_000);
        expect(fromInputDateTime(toInputDateTime(value))).toEqual(value);
      }),
    );
    for (const input of ['', '2026-02-30T10:00', '2026-13-01T10:00', '2026-01-01']) {
      expect(fromInputDateTime(input)).toBeNull();
    }
  });
});

describe('validasi teks', () => {
  it('membersihkan karakter kendali dan tanda pisah panjang', () => {
    expect(cleanPlainText(' a\u0000b\r\nc \u2014 d ')).toBe('ab\nc - d');
    expect(text(1, 5).safeParse('   ').success).toBe(false);
    expect(optionalText(5).parse('  ')).toBeNull();
    expect(slugField.safeParse('Tidak Sah').success).toBe(false);
    expect(isHttpsUrl('https://a:b@contoh.test')).toBe(false);
  });
});
