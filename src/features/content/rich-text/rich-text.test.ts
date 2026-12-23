import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { richTextDoc } from './arbitraries.fixture';
import { createHeadingIds, deriveContent, suggestExcerpt } from './derive';
import { isInternalPath, isSafeHref } from './links';
import { measureRichText, richTextLimits, richTextSchema } from './schema';
import { docFromText, rewriteInternalLinks } from './transform';
import { emptyDoc, type RichTextDoc } from './types';
import { unsafeHrefs } from './xss-corpus.fixture';

const full = richTextSchema('full');
const limited = richTextSchema('limited');

function paragraph(text: string, marks?: unknown[]) {
  return {
    type: 'doc',
    content: [{ type: 'paragraph', content: [{ type: 'text', text, ...(marks && { marks }) }] }],
  };
}

describe('skema teks kaya', () => {
  it('menghasilkan bentuk kanonik yang stabil', () => {
    fc.assert(
      fc.property(richTextDoc, (doc) => {
        const once = full.parse(doc);
        expect(full.parse(once)).toEqual(once);
        expect(JSON.stringify(once)).not.toMatch(/[\u2013\u2014]/);
      }),
      { numRuns: 150 },
    );
  });

  it('tidak melempar pada masukan sembarang', () => {
    fc.assert(
      fc.property(fc.anything(), (value) => {
        expect(typeof full.safeParse(value).success).toBe('boolean');
      }),
    );
  });

  it('membuang atribut dan bidang yang tidak dikenal', () => {
    const parsed = full.parse({
      type: 'doc',
      onload: 'alert(1)',
      content: [
        {
          type: 'paragraph',
          attrs: { style: 'color:red', class: 'x' },
          content: [
            {
              type: 'text',
              text: 'aman',
              marks: [{ type: 'link', attrs: { href: '/jasa', onclick: 'alert(1)' } }],
            },
          ],
        },
      ],
    });
    expect(parsed).toEqual(paragraph('aman', [{ type: 'link', attrs: { href: '/jasa' } }]));
  });

  it.each(unsafeHrefs)('menolak tautan berbahaya %j', (href) => {
    expect(full.safeParse(paragraph('x', [{ type: 'link', attrs: { href } }])).success).toBe(false);
    expect(
      full.safeParse({
        type: 'doc',
        content: [{ type: 'ctaButton', attrs: { label: 'Klik', target: 'internal', href } }],
      }).success,
    ).toBe(false);
  });

  it.each(['script', 'iframe', 'table', 'html', 'youtube', 'taskList'])(
    'menolak node %s',
    (type) => {
      expect(full.safeParse({ type: 'doc', content: [{ type }] }).success).toBe(false);
    },
  );

  it('menolak H1, gambar beralamat URL, dan tanda gaya bebas', () => {
    const block = (node: object) => full.safeParse({ type: 'doc', content: [node] }).success;
    expect(block({ type: 'heading', attrs: { level: 1 } })).toBe(false);
    expect(block({ type: 'image', attrs: { src: 'https://jahat.example/a.png' } })).toBe(false);
    expect(full.safeParse(paragraph('x', [{ type: 'textStyle' }])).success).toBe(false);
  });

  it('mengganti bahasa kode di luar daftar izin menjadi teks', () => {
    const parsed = full.parse({
      type: 'doc',
      content: [
        {
          type: 'codeBlock',
          attrs: { language: 'brainfuck' },
          content: [{ type: 'text', text: 'a\r\nb' }],
        },
      ],
    });
    expect(parsed.content[0]).toEqual({
      type: 'codeBlock',
      attrs: { language: 'text' },
      content: [{ type: 'text', text: 'a\nb' }],
    });
  });

  it('membatasi profil FAQ pada paragraf, daftar, dan tautan', () => {
    expect(limited.safeParse(paragraph('Jawaban')).success).toBe(true);
    const marked = (mark: unknown) => ({
      type: 'doc',
      content: [{ type: 'paragraph', content: [{ type: 'text', text: 'x', marks: [mark] }] }],
    });
    expect(limited.safeParse(marked({ type: 'link', attrs: { href: '/faq' } })).success).toBe(true);
    expect(limited.safeParse(marked({ type: 'bold' })).success).toBe(false);
    expect(
      limited.safeParse({ type: 'doc', content: [{ type: 'heading', attrs: { level: 2 } }] })
        .success,
    ).toBe(false);
  });

  it('membatasi kedalaman, jumlah bagian, dan panjang', () => {
    let nested: object = { type: 'paragraph' };
    for (let depth = 0; depth <= richTextLimits.maxDepth; depth += 1) {
      nested = { type: 'blockquote', content: [nested] };
    }
    expect(measureRichText({ type: 'doc', content: [nested] })).toBe('isi terlalu bertingkat');
    const many = Array.from({ length: richTextLimits.maxNodes }, () => ({ type: 'paragraph' }));
    expect(measureRichText({ type: 'doc', content: many })).toContain('terlalu banyak');
    expect(measureRichText(paragraph('a'.repeat(richTextLimits.maxText + 1)))).toBe(
      'isi terlalu panjang',
    );
  });
});

