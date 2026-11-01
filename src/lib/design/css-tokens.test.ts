import { describe, expect, it } from 'vitest';
import { parseTokenSheet, resolveToken } from './css-tokens';

const css = `
:root { --biru: oklch(0.5 0.1 260); --putih: oklch(0.99 0 0); }
:root, [data-theme='light'] { --latar: var(--putih); --teks: var(--biru); }
.dark, [data-theme='dark'] { --latar: var(--biru); --teks: var(--putih); }
:root, [data-theme='light'], .dark, [data-theme='dark'] { --tombol: var(--teks); }
`;

describe('parseTokenSheet', () => {
  const sheet = parseTokenSheet(css);

  it('memilah deklarasi menurut cakupan', () => {
    expect(sheet.primitives.get('--biru')).toBe('oklch(0.5 0.1 260)');
    expect(sheet.light.get('--latar')).toBe('var(--putih)');
    expect(sheet.dark.get('--latar')).toBe('var(--biru)');
    expect(sheet.shared.get('--tombol')).toBe('var(--teks)');
  });

  it('menyelesaikan rujukan bertingkat sesuai tema', () => {
    expect(resolveToken(sheet, 'light', 'tombol')).toBe('oklch(0.5 0.1 260)');
    expect(resolveToken(sheet, 'dark', 'tombol')).toBe('oklch(0.99 0 0)');
    expect(resolveToken(sheet, 'dark', 'latar')).toBe('oklch(0.5 0.1 260)');
  });

  it('menolak token yang tidak terdefinisi', () => {
    expect(() => resolveToken(sheet, 'light', 'hilang')).toThrow(/tidak terdefinisi/);
  });

  it('mendeteksi siklus rujukan', () => {
    const berputar = parseTokenSheet(':root { --a: var(--b); --b: var(--a); }');
    expect(() => resolveToken(berputar, 'light', 'a')).toThrow(/Siklus/);
  });

  it('menolak lembar yang memuat at-rule', () => {
    expect(() => parseTokenSheet('@media print { :root { --a: 1; } }')).toThrow(/at-rule/);
  });
});
