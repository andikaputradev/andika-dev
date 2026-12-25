import { describe, expect, it } from 'vitest';
import type { ArchiveDto } from '@/features/content/dto';
import { blogView, pageNumber, termView } from './archive-view';

const list = { items: [], total: 14, page: 2, pageCount: 2 };
const archive: ArchiveDto = {
  ...list,
  term: {
    name: 'Biaya',
    path: '/blog/kategori/biaya',
    description: 'Menyusun anggaran website.',
    total: 14,
    indexable: true,
  },
};

describe('arsip blog', () => {
  it('hanya menerima nomor halaman kedua dan seterusnya', () => {
    expect(['2', '14', '1', '0', '02', '-1', '1e3', '99999', 'dua'].map(pageNumber)).toEqual([
      2,
      14,
      ...Array.from({ length: 7 }, () => null),
    ]);
  });

  it('memberi setiap halaman daftar alamat, judul, dan uraian sendiri', () => {
    expect(blogView({ ...list, page: 1 })).toMatchObject({ path: '/blog', base: '/blog' });
    const second = blogView(list);
    expect(second).toMatchObject({
      path: '/blog/halaman/2',
      title: 'Panduan website dan aplikasi, halaman 2',
      seoTitle: null,
    });
    expect(second.description).toMatch(/^Halaman 2 dari 2\. /);
    expect(second.crumbs.at(-1)).toEqual({ name: 'Halaman 2', path: '/blog/halaman/2' });
  });

  it('memakai uraian kategori dan menandai tag kecil sebagai noindex', () => {
    expect(termView({ ...archive, page: 1 })).toMatchObject({
      title: 'Tulisan tentang Biaya',
      intro: 'Menyusun anggaran website.',
      noindex: false,
      path: '/blog/kategori/biaya',
    });
    const small = { ...archive.term, description: null, total: 2, indexable: false };
    expect(termView({ ...archive, page: 1, term: small })).toMatchObject({
      intro: '2 tulisan dengan topik Biaya.',
      noindex: true,
    });
  });
});
