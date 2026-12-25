import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import type { AssemblerCatalog } from '../domain/assembler-view';
import { Assembler } from './assembler';

const entry = (name: string, open = false) => ({
  name,
  price: `Harga ${name}`,
  duration: '5 sampai 10 hari kerja',
  href: `/jasa/pembuatan-website#paket-${name.toLowerCase()}`,
  bar: { start: 10, span: 20, open },
});

const catalog: AssemblerCatalog = {
  landing: entry('Landing'),
  'profil-usaha': entry('Profil'),
  'toko-katalog': entry('Toko'),
  sekolah: entry('Sekolah'),
  'sistem-kustom': entry('Kustom', true),
};

describe('Assembler', () => {
  it('mengganti paket saat modul dipasang dan dilepas dengan papan ketik', async () => {
    const user = userEvent.setup();
    render(<Assembler catalog={catalog} />);
    const result = screen.getByRole('status');
    expect(result).toHaveTextContent('Profil');

    screen.getByRole('checkbox', { name: 'Katalog dan pesanan' }).focus();
    await user.keyboard(' ');
    expect(result).toHaveTextContent('Paket yang cocok: TokoHarga Toko');

    await user.click(screen.getByRole('checkbox', { name: 'Pendaftaran siswa' }));
    expect(result).toHaveTextContent('Kustom');
    expect(screen.getByRole('link', { name: 'Lihat isi paket Kustom' })).toHaveAttribute(
      'href',
      '/jasa/pembuatan-website#paket-kustom',
    );

    for (const name of ['Beberapa halaman', 'Katalog dan pesanan', 'Pendaftaran siswa']) {
      await user.click(screen.getByRole('checkbox', { name }));
    }
    expect(result).toHaveTextContent('Landing');
  });
});
