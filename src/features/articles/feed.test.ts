import { XMLParser } from 'fast-xml-parser';
import { SyntaxValidator } from 'fast-xml-validator';
import { describe, expect, it } from 'vitest';
import type { ArticleDto } from '@/features/content/dto';
import { articleFeed } from './feed';

const article: ArticleDto = {
  id: '1',
  slug: 'domain',
  path: '/blog/domain',
  title: 'Domain & hosting: "atas nama" siapa? ]]>',
  excerpt: 'Alasan <penting> untuk usaha.',
  type: 'artikel',
  cover: null,
  category: { name: 'Persiapan', path: '/blog/kategori/persiapan' },
  cluster: 'website',
  authorName: 'Wahyu Andika Putra',
  readingMinutes: 3,
  publishedAt: '2026-12-01T03:00:00.000Z',
  updatedAt: '2026-12-02T03:00:00.000Z',
  seo: { title: null, description: null, canonicalUrl: null, noindex: false, image: null },
};

interface Rss {
  rss: {
    '@_version': string;
    channel: {
      link: string;
      language: string;
      'atom:link': { '@_href': string; '@_rel': string };
      item: { link: string; guid: unknown; pubDate: string; title: string }[];
    };
  };
}

describe('articleFeed', () => {
  it('menghasilkan RSS 2.0 yang sah dengan alamat absolut', () => {
    const xml = articleFeed(
      { origin: 'https://andikadev.com', name: 'Andika Putra Dev' },
      { title: 'Panduan', description: 'Uraian umpan.' },
      [article],
    );
    expect(new SyntaxValidator().validate(xml)).toBe(true);
    const parsed = new XMLParser({
      ignoreAttributes: false,
      isArray: (name) => name === 'item',
    }).parse(xml) as Rss;
    const { channel } = parsed.rss;
    expect(parsed.rss['@_version']).toBe('2.0');
    expect(channel).toMatchObject({ link: 'https://andikadev.com/blog', language: 'id' });
    expect(channel['atom:link']).toMatchObject({
      '@_href': 'https://andikadev.com/blog/rss.xml',
      '@_rel': 'self',
    });
    expect(channel.item).toHaveLength(1);
    expect(channel.item[0]).toMatchObject({
      link: 'https://andikadev.com/blog/domain',
      pubDate: 'Tue, 01 Dec 2026 03:00:00 GMT',
    });
    expect(xml).not.toMatch(/[\u2013\u2014]/);
  });
});
