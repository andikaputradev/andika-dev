import { describe, expect, it } from 'vitest';
import { formatRatio, oklchComponents, toHex } from './color-format';

describe('formatRatio', () => {
  it('memakai koma desimal id-ID dengan dua angka di belakang koma', () => {
    expect(formatRatio(13.9)).toBe('13,90');
    expect(formatRatio(4.5)).toBe('4,50');
    expect(formatRatio(1.2849)).toBe('1,28');
  });
});

describe('toHex', () => {
  it('mengembalikan heksadesimal enam digit huruf kecil', () => {
    expect(toHex('#E6EAE7')).toBe('#e6eae7');
    expect(toHex('oklch(0.9808 0.0028 128.5)')).toMatch(/^#[0-9a-f]{6}$/u);
  });

  it('menolak nilai yang bukan warna', () => {
    expect(() => toHex('bukan-warna')).toThrow(Error);
  });
});

describe('oklchComponents', () => {
  it('mengambil komponen di dalam tanda kurung', () => {
    expect(oklchComponents('oklch(0.233 0.0698 265)')).toBe('0.233 0.0698 265');
  });

  it('menolak nilai yang bukan oklch', () => {
    expect(() => oklchComponents('var(--tinta-900)')).toThrow(Error);
  });
});
