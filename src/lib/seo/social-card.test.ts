import { describe, expect, it } from 'vitest';
import { cardPath, cardTitle, cardTitleSize, pagePathOfCard } from './social-card';

describe('alamat kartu', () => {
  it.each([
    ['/', '/kartu/beranda.png'],
    ['/harga', '/kartu/harga.png'],
    ['/jasa/pembuatan-website', '/kartu/jasa/pembuatan-website.png'],
  ])('bolak-balik antara halaman %s dan kartunya', (page, card) => {
    expect(cardPath(page)).toBe(card);
    expect(pagePathOfCard(card.split('/').slice(2))).toBe(page);
  });

  it('memakai kartu halaman pertama untuk daftar berhalaman', () => {
    expect(cardPath('/blog/kategori/website/halaman/3')).toBe('/kartu/blog/kategori/website.png');
  });

  it('menolak alamat tanpa akhiran png', () => {
    expect(pagePathOfCard(['harga'])).toBeNull();
    expect(pagePathOfCard(['harga.jpg'])).toBeNull();
  });
});

describe('judul kartu', () => {
  it('memotong pada batas kata dan tidak melewati batas', () => {
    const title = cardTitle('Panduan memilih jasa pembuatan website, '.repeat(5), 'Merek');
    expect(title.length).toBeLessThanOrEqual(97);
    expect(title).toMatch(/[a-z]\u2026$/);
  });

  it('memotong satu kata yang sangat panjang', () => {
    expect(cardTitle('a'.repeat(300), 'Merek')).toHaveLength(97);
  });

  it('membuang aksara di luar font supaya tidak ada unduhan font atau emoji', () => {
    expect(cardTitle('Website \u{1F680} cepat \u4F60', 'Merek')).toBe('Website cepat');
    expect(cardTitle('\u{1F680}', 'Merek')).toBe('Merek');
  });

  it('mengecilkan huruf untuk judul atau kata yang panjang', () => {
    expect(cardTitleSize('Tanya jawab')).toBe(92);
    expect(cardTitleSize('Harga Website, Aplikasi Android, dan Layanan Koding')).toBe(74);
    expect(cardTitleSize('Jasa Pembuatan Website untuk Usaha, Sekolah, dan Bisnis Kecil')).toBe(60);
    expect(cardTitleSize('kata '.repeat(19).trim())).toBe(52);
    expect(cardTitleSize('x'.repeat(40))).toBe(40);
  });
});
