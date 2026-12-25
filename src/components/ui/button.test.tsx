import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Button } from './button';

describe('Button', () => {
  it('dirender sebagai button dengan target sentuh 44 piksel secara bawaan', () => {
    render(<Button>Simpan</Button>);
    const button = screen.getByRole('button', { name: 'Simpan' });
    expect(button).toHaveClass('h-11');
  });

  it('dapat dirender sebagai tautan lewat asChild', () => {
    render(
      <Button asChild>
        <a href="https://wa.me/">WhatsApp</a>
      </Button>,
    );
    expect(screen.getByRole('link', { name: 'WhatsApp' })).toHaveAttribute(
      'href',
      'https://wa.me/',
    );
    expect(screen.queryByRole('button')).toBeNull();
  });
});
