import { describe, expect, it } from 'vitest';
import { bezierGeometry, parseCubicBezier } from './easing';

describe('parseCubicBezier', () => {
  it('membaca empat komponen', () => {
    expect(parseCubicBezier('cubic-bezier(0.2, 0, 0, 1)')).toEqual({
      x1: 0.2,
      y1: 0,
      x2: 0,
      y2: 1,
    });
    expect(parseCubicBezier('cubic-bezier(0.34, 1.56, 0.64, 1)').y1).toBe(1.56);
  });

  it('menolak bentuk lain dan sumbu x di luar 0 sampai 1', () => {
    expect(() => parseCubicBezier('ease-in')).toThrow(Error);
    expect(() => parseCubicBezier('cubic-bezier(1.5, 0, 0, 1)')).toThrow(Error);
  });
});

describe('bezierGeometry', () => {
  it('dimulai di pojok kiri bawah dan berakhir di pojok kanan atas', () => {
    const geometry = bezierGeometry(parseCubicBezier('cubic-bezier(0.2, 0, 0, 1)'), 100);
    expect(geometry.curve.startsWith('M0.00 100.00')).toBe(true);
    expect(geometry.curve.endsWith('L100.00 0.00')).toBe(true);
    expect(geometry.reference).toBe('M0 100.00 L100.00 0');
  });

  it('memperluas viewBox ke atas bila kurva melampaui satu (overshoot)', () => {
    const calm = bezierGeometry(parseCubicBezier('cubic-bezier(0.2, 0, 0, 1)'), 100);
    const click = bezierGeometry(parseCubicBezier('cubic-bezier(0.34, 1.56, 0.64, 1)'), 100);
    const topOf = (viewBox: string): number => Number(viewBox.split(' ')[1]);
    expect(topOf(click.viewBox)).toBeLessThan(topOf(calm.viewBox));
  });
});
