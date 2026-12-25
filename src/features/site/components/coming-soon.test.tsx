import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ComingSoon } from './coming-soon';

describe('ComingSoon', () => {
  it('menampilkan merek, logo, dan domisili', () => {
    render(<ComingSoon />);
    expect(screen.getByRole('heading', { level: 1, name: 'Andika Putra Dev' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Logo Andika Putra Dev' })).toBeInTheDocument();
    expect(screen.getByText('Wonosobo, Jawa Tengah')).toBeInTheDocument();
  });

  it('menautkan CTA ke WhatsApp dengan pesan terisi dan atribut aman', () => {
    render(<ComingSoon />);
    const link = screen.getByRole('link', { name: 'Tanya harga lewat WhatsApp' });
    expect(link.getAttribute('href')).toMatch(
      /^https:\/\/wa\.me\/6287730139582\?text=Halo%20Andika/,
    );
    expect(link).toHaveAttribute('target', '_blank');
    expect(link.getAttribute('rel')).toContain('noopener');
  });
});
