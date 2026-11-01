import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ThemeToggle } from './theme-toggle';

const setTheme = vi.fn();
let currentTheme: string | undefined = 'dark';

vi.mock('next-themes', () => ({
  useTheme: () => ({ theme: currentTheme, setTheme }),
}));

describe('ThemeToggle', () => {
  beforeEach(() => {
    setTheme.mockClear();
    currentTheme = 'dark';
  });

  it('menyediakan satu grup bernama dengan tiga tombol bernama aksesibel', () => {
    render(<ThemeToggle />);
    expect(screen.getByRole('group', { name: 'Tema tampilan' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Tema terang' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Tema gelap' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Ikuti tema perangkat' })).toBeInTheDocument();
  });

  it('menandai hanya tema aktif dengan aria-pressed', () => {
    render(<ThemeToggle />);
    expect(screen.getByRole('button', { name: 'Tema gelap' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByRole('button', { name: 'Tema terang' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
    expect(screen.getByRole('button', { name: 'Ikuti tema perangkat' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
  });

  it('memanggil setTheme dengan nilai tombol yang ditekan', () => {
    render(<ThemeToggle />);
    fireEvent.click(screen.getByRole('button', { name: 'Tema terang' }));
    fireEvent.click(screen.getByRole('button', { name: 'Ikuti tema perangkat' }));
    expect(setTheme.mock.calls).toEqual([['light'], ['system']]);
  });

  it('tidak menandai tombol mana pun saat tema belum diketahui', () => {
    currentTheme = undefined;
    render(<ThemeToggle />);
    for (const button of screen.getAllByRole('button')) {
      expect(button).toHaveAttribute('aria-pressed', 'false');
    }
  });
});
