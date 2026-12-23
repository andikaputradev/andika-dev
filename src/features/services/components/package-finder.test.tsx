import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import type { FinderOption } from '../domain/finder-model';
import { PackageFinder } from './package-finder';

const result = (packageName: string) => ({
  packageName,
  price: 'Mulai Rp 750.000',
  duration: null,
  href: `/jasa/contoh#paket-${packageName.toLowerCase()}`,
});

const options: FinderOption[] = [
  {
    id: 'website',
    service: 'pembuatan-website',
    label: 'Website',
    notReady: 'Teks dapat kami tuliskan.',
    purposes: [
      { id: 'profil', label: 'Memperkenalkan usaha', result: result('Profil') },
      { id: 'jual', label: 'Menjual produk', result: result('Toko') },
    ],
  },
  {
    id: 'koding',
    service: 'joki-koding',
    label: 'Bantuan koding',
    notReady: 'Siapkan akses repositori.',
    purposes: [{ id: 'bug', label: 'Memperbaiki bug', result: result('Perbaikan') }],
  },
];

describe('PackageFinder', () => {
  it('menampilkan nota setelah tiga jawaban dan menyusun pesan WhatsApp', async () => {
    const user = userEvent.setup();
    render(<PackageFinder options={options} brand="Merek" whatsappBase="https://wa.me/1?text=" />);
    expect(screen.queryByRole('link')).toBeNull();

    await user.click(screen.getByRole('radio', { name: 'Website' }));
    await user.click(screen.getByRole('radio', { name: 'Menjual produk' }));
    await user.click(screen.getByRole('radio', { name: 'Belum' }));

    expect(screen.getByText('Teks dapat kami tuliskan.')).toBeInTheDocument();
    const href = screen
      .getByRole('link', { name: 'Kirim nota lewat WhatsApp' })
      .getAttribute('href');
    expect(new URL(href ?? '').searchParams.get('text')).toContain(
      'Tujuan: Menjual produk. Konten dan berkas: belum siap. Paket: Toko.',
    );
  });

  it('mengosongkan tujuan ketika kebutuhan diganti', async () => {
    const user = userEvent.setup();
    render(<PackageFinder options={options} brand="Merek" whatsappBase="https://wa.me/1?text=" />);
    await user.click(screen.getByRole('radio', { name: 'Website' }));
    await user.click(screen.getByRole('radio', { name: 'Menjual produk' }));
    await user.click(screen.getByRole('radio', { name: 'Sudah' }));
    expect(screen.getAllByRole('link')).toHaveLength(2);

    await user.click(screen.getByRole('radio', { name: 'Bantuan koding' }));
    expect(screen.queryByRole('link')).toBeNull();
    expect(screen.getByRole('radio', { name: 'Memperbaiki bug' })).not.toBeChecked();
  });
});
