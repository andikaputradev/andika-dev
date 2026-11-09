import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { priceScale, priceScalePercent } from './price-scale';

describe('priceScalePercent', () => {
  it('memetakan batas bawah ke 0 dan batas atas ke 100', () => {
    expect(priceScalePercent(priceScale.minimum)).toBeCloseTo(0, 10);
    expect(priceScalePercent(priceScale.maximum)).toBeCloseTo(100, 10);
  });

  it('menjepit nilai di luar skala', () => {
    expect(priceScalePercent(1)).toBe(0);
    expect(priceScalePercent(priceScale.maximum * 10)).toBeCloseTo(100, 10);
  });

  it('properti: naik secara monoton dan selalu berada dalam 0 sampai 100', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 100_000_000 }),
        fc.integer({ min: 0, max: 100_000_000 }),
        (a, b) => {
          const low = Math.min(a, b);
          const high = Math.max(a, b);
          const lowPercent = priceScalePercent(low);
          const highPercent = priceScalePercent(high);
          expect(lowPercent).toBeGreaterThanOrEqual(0);
          expect(highPercent).toBeLessThanOrEqual(100);
          expect(lowPercent).toBeLessThanOrEqual(highPercent);
        },
      ),
    );
  });
});
