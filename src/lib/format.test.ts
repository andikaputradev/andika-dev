import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import {
  formatPercent,
  formatPriceLabel,
  formatRupiah,
  formatRupiahRange,
  PRICE_ON_REQUEST_LABEL,
} from './format';
import { containsForbiddenDash } from './typography';

const NBSP = '\u00a0';
const maxAmount = 1_000_000_000_000;

function digitsOf(text: string): number[] {
  return (text.match(/\d+(?:\.\d{3})*/gu) ?? []).map((chunk) => Number(chunk.replaceAll('.', '')));
}

describe('formatRupiah', () => {
  it('memformat 1500000 menjadi Rp 1.500.000 tanpa desimal', () => {
    expect(formatRupiah(1_500_000)).toBe(`Rp${NBSP}1.500.000`);
    expect(formatRupiah(750_000)).toBe(`Rp${NBSP}750.000`);
    expect(formatRupiah(0)).toBe(`Rp${NBSP}0`);
  });

  it('memakai satu spasi tak terputus (U+00A0) setelah Rp dan tidak ada spasi biasa', () => {
    const text = formatRupiah(1_500_000);
    expect(text.slice(0, 2)).toBe('Rp');
    expect(text.codePointAt(2)).toBe(0x00a0);
    expect(text.includes('\u0020')).toBe(false);
  });

  it('menolak nilai yang bukan bilangan bulat tidak negatif', () => {
    const invalid = [-1, 1.5, Number.NaN, Number.POSITIVE_INFINITY, Number.MAX_SAFE_INTEGER + 1];
    for (const value of invalid) {
      expect(() => formatRupiah(value)).toThrow(RangeError);
    }
  });

  it('properti: pola Rp, spasi tak terputus, kelompok ribuan bertitik; nilai kembali utuh', () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: maxAmount }), (amount) => {
        const text = formatRupiah(amount);
        expect(text).toMatch(/^Rp\u00a0\d{1,3}(?:\.\d{3})*$/u);
        expect(digitsOf(text)).toEqual([amount]);
        expect(containsForbiddenDash(text)).toBe(false);
      }),
    );
  });
});

describe('formatRupiahRange', () => {
  it('menulis rentang dengan kata sampai, bukan tanda strip', () => {
    const text = formatRupiahRange(3_000_000, 8_000_000);
    expect(text).toBe(`Rp${NBSP}3.000.000 sampai Rp${NBSP}8.000.000`);
    expect(containsForbiddenDash(text)).toBe(false);
    expect(text.includes('-')).toBe(false);
  });

  it('menulis satu nilai bila batas bawah sama dengan batas atas', () => {
    expect(formatRupiahRange(200_000, 200_000)).toBe(`Rp${NBSP}200.000`);
  });

  it('menolak batas atas di bawah batas bawah', () => {
    expect(() => formatRupiahRange(8_000_000, 3_000_000)).toThrow(RangeError);
  });

  it('properti: kedua ujung rentang kembali utuh dan urut', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: maxAmount }),
        fc.integer({ min: 0, max: maxAmount }),
        (a, b) => {
          const minimum = Math.min(a, b);
          const maximum = Math.max(a, b);
          const text = formatRupiahRange(minimum, maximum);
          expect(digitsOf(text)).toEqual(minimum === maximum ? [minimum] : [minimum, maximum]);
          expect(text.includes(' sampai ')).toBe(minimum !== maximum);
        },
      ),
    );
  });
});

describe('formatPriceLabel', () => {
  it('memakai Tanya harga bila diminta, atau bila batas bawah tidak ada', () => {
    expect(formatPriceLabel({ minIdr: null, maxIdr: null, onRequest: true })).toBe(
      PRICE_ON_REQUEST_LABEL,
    );
    expect(formatPriceLabel({ minIdr: null, maxIdr: null, onRequest: false })).toBe(
      PRICE_ON_REQUEST_LABEL,
    );
    expect(formatPriceLabel({ minIdr: null, maxIdr: 8_000_000, onRequest: false })).toBe(
      PRICE_ON_REQUEST_LABEL,
    );
  });

  it('menulis Mulai untuk harga tanpa batas atas dan rentang untuk dua batas', () => {
    expect(formatPriceLabel({ minIdr: 750_000, maxIdr: null, onRequest: false })).toBe(
      `Mulai Rp${NBSP}750.000`,
    );
    expect(formatPriceLabel({ minIdr: 3_000_000, maxIdr: 8_000_000, onRequest: false })).toBe(
      `Rp${NBSP}3.000.000 sampai Rp${NBSP}8.000.000`,
    );
  });

  it('properti: tidak pernah menyebut harga yang tidak ada pada data', () => {
    const price = fc.record({
      minIdr: fc.option(fc.integer({ min: 0, max: maxAmount }), { nil: null }),
      maxIdr: fc.option(fc.integer({ min: 0, max: maxAmount }), { nil: null }),
      onRequest: fc.boolean(),
    });
    fc.assert(
      fc.property(price, (input) => {
        const invalidRange =
          !input.onRequest &&
          input.minIdr !== null &&
          input.maxIdr !== null &&
          input.maxIdr < input.minIdr;
        if (invalidRange) {
          expect(() => formatPriceLabel(input)).toThrow(RangeError);
          return;
        }
        const label = formatPriceLabel(input);
        if (input.onRequest || input.minIdr === null) {
          expect(label).toBe(PRICE_ON_REQUEST_LABEL);
          return;
        }
        const allowed = new Set([input.minIdr, input.maxIdr].filter((v) => v !== null));
        for (const value of digitsOf(label)) {
          expect(allowed.has(value)).toBe(true);
        }
      }),
    );
  });
});

describe('formatPercent', () => {
  it('memakai koma desimal dan paling banyak satu angka', () => {
    expect(formatPercent(0.26)).toBe('0,3');
    expect(formatPercent(70)).toBe('70');
  });
});
