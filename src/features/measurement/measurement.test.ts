import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { measuredPage, templateLabel, templates } from './domain/templates';
import { formatVital, rateVital } from './domain/vitals';
import { eventLabels, eventNames } from './model';
import { eventSchema, vitalsSchema } from './schemas';

const listed = new Set(['/', '/harga', '/jasa/pembuatan-website', '/blog/panduan', '/tentang']);

describe('halaman yang diukur', () => {
  it.each([
    ['/', { path: '/', template: '/', service: null }],
    [
      '/jasa/pembuatan-website',
      {
        path: '/jasa/pembuatan-website',
        template: '/jasa/[slug]',
        service: 'pembuatan-website',
      },
    ],
    ['/tentang', { path: '/tentang', template: '/[slug]', service: null }],
    ['/blog/panduan', { path: '/blog/panduan', template: '/blog/[slug]', service: null }],
    [
      '/blog/tag/apa-saja',
      { path: '/blog/tag/[slug]', template: '/blog/tag/[slug]', service: null },
    ],
    [
      '/blog/kategori/x/halaman/12',
      {
        path: '/blog/kategori/[slug]/halaman/[nomor]',
        template: '/blog/kategori/[slug]/halaman/[nomor]',
        service: null,
      },
    ],
  ])('mengenali %s', (path, page) => {
    expect(measuredPage(path, listed)).toEqual(page);
  });

  it.each([
    '/admin',
    '/jasa/tidak-ada',
    '/blog/halaman/0',
    '/blog/halaman/99999',
    '/harga?nama=Sari',
    '/harga/',
    '/JASA',
    '/a/b/c/d',
    'harga',
  ])('menolak %s', (path) => {
    expect(measuredPage(path, listed)).toBeNull();
  });

  it('memuat setiap templat halaman publik beserta labelnya', () => {
    const root = join(import.meta.dirname, '../../app');
    const files = ['(public)', '(contact)'].flatMap((group) =>
      readdirSync(join(root, group), { recursive: true, encoding: 'utf8' }),
    );
    const pages = files
      .filter((file) => /(^|[\\/])page\.tsx$/.test(file))
      .map((file) => `/${file.split(/[\\/]/).slice(0, -1).join('/')}`)
      .filter((path) => path !== '/portofolio/saring/[layanan]')
      .map((path) => (/^\/\[[^\]]+\]$/.test(path) ? '/[slug]' : path));
    expect(templates.map(({ template }) => template).sort()).toEqual([...pages].sort());
    expect(templateLabel('/harga')).toBe('Harga');
    expect(templateLabel('/lama')).toBe('/lama');
  });
});

describe('peringkat vitals', () => {
  it.each([
    ['LCP', 2500, 'good'],
    ['LCP', 2501, 'needs_improvement'],
    ['LCP', 4001, 'poor'],
    ['INP', 200, 'good'],
    ['INP', 500, 'needs_improvement'],
    ['CLS', 0.1, 'good'],
    ['CLS', 0.26, 'poor'],
  ] as const)('%s %d adalah %s', (metric, value, rating) => {
    expect(rateVital(metric, value)).toBe(rating);
  });

  it('menulis nilai dengan satuan yang sesuai', () => {
    expect(formatVital('LCP', 1834.6)).toBe('1.835 ms');
    expect(formatVital('CLS', 0.0412)).toBe('0,041');
  });
});

describe('isi kiriman', () => {
  const event = {
    event: 'wa_click',
    path: '/harga',
    service: null,
    source: null,
    device: 'mobile',
  };

  it('memberi label pada setiap kejadian', () => {
    expect(Object.keys(eventLabels).sort()).toEqual([...eventNames].sort());
    expect(eventSchema.safeParse(event).success).toBe(true);
  });

  it.each([
    { ...event, event: 'page_view' },
    { ...event, email: 'sari@contoh.com' },
    { ...event, service: 'Bukan Slug' },
    { ...event, device: 'iPhone 17' },
    { ...event, source: 'a'.repeat(65) },
    { ...event, path: 'https://lain.invalid/' },
    null,
  ])('menolak kejadian %j', (value) => {
    expect(eventSchema.safeParse(value).success).toBe(false);
  });

  it('menolak vitals yang kosong, ganda, atau di luar batas', () => {
    const sample = { metric: 'LCP', value: 1200 };
    const parse = (samples: unknown[]) => vitalsSchema.safeParse({ path: '/', samples }).success;
    expect(parse([sample, { metric: 'CLS', value: 0 }])).toBe(true);
    expect(parse([])).toBe(false);
    expect(parse([sample, sample])).toBe(false);
    expect(parse([{ metric: 'LCP', value: -1 }])).toBe(false);
    expect(parse([{ metric: 'LCP', value: Number.POSITIVE_INFINITY }])).toBe(false);
    expect(parse([{ metric: 'FCP', value: 1 }])).toBe(false);
  });
});
