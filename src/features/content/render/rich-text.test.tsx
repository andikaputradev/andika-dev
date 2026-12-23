import { render } from '@testing-library/react';
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { richTextDoc } from '../rich-text/arbitraries.fixture';
import { deriveContent } from '../rich-text/derive';
import { richTextSchema } from '../rich-text/schema';
import type { RichTextDoc } from '../rich-text/types';
import { unsafeHrefs, xssPayloads } from '../rich-text/xss-corpus.fixture';
import { RichText, type RichTextContext } from './rich-text';
import { imageRenderer } from './rich-text-image';

const mediaId = '0b8f0f0e-9c3f-4a53-9a5e-0e7f7a1b2c3d';

const context: RichTextContext = {
  image: imageRenderer(
    new Map([
      [
        mediaId,
        {
          publicId: 'andikadev/local/artikel/contoh-abc123',
          cldVersion: 7,
          width: 1200,
          height: 800,
          altText: 'Contoh',
          isDecorative: false,
          blurDataUrl: null,
        },
      ],
    ]),
  ),
  whatsappHref: (preset) => (preset === 'umum' ? 'https://wa.me/6281234567890?text=Halo' : null),
};

const allowedTags = new Set(
  'P,H2,H3,H4,UL,OL,LI,BLOCKQUOTE,PRE,CODE,HR,FIGURE,IMG,FIGCAPTION,ASIDE,A,STRONG,EM,S,BR,svg,path'.split(
    ',',
  ),
);

function assertSafe(container: HTMLElement): void {
  for (const element of container.querySelectorAll('*')) {
    expect(allowedTags).toContain(element.tagName);
    if (element.tagName === 'svg') expect(element).toHaveAttribute('aria-hidden', 'true');
    for (const { name } of element.attributes) expect(name).not.toMatch(/^on|srcdoc|formaction/);
    const href = element.getAttribute('href');
    if (href !== null) expect(href).toMatch(/^(https:\/\/|mailto:|tel:|\/(?!\/)|#)/);
  }
}

describe('renderer teks kaya', () => {
  it('hanya menghasilkan elemen dan atribut yang diizinkan', () => {
    fc.assert(
      fc.property(richTextDoc, (raw) => {
        const doc = richTextSchema('full').parse(raw);
        const { container, unmount } = render(<RichText doc={doc} context={context} />);
        assertSafe(container);
        unmount();
      }),
      { numRuns: 60 },
    );
  });

  it.each(xssPayloads)('menampilkan %j sebagai teks', (payload) => {
    const doc = richTextSchema('full').parse({
      type: 'doc',
      content: [
        { type: 'paragraph', content: [{ type: 'text', text: payload }] },
        {
          type: 'codeBlock',
          attrs: { language: 'html' },
          content: [{ type: 'text', text: payload }],
        },
      ],
    });
    const { container } = render(<RichText doc={doc} context={context} />);
    assertSafe(container);
    expect(container.querySelector('p')?.textContent).toBe(payload);
  });

  it.each(unsafeHrefs)('tidak merender tautan %j walau validasi terlewati', (href) => {
    const doc: RichTextDoc = {
      type: 'doc',
      content: [
        {
          type: 'paragraph',
          content: [{ type: 'text', text: 'teks', marks: [{ type: 'link', attrs: { href } }] }],
        },
        { type: 'ctaButton', attrs: { label: 'Klik', target: 'internal', href, preset: null } },
      ],
    };
    const { container } = render(<RichText doc={doc} context={context} />);
    expect(container.querySelector('a')).toBeNull();
    expect(container.textContent).toContain('teks');
  });

  it('mencocokkan jangkar heading dengan daftar isi', () => {
    const doc = richTextSchema('full').parse({
      type: 'doc',
      content: ['Harga', 'Harga', 'Tanya & jawab'].map((text) => ({
        type: 'heading',
        attrs: { level: 2 },
        content: [{ type: 'text', text }],
      })),
    });
    const { container } = render(<RichText doc={doc} context={context} />);
    expect([...container.querySelectorAll('h2')].map((item) => item.id)).toEqual(
      deriveContent(doc).headings.map((item) => item.id),
    );
  });

  it('merender dokumen lengkap secara stabil', () => {
    const doc = richTextSchema('full').parse({
      type: 'doc',
      content: [
        { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: 'Bagian satu' }] },
        {
          type: 'paragraph',
          content: [
            { type: 'text', text: 'Baca ' },
            {
              type: 'text',
              text: 'harga',
              marks: [{ type: 'bold' }, { type: 'link', attrs: { href: '/harga' } }],
            },
            { type: 'hardBreak' },
            {
              type: 'text',
              text: 'sumber',
              marks: [{ type: 'link', attrs: { href: 'https://contoh.test/a' } }],
            },
          ],
        },
        {
          type: 'callout',
          attrs: { variant: 'peringatan' },
          content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Hati-hati' }] }],
        },
        { type: 'image', attrs: { mediaId, alt: 'Diagram alur', caption: 'Alur kerja' } },
        { type: 'image', attrs: { mediaId: crypto.randomUUID(), alt: 'hilang', caption: null } },
        {
          type: 'ctaButton',
          attrs: { label: 'Tanya', target: 'whatsapp', href: null, preset: 'umum' },
        },
        {
          type: 'ctaButton',
          attrs: { label: 'Hilang', target: 'whatsapp', href: null, preset: 'tidak-ada' },
        },
      ],
    });
    const { container } = render(<RichText doc={doc} context={context} />);
    expect(container.querySelectorAll('img')).toHaveLength(1);
    expect(container.innerHTML).toMatchSnapshot();
  });
});
