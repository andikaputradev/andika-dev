import { describe, expect, it } from 'vitest';
import { articleSources } from './sources';

const heading = (text: string) => ({ id: 'a', level: 2 as const, text });

describe('articleSources', () => {
  it('mengumpulkan tautan luar tanpa pengulangan dan melewati tautan internal', () => {
    expect(
      articleSources({
        headings: [heading('Awal')],
        links: [
          { href: 'https://web.dev/articles/vitals', text: ' Web Vitals ' },
          { href: '/jasa', text: 'Jasa' },
          { href: 'https://web.dev/articles/vitals', text: 'lagi' },
          { href: 'mailto:uji@contoh.id', text: 'surel' },
        ],
      }),
    ).toEqual([{ href: 'https://web.dev/articles/vitals', text: 'Web Vitals', host: 'web.dev' }]);
  });

  it('tidak menambah daftar bila penulis sudah menulis bagian sumber sendiri', () => {
    expect(
      articleSources({
        headings: [heading('Sumber dan rujukan')],
        links: [{ href: 'https://web.dev', text: 'web.dev' }],
      }),
    ).toEqual([]);
  });
});
