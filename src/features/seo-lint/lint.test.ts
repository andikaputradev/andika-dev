import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { richTextDoc } from '@/features/content/rich-text/arbitraries.fixture';
import { richTextSchema } from '@/features/content/rich-text/schema';
import type { BlockNode, RichTextDoc } from '@/features/content/rich-text/types';
import { contentEntities } from '@/lib/routes';
import { genericAnchors, seoThresholds } from './config';
import {
  averageSentenceLength,
  lintContent,
  lintRules,
  type LintDocument,
  type LintFacts,
} from './lint';

const sentence = 'Setiap halaman perlu ringkas agar pengunjung cepat memahami isi. ';

function link(text: string, href: string): BlockNode {
  return {
    type: 'paragraph',
    content: [{ type: 'text', text, marks: [{ type: 'link', attrs: { href } }] }],
  };
}

function heading(level: 2 | 3 | 4, text: string): BlockNode {
  return { type: 'heading', attrs: { level }, content: [{ type: 'text', text }] };
}

function image(alt: string): BlockNode {
  return { type: 'image', attrs: { mediaId: crypto.randomUUID(), alt, caption: null } };
}

function body(...extra: BlockNode[]): RichTextDoc {
  return {
    type: 'doc',
    content: [
      heading(2, 'Mulai'),
      { type: 'paragraph', content: [{ type: 'text', text: sentence.repeat(70) }] },
      link('daftar harga layanan', '/harga'),
      ...extra,
    ],
  };
}

const good: LintDocument = {
  entity: 'article',
  title: 'Cara memilih domain',
  slug: 'cara-memilih-domain',
  seoTitle: 'a'.repeat(seoThresholds.title.min),
  seoDescription: 'b'.repeat(seoThresholds.description.min),
  canonicalUrl: 'https://andikadev.test/blog/cara-memilih-domain',
  hasOgImage: true,
  excerpt: 'Panduan singkat.',
  images: [{ field: 'coverMediaId', alt: 'Papan nama domain', decorative: false }],
  body: body(image('Diagram alur')),
};
const facts: LintFacts = {
  siteHost: 'andikadev.test',
  brokenLinks: [],
  duplicateTitle: false,
  duplicateSlug: false,
};

const failing: Record<string, { document?: Partial<LintDocument>; facts?: Partial<LintFacts> }> = {
  'judul-kosong': { document: { seoTitle: '  ' } },
  'deskripsi-kosong': { document: { seoDescription: null } },
  'alt-hilang': { document: { images: [{ field: 'coverMediaId', alt: null, decorative: false }] } },
  'tautan-rusak': { facts: { brokenLinks: ['/jasa/tidak-ada'] } },
  'slug-tidak-valid': { document: { slug: 'Slug Salah' } },
  'canonical-tidak-valid': { document: { canonicalUrl: 'https://lain.example/a' } },
  'judul-panjang': { document: { seoTitle: 'a'.repeat(seoThresholds.title.max + 1) } },
  'deskripsi-panjang': {
    document: { seoDescription: 'b'.repeat(seoThresholds.description.min - 1) },
  },
  'loncatan-heading': { document: { body: body(heading(4, 'Melompat')) } },
  'jangkar-generik': { document: { body: body(link(' Klik di sini ', '/jasa')) } },
  'alt-panjang': { document: { body: body(image('a'.repeat(seoThresholds.altMax + 1))) } },
  'kalimat-panjang': {
    document: {
      body: body({
        type: 'paragraph',
        content: [{ type: 'text', text: 'kata '.repeat(2000) }],
      }),
    },
  },
  'judul-duplikat': { facts: { duplicateTitle: true } },
  'slug-duplikat': { facts: { duplicateSlug: true } },
  'artikel-pendek': {
    document: { body: { type: 'doc', content: [link('daftar harga', '/harga')] } },
  },
  'tanpa-og': { document: { hasOgImage: false } },
  'kutipan-kosong': { document: { excerpt: '' } },
  'tanpa-tautan-internal': {
    document: {
      body: {
        type: 'doc',
        content: [{ type: 'paragraph', content: [{ type: 'text', text: sentence.repeat(80) }] }],
      },
    },
  },
};

describe('lint SEO', () => {
  it('meluluskan dokumen baik pada setiap aturan', () => {
    expect(lintContent(good, facts)).toEqual([]);
  });

  it('punya kasus gagal untuk setiap aturan', () => {
    expect(Object.keys(failing).sort()).toEqual(lintRules.map((rule) => rule.id).sort());
  });

  it.each(Object.entries(failing))('mendeteksi %s', (id, patch) => {
    const issues = lintContent({ ...good, ...patch.document }, { ...facts, ...patch.facts });
    expect(issues.map((issue) => issue.id)).toEqual([id]);
    expect(issues[0]?.level).toBe(lintRules.find((rule) => rule.id === id)?.level);
  });

  it('menerima gambar dekoratif tanpa alt dan canonical kosong', () => {
    const document = {
      ...good,
      canonicalUrl: null,
      images: [{ field: 'coverMediaId', alt: null, decorative: true }],
    };
    expect(lintContent(document, facts)).toEqual([]);
  });

  it('tidak melempar pada dokumen sembarang', () => {
    const nullable = fc.option(fc.string({ unit: 'grapheme' }));
    fc.assert(
      fc.property(
        fc.record({
          entity: fc.constantFrom(...contentEntities),
          title: fc.string(),
          slug: fc.string(),
          seoTitle: nullable,
          seoDescription: nullable,
          canonicalUrl: nullable,
          hasOgImage: fc.boolean(),
          excerpt: nullable,
          images: fc.array(
            fc.record({ field: fc.string(), alt: nullable, decorative: fc.boolean() }),
            { maxLength: 4 },
          ),
          body: fc.option(richTextDoc.map((doc) => richTextSchema('full').parse(doc))),
        }),
        (document) => {
          for (const issue of lintContent(document, facts)) {
            expect(issue.message.length).toBeGreaterThan(0);
          }
        },
      ),
      { numRuns: 80 },
    );
  });

  it('menghitung rata-rata kalimat tanpa terkecoh angka desimal', () => {
    expect(averageSentenceLength('Harga 1.500 rupiah. Selesai!')).toBe(2);
    expect(averageSentenceLength('')).toBe(0);
    expect(genericAnchors.every((anchor) => anchor === anchor.toLowerCase())).toBe(true);
  });
});