describe('tautan', () => {
  it('path internal selalu tetap pada asal yang sama', () => {
    fc.assert(
      fc.property(fc.string({ unit: 'grapheme' }), (tail) => {
        const href = `/${tail}`;
        fc.pre(isInternalPath(href));
        expect(new URL(href, 'https://andikadev.test').origin).toBe('https://andikadev.test');
      }),
    );
  });

  it('tautan aman hanya memakai skema yang diizinkan', () => {
    fc.assert(
      fc.property(fc.oneof(fc.webUrl(), fc.string()), (href) => {
        fc.pre(isSafeHref(href) && !href.startsWith('#'));
        const { protocol } = new URL(href, 'https://andikadev.test');
        expect(['https:', 'mailto:', 'tel:']).toContain(protocol);
      }),
    );
  });
});

describe('turunan isi', () => {
  it('jangkar heading unik dan stabil', () => {
    const next = createHeadingIds();
    expect(['Harga', 'Harga', 'Harga 2', 'Harga', '???'].map(next)).toEqual([
      'harga',
      'harga-2',
      'harga-2-2',
      'harga-3',
      'bagian',
    ]);
    fc.assert(
      fc.property(fc.array(fc.string({ maxLength: 6 }), { maxLength: 30 }), (titles) => {
        const id = createHeadingIds();
        const ids = titles.map(id);
        expect(new Set(ids).size).toBe(ids.length);
      }),
    );
  });

  it('menghitung kata, waktu baca, media, dan path internal', () => {
    const doc = full.parse({
      type: 'doc',
      content: [
        { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: 'Mulai' }] },
        ...docFromText('kata '.repeat(401)).content,
        {
          type: 'callout',
          attrs: { variant: 'tips' },
          content: paragraph('harga', [{ type: 'link', attrs: { href: '/harga?x=1' } }]).content,
        },
        {
          type: 'image',
          attrs: { mediaId: '0b8f0f0e-9c3f-4a53-9a5e-0e7f7a1b2c3d', alt: 'a', caption: '' },
        },
      ],
    });
    expect(deriveContent(doc)).toMatchObject({
      wordCount: 403,
      readingMinutes: 3,
      headings: [{ id: 'mulai', level: 2, text: 'Mulai' }],
      mediaIds: ['0b8f0f0e-9c3f-4a53-9a5e-0e7f7a1b2c3d'],
      internalPaths: ['/harga'],
    });
    expect(deriveContent(emptyDoc)).toMatchObject({ wordCount: 0, readingMinutes: 1 });
  });

  it('memotong kutipan pada batas kata', () => {
    const excerpt = suggestExcerpt('Kalimat pembuka yang cukup panjang, '.repeat(10), 60);
    expect(excerpt.length).toBeLessThanOrEqual(61);
    expect(excerpt).toMatch(/[a-z]\.$/);
    expect(suggestExcerpt('Pendek saja.')).toBe('Pendek saja.');
  });
});

describe('penulisan ulang tautan internal', () => {
  it('hanya mengubah path yang sama persis dan mempertahankan ekor', () => {
    const doc = full.parse({
      type: 'doc',
      content: [
        ...paragraph('a', [{ type: 'link', attrs: { href: '/blog/lama#x' } }]).content,
        ...paragraph('b', [{ type: 'link', attrs: { href: '/blog/lama-lagi' } }]).content,
        {
          type: 'ctaButton',
          attrs: { label: 'Baca', target: 'internal', href: '/blog/lama', preset: null },
        },
      ],
    });
    expect(deriveContent(rewriteInternalLinks(doc, '/blog/lama', '/blog/baru')).links).toEqual([
      { href: '/blog/baru#x', text: 'a' },
      { href: '/blog/lama-lagi', text: 'b' },
      { href: '/blog/baru', text: 'Baca' },
    ]);
  });

  it('mempertahankan teks pada dokumen sembarang', () => {
    fc.assert(
      fc.property(richTextDoc, (raw) => {
        const doc: RichTextDoc = full.parse(raw);
        const moved = rewriteInternalLinks(doc, '/jasa', '/layanan');
        expect(deriveContent(moved).plainText).toBe(deriveContent(doc).plainText);
        expect(deriveContent(moved).internalPaths).not.toContain('/jasa');
      }),
      { numRuns: 60 },
    );
  });
});
