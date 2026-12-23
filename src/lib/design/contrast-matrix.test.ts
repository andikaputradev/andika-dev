import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { formatHex, parse } from 'culori';
import { describe, expect, it } from 'vitest';
import { cardColors, themeColors } from '@/config/theme';
import { contrastPairs, evaluateContrast } from './contrast-matrix';
import { derivePrimitives } from './palette';
import { parseTokenSheet, resolveToken, semanticTokenNames } from './css-tokens';

const tokensPath = fileURLToPath(new URL('../../styles/tokens.css', import.meta.url));
const css = readFileSync(tokensPath, 'utf8');
const sheet = parseTokenSheet(css);

describe.each(['light', 'dark'] as const)('matriks kontras tema %s', (theme) => {
  const results = evaluateContrast(sheet, theme);

  it('mencakup seluruh pasangan yang ditetapkan', () => {
    expect(results).toHaveLength(contrastPairs.length);
  });

  it.each(results)('$foreground pada $background memenuhi batas $minimum', (result) => {
    expect(result.ratio).toBeGreaterThanOrEqual(result.minimum);
  });
});

describe('kelengkapan token semantik', () => {
  it('mendefinisikan setiap token semantik pada kedua tema', () => {
    for (const token of semanticTokenNames) {
      expect(sheet.light.has(`--${token}`), `terang: ${token}`).toBe(true);
      expect(sheet.dark.has(`--${token}`), `gelap: ${token}`).toBe(true);
    }
  });

  it('tidak membiarkan satu tema memiliki token yang tidak dimiliki tema lain', () => {
    const lightOnly = [...sheet.light.keys()].filter((name) => !sheet.dark.has(name));
    const darkOnly = [...sheet.dark.keys()].filter((name) => !sheet.light.has(name));
    expect(lightOnly).toEqual([]);
    expect(darkOnly).toEqual([]);
  });

  it('menyelesaikan seluruh token semantik dan komponen menjadi warna yang valid', () => {
    const names = [...sheet.light.keys(), ...sheet.shared.keys()]
      .map((name) => name.slice(2))
      .filter((name) => !name.startsWith('color-scheme'));
    for (const theme of ['light', 'dark'] as const) {
      for (const name of names) {
        const value = resolveToken(sheet, theme, name);
        expect(parse(value), `${theme}: ${name} = ${value}`).toBeDefined();
      }
    }
  });
});

describe('konsistensi turunan', () => {
  it('menyamakan primitif pada tokens.css dengan hasil penurunan palet', () => {
    for (const [name, value] of Object.entries(derivePrimitives())) {
      expect(sheet.primitives.get(`--${name}`), name).toBe(value);
    }
  });

  it('menyamakan warna theme-color meta dengan latar halaman tiap tema', () => {
    expect(formatHex(parse(resolveToken(sheet, 'light', 'page')))).toBe(themeColors.light);
    expect(formatHex(parse(resolveToken(sheet, 'dark', 'page')))).toBe(themeColors.dark);
  });

  it('menyamakan warna kartu berbagi dengan primitif tema gelap', () => {
    const primitives = {
      page: 'tinta-950',
      plate: 'tinta-800',
      line: 'kobalt-300',
      ink: 'tinta-50',
      soft: 'tinta-200',
      module: 'kuning-400',
      moduleInk: 'tinta-900',
    } as const;
    for (const [name, primitive] of Object.entries(primitives)) {
      const value = sheet.primitives.get(`--${primitive}`) ?? '';
      expect(formatHex(parse(value)), name).toBe(cardColors[name as keyof typeof primitives]);
    }
  });
});

describe('pelindung regresi', () => {
  it('menangkap Hijau Lulus lama yang hanya 4,42 pada latar Semen', () => {
    const lama = parseTokenSheet(
      css.replace('--hijau-700: oklch(0.49 0.11 159.6)', '--hijau-700: oklch(0.5125 0.1136 159.6)'),
    );
    const gagal = evaluateContrast(lama, 'light').filter((result) => !result.passes);
    expect(gagal.map((result) => `${result.foreground}/${result.background}`)).toContain(
      'success/page',
    );
  });
});
