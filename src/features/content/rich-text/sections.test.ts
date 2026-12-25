import { describe, expect, it } from 'vitest';
import { splitSections } from './sections';
import type { BlockNode, RichTextDoc } from './types';

const paragraph = (text: string): BlockNode => ({
  type: 'paragraph',
  content: [{ type: 'text', text }],
});
const heading = (level: 2 | 3, text: string): BlockNode => ({
  type: 'heading',
  attrs: { level },
  content: [{ type: 'text', text }],
});
const doc = (...content: BlockNode[]): RichTextDoc => ({ type: 'doc', content });

describe('splitSections', () => {
  it('membagi isi pada judul tingkat dua dan mempertahankan urutan', () => {
    const { intro, sections } = splitSections(
      doc(
        paragraph('Pembuka'),
        heading(2, 'Untuk siapa'),
        paragraph('Pemilik usaha'),
        heading(3, 'Rincian'),
        heading(2, 'Untuk siapa'),
      ),
    );
    expect(intro).toEqual(doc(paragraph('Pembuka')));
    expect(sections.map(({ title }) => title)).toEqual(['Untuk siapa', 'Untuk siapa']);
    expect(new Set(sections.map(({ id }) => id)).size).toBe(2);
    expect(sections[0]?.body).toEqual(doc(paragraph('Pemilik usaha'), heading(3, 'Rincian')));
    expect(sections[1]?.body).toEqual(doc());
  });

  it('menaruh semuanya pada pengantar bila tak ada judul', () => {
    expect(splitSections(doc(paragraph('Isi')))).toEqual({
      intro: doc(paragraph('Isi')),
      sections: [],
    });
  });
});
