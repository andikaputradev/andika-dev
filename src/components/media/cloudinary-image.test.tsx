import { render } from '@testing-library/react';
import type * as ReactDom from 'react-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CloudinaryImage } from './cloudinary-image';

const hints = vi.hoisted(() => [] as string[]);

vi.mock('react-dom', async (original) => ({
  ...(await original<typeof ReactDom>()),
  preconnect: (origin: string) => hints.push(origin),
}));

afterEach(() => {
  hints.length = 0;
});

describe('CloudinaryImage', () => {
  it('membuka koneksi lebih awal ke Cloudinary hanya bila gambar dipakai', () => {
    const { container } = render(
      <CloudinaryImage
        asset={{
          publicId: 'andikadev/uji/sampul',
          cldVersion: 1,
          width: 1600,
          height: 900,
          altText: 'Sampul uji',
          isDecorative: false,
        }}
        shape="16x9"
        sizes="100vw"
      />,
    );
    const image = container.querySelector('img');
    expect(image?.getAttribute('src')).toMatch(/^https:\/\/res\.cloudinary\.com\/contoh-cloud\//);
    expect(image?.getAttribute('alt')).toBe('Sampul uji');
    expect(hints).toEqual(['https://res.cloudinary.com']);
  });
});
