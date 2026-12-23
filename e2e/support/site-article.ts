import type {
  BlockNode,
  InlineNode,
  RichTextDoc,
} from '../../src/features/content/rich-text/types';

const text = (value: string): InlineNode => ({ type: 'text', text: value });
const link = (value: string, href: string): InlineNode => ({
  type: 'text',
  text: value,
  marks: [{ type: 'link', attrs: { href } }],
});
const paragraph = (...content: InlineNode[]): BlockNode => ({ type: 'paragraph', content });
const heading = (value: string): BlockNode => ({
  type: 'heading',
  attrs: { level: 2 },
  content: [text(value)],
});

export function siteArticleBody(imageId: string): RichTextDoc {
  return {
    type: 'doc',
    content: [
      paragraph(
        text(
          'Domain dan hosting sebaiknya terdaftar atas nama pemilik usaha, bukan atas nama pembuat website. Dengan begitu alamat dan isi situs tetap di tangan Anda ketika berganti penyedia jasa.',
        ),
      ),
      heading('Apa beda domain dan hosting'),
      paragraph(
        text(
          'Domain adalah alamat yang diketik pengunjung. Hosting adalah tempat berkas situs disimpan. Keduanya bisa dibeli dari penyedia yang berbeda dan diperpanjang secara terpisah.',
        ),
      ),
      {
        type: 'image',
        attrs: {
          mediaId: imageId,
          alt: 'Pola kotak sebagai gambar uji templat artikel',
          caption: 'Gambar uji untuk templat artikel.',
        },
      },
      heading('Data yang perlu disiapkan'),
      {
        type: 'bulletList',
        content: ['Nama usaha dan nama pemilik.', 'Email yang aktif dan bisa dibuka lama.'].map(
          (item) => ({ type: 'listItem', content: [paragraph(text(item))] }),
        ),
      },
      heading('Kapan membelinya'),
      paragraph(
        text('Beli setelah nama usaha dipastikan. Rincian pengerjaan ada pada halaman '),
        link('jasa pembuatan website', '/jasa/pembuatan-website'),
        text(' dan kisarannya pada '),
        link('daftar harga', '/harga#pembuatan-website'),
        text('.'),
      ),
      {
        type: 'ctaButton',
        attrs: { label: 'Tanya soal domain', target: 'whatsapp', href: null, preset: 'website' },
      },
    ],
  };
}
