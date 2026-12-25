import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { isStaticPublicPath, parseDetailPath } from '@/lib/routes';

const legacyPages = [
  '/',
  '/tentang',
  '/layanan',
  '/layanan/pembuatan-website',
  '/layanan/pembuatan-aplikasi',
  '/layanan/upload-play-store',
  '/layanan/keamanan-siber',
  '/layanan/web3-blockchain',
  '/kontak',
  '/kebijakan-privasi',
  '/hwpos',
  '/blog',
  '/blog/cara-membuat-website-pendaftaran-online',
  '/blog/core-web-vitals-inp-nextjs-optimasi-performa-seo',
  '/blog/jasa-upload-aplikasi-ke-play-store',
  '/blog/kepatuhan-uu-pdp-bagi-pengembang-kontrol-teknis',
];

const redirects = new Map(
  readFileSync('docs/phase3/redirect-situs-lama.csv', 'utf8')
    .trim()
    .split('\n')
    .slice(1)
    .map((line) => {
      const [from = '', to = ''] = line.split(',');
      return [from, to] as const;
    }),
);

const plannedPages = ['tentang', 'kebijakan-privasi', 'syarat-layanan', 'pernyataan-aksesibilitas'];

const isKnownPage = (path: string) => {
  const target = parseDetailPath(path);
  return (
    isStaticPublicPath(path) ||
    (target !== undefined && (target.entity !== 'page' || plannedPages.includes(target.slug)))
  );
};

describe('peta halaman situs lama', () => {
  it.each(legacyPages)('%s punya tujuan di situs baru', (path) => {
    expect(isKnownPage(redirects.get(path) ?? path)).toBe(true);
  });

  it('tidak mengalihkan alamat yang tetap dipakai', () => {
    expect([...redirects.keys()].filter(isKnownPage)).toEqual([]);
    expect(redirects.has('/hwpos')).toBe(false);
  });
});
