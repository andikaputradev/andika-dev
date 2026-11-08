import { describe, expect, it } from 'vitest';
import { remToPixels } from './units';

describe('remToPixels', () => {
  it('mengonversi rem ke piksel dengan akar 16', () => {
    expect(remToPixels('0.5rem')).toBe(8);
    expect(remToPixels('1.5rem')).toBe(24);
    expect(remToPixels('1rem', 20)).toBe(20);
  });

  it('menolak satuan lain', () => {
    expect(() => remToPixels('12px')).toThrow(Error);
  });
});
