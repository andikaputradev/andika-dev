import { describe, expect, it } from 'vitest';
import { describeValue } from './describe';
import { fieldLabel } from './labels';
import { mergeSaved } from './merge';

describe('penggabungan hasil simpan', () => {
  const pkg = (slug: string, id: string | null, name = slug) => ({ id, slug, name });

  it('memakai hasil server bila isian tidak berubah selama penyimpanan', () => {
    const sent = { title: ' A ', packages: [pkg('dasar', null)] };
    const saved = { title: 'A', packages: [pkg('dasar', 'p1')] };
    expect(mergeSaved(sent, sent, saved)).toBe(saved);
  });

  it('mempertahankan ketikan baru dan mengadopsi id paket', () => {
    const sent = { title: 'A ', packages: [pkg('dasar', null)] };
    const current = { title: 'A ', packages: [pkg('dasar', null, 'Nama baru'), pkg('baru', null)] };
    const saved = { title: 'A', packages: [pkg('dasar', 'p1')] };
    expect(mergeSaved(current, sent, saved)).toEqual({
      title: 'A',
      packages: [pkg('dasar', 'p1', 'Nama baru'), pkg('baru', null)],
    });
  });
});

describe('label dan uraian nilai', () => {
  it('menerjemahkan jalur bertingkat', () => {
    expect(fieldLabel('packages.1.priceMinIdr')).toBe('Paket 2, Harga minimum');
    expect(fieldLabel('packages.0.features.2.text')).toBe('Paket 1, butir 3, Teks butir');
    expect(fieldLabel('title')).toBe('Judul');
    expect(fieldLabel('gallery.0')).toBe('Gambar 1');
  });

  it('meringkas nilai untuk pembanding', () => {
    expect(describeValue(null)).toBe('(kosong)');
    expect(describeValue(false)).toBe('Tidak');
    expect(describeValue(1500000)).toBe('1.500.000');
    expect(describeValue(['a', 'b'])).toBe('a\nb');
    expect(describeValue([{ name: 'Dasar', features: [1, 2], note: null }])).toBe('Dasar, 2 butir');
    expect(
      describeValue({
        type: 'doc',
        content: [{ type: 'paragraph', content: [{ type: 'text', text: 'halo' }] }],
      }),
    ).toBe('halo');
  });
});
