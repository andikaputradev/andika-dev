import { type Color, converter, formatHex, inGamut, parse } from 'culori';
import { describe, expect, it } from 'vitest';
import { derivePrimitives, rampDefinitions } from './palette';

const primitives = derivePrimitives();
const toOklch = converter('oklch');

function colorOf(name: string): Color {
  const value = primitives[name];
  const color = value === undefined ? undefined : parse(value);
  if (color === undefined) {
    throw new Error(`Primitif tidak ada atau tidak terbaca: ${name}`);
  }
  return color;
}

function hexOf(name: string): string {
  return formatHex(colorOf(name));
}

describe('derivePrimitives', () => {
  it('menghasilkan satu nilai untuk setiap langkah pada definisi skala', () => {
    const expected = Object.entries(rampDefinitions).reduce(
      (total, [, steps]) => total + Object.keys(steps).length,
      0,
    );
    expect(Object.keys(primitives)).toHaveLength(expected);
  });

  it('memaku warna merek persis pada nilai hex yang disetujui', () => {
    expect(hexOf('tinta-900')).toBe('#0d1b3e');
    expect(hexOf('tinta-950')).toBe('#0b1430');
    expect(hexOf('tinta-800')).toBe('#132046');
    expect(hexOf('semen-100')).toBe('#e6eae7');
    expect(hexOf('semen-50')).toBe('#f8f9f7');
    expect(hexOf('kobalt-600')).toBe('#2447e8');
    expect(hexOf('kuning-400')).toBe('#ffc800');
    expect(hexOf('merah-700')).toBe('#b3261e');
    expect(hexOf('merah-300')).toBe('#ff8a80');
    expect(hexOf('kobalt-300')).toBe('#8fa5ff');
    expect(hexOf('hijau-300')).toBe('#58d6a0');
  });

  it('menjaga seluruh warna berada dalam gamut sRGB', () => {
    for (const name of Object.keys(primitives)) {
      expect(inGamut('rgb')(colorOf(name)), name).toBe(true);
    }
  });

  it('menurunkan kecerahan secara monoton dari langkah terang ke gelap pada tiap keluarga', () => {
    for (const [family, steps] of Object.entries(rampDefinitions)) {
      const lightness = Object.keys(steps)
        .map(Number)
        .sort((a, b) => a - b)
        .map((step) => {
          const value = primitives[`${family}-${String(step)}`];
          const color = toOklch(value);
          return color?.l ?? Number.NaN;
        });
      for (let index = 1; index < lightness.length; index += 1) {
        expect(lightness[index], `${family} langkah ${String(index)}`).toBeLessThan(
          lightness[index - 1] ?? Number.POSITIVE_INFINITY,
        );
      }
    }
  });
});
