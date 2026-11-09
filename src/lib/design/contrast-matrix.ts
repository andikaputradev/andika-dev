import { parse, wcagContrast } from 'culori';
import { resolveToken, type ThemeName, type TokenSheet } from './css-tokens';

type PairKind = 'teks' | 'ui';

interface ContrastPair {
  readonly foreground: string;
  readonly background: string;
  readonly kind: PairKind;
}

export interface ContrastResult extends ContrastPair {
  readonly theme: ThemeName;
  readonly ratio: number;
  readonly minimum: number;
  readonly passes: boolean;
}

const minimums: Readonly<Record<PairKind, number>> = { teks: 4.5, ui: 3 };

export const contrastPairs: readonly ContrastPair[] = [
  { foreground: 'ink', background: 'page', kind: 'teks' },
  { foreground: 'ink', background: 'surface', kind: 'teks' },
  { foreground: 'ink', background: 'raised', kind: 'teks' },
  { foreground: 'ink', background: 'slot', kind: 'teks' },
  { foreground: 'ink-muted', background: 'page', kind: 'teks' },
  { foreground: 'ink-muted', background: 'surface', kind: 'teks' },
  { foreground: 'ink-muted', background: 'raised', kind: 'teks' },
  { foreground: 'ink-muted', background: 'slot', kind: 'teks' },
  { foreground: 'link', background: 'page', kind: 'teks' },
  { foreground: 'link', background: 'surface', kind: 'teks' },
  { foreground: 'action-ink', background: 'action', kind: 'teks' },
  { foreground: 'action-ink', background: 'action-hover', kind: 'teks' },
  { foreground: 'signal-ink', background: 'signal', kind: 'teks' },
  { foreground: 'success', background: 'page', kind: 'teks' },
  { foreground: 'success', background: 'surface', kind: 'teks' },
  { foreground: 'danger', background: 'page', kind: 'teks' },
  { foreground: 'danger', background: 'surface', kind: 'teks' },
  { foreground: 'danger-ink', background: 'danger', kind: 'teks' },
  { foreground: 'c-tag-ink', background: 'c-tag-fill', kind: 'teks' },
  { foreground: 'c-button-ink', background: 'c-button-fill', kind: 'teks' },
  { foreground: 'c-button-ink', background: 'c-button-fill-hover', kind: 'teks' },
  { foreground: 'c-whatsapp-ink', background: 'c-whatsapp-fill', kind: 'teks' },
  { foreground: 'c-module-ink-on', background: 'c-module-fill-on', kind: 'teks' },
  { foreground: 'line', background: 'page', kind: 'ui' },
  { foreground: 'line', background: 'surface', kind: 'ui' },
  { foreground: 'line', background: 'raised', kind: 'ui' },
  { foreground: 'action', background: 'page', kind: 'ui' },
  { foreground: 'action', background: 'surface', kind: 'ui' },
  { foreground: 'focus-ring', background: 'page', kind: 'ui' },
  { foreground: 'focus-ring', background: 'surface', kind: 'ui' },
  { foreground: 'focus-ring', background: 'raised', kind: 'ui' },
  { foreground: 'c-field-line', background: 'c-field-fill', kind: 'ui' },
];

export function contrastBetween(
  sheet: TokenSheet,
  theme: ThemeName,
  foreground: string,
  background: string,
): number {
  const colors = [foreground, background].map((token) => {
    const value = resolveToken(sheet, theme, token);
    const color = parse(value);
    if (color === undefined) {
      throw new Error(`Nilai token ${token} tidak dapat dibaca sebagai warna: ${value}`);
    }
    return color;
  });
  const [first, second] = colors;
  if (first === undefined || second === undefined) {
    throw new Error('Pasangan warna tidak lengkap');
  }
  return wcagContrast(first, second);
}

export function evaluateContrast(sheet: TokenSheet, theme: ThemeName): ContrastResult[] {
  return contrastPairs.map((pair) => {
    const ratio = contrastBetween(sheet, theme, pair.foreground, pair.background);
    const minimum = minimums[pair.kind];
    return { ...pair, theme, ratio, minimum, passes: ratio >= minimum };
  });
}
