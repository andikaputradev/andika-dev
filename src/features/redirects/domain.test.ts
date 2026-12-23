import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import {
  analyzeChain,
  isReserved,
  MAX_CSV_ROWS,
  normalizeFromPath,
  normalizeToPath,
  parseCode,
  parseRedirectCsv,
} from './domain';

describe('normalisasi asal', () => {
  it.each([
    ['/Layanan/', '/layanan'],
    ['layanan', '/layanan'],
    ['https://andikadev.com/Blog/Judul?utm=1#x', '/blog/judul'],
    ['/a//b///c/', '/a/b/c'],
    ['/caf%C3%A9', '/café'],
  ])('%s menjadi %s', (input, path) => {
    expect(normalizeFromPath(input)).toEqual({ ok: true, path });
  });

  it.each([
    '/',
    '',
    '?x=1',
    '/admin',
    '/ADMIN/masuk',
    '/api/health',
    '/_next/static',
    '/design',
    '/brand/icon-192.png',
    '/sitemap.xml',
    '/blog/rss.xml',
    '/a/../admin',
    '/a%',
    '/a%2541',
    '/a b',
    '/a<script>',
    `/${'a'.repeat(501)}`,
  ])('menolak %j', (input) => {
    expect(normalizeFromPath(input).ok).toBe(false);
  });

  it('idempoten dan tidak pernah menghasilkan path terpesan', () => {
    fc.assert(
      fc.property(fc.oneof(fc.webPath(), fc.string({ unit: 'grapheme' })), (input) => {
        const first = normalizeFromPath(input);
        fc.pre(first.ok);
        expect(normalizeFromPath(first.path)).toEqual(first);
        expect(isReserved(first.path)).toBe(false);
        expect(first.path).toMatch(/^\/[^/]/);
      }),
    );
  });
});

describe('normalisasi tujuan', () => {
  it.each([
    ['/jasa/', '/jasa'],
    ['/', '/'],
    ['/jasa?x=1#harga', '/jasa?x=1#harga'],
    ['https://wa.me/6281234567890', 'https://wa.me/6281234567890'],
    ['https://github.com/andikaputradev', 'https://github.com/andikaputradev'],
  ])('%s menjadi %s', (input, path) => {
    expect(normalizeToPath(input)).toEqual({ ok: true, path });
  });

  it.each([
    'https://jahat.example/a',
    'https://github.com.jahat.example',
    'https://jahat.example/https://github.com',
    'https://github.com@jahat.example/',
    'https://pengguna@github.com/',
    'https://github.com:8443/',
    'http://github.com/',
    '//jahat.example',
    '/\\jahat.example',
    'javascript:alert(1)',
    '/admin',
    '/a/../b',
    '',
  ])('menolak %j', (input) => {
    expect(normalizeToPath(input).ok).toBe(false);
  });

  it('tidak pernah keluar dari asal situs atau host yang diizinkan', () => {
    const site = 'https://andikadev.test';
    const hosts = [site, 'https://wa.me', 'https://play.google.com', 'https://github.com'];
    fc.assert(
      fc.property(
        fc.oneof(
          fc.webUrl(),
          fc.string().map((tail) => `/${tail}`),
        ),
        (input) => {
          const result = normalizeToPath(input);
          fc.pre(result.ok);
          expect(hosts).toContain(new URL(result.path, site).origin);
        },
      ),
    );
  });
});

describe('analisis rantai', () => {
  it('mendeteksi lingkaran, lompatan, dan tujuan akhir', () => {
    const rules = new Map<string, string | null>([
      ['/b', '/c'],
      ['/c', '/d#x'],
      ['/hilang', null],
    ]);
    expect(analyzeChain({ fromPath: '/a', toPath: '/b' }, rules)).toEqual({
      loop: false,
      hops: ['/b', '/c'],
      finalTarget: '/d#x',
    });
    expect(analyzeChain({ fromPath: '/d', toPath: '/b' }, rules).loop).toBe(true);
    expect(analyzeChain({ fromPath: '/a', toPath: '/a?x=1' }, rules).loop).toBe(true);
    expect(analyzeChain({ fromPath: '/a', toPath: '/hilang' }, rules).finalTarget).toBeNull();
    expect(analyzeChain({ fromPath: '/a', toPath: null }, rules).hops).toEqual([]);
  });

  it('selalu berhenti dan perataan menghasilkan graf tanpa lingkaran', () => {
    const node = fc.integer({ min: 0, max: 8 }).map((value) => `/${value}`);
    fc.assert(
      fc.property(fc.array(fc.tuple(node, node), { maxLength: 40 }), (pairs) => {
        const rules = new Map<string, string | null>();
        for (const [fromPath, toPath] of pairs) {
          if (rules.has(fromPath)) continue;
          const result = analyzeChain({ fromPath, toPath }, rules);
          if (!result.loop) rules.set(fromPath, result.finalTarget);
        }
        for (const [fromPath, toPath] of rules) {
          const others = new Map(rules);
          others.delete(fromPath);
          expect(analyzeChain({ fromPath, toPath }, others).loop).toBe(false);
        }
      }),
    );
  });
});

describe('CSV', () => {
  it('membaca tajuk, pemisah titik koma, kutip, dan baris kosong', () => {
    expect(
      parseRedirectCsv('\uFEFFfrom;to;code\r\n/a;/b;302\r\n\r\n"/c";"/d ""x""";').rows,
    ).toEqual([
      { line: 2, from: '/a', to: '/b', code: '302' },
      { line: 4, from: '/c', to: '/d "x"', code: '301' },
    ]);
    expect(parseRedirectCsv('/a,"/b').errors).toHaveLength(1);
  });

  it('membatasi jumlah baris', () => {
    const source = Array.from({ length: MAX_CSV_ROWS + 1 }, (_, index) => `/a${index},/b`).join(
      '\n',
    );
    const { rows, errors } = parseRedirectCsv(source);
    expect(rows).toHaveLength(MAX_CSV_ROWS);
    expect(errors).toHaveLength(1);
  });

  it('tidak melempar pada teks sembarang', () => {
    fc.assert(
      fc.property(fc.string({ unit: 'binary' }), (source) => {
        expect(Array.isArray(parseRedirectCsv(source).rows)).toBe(true);
      }),
    );
  });

  it('hanya mengenali kode dalam daftar', () => {
    expect(['301', 410, '200', ''].map(parseCode)).toEqual([301, 410, undefined, undefined]);
  });
});
