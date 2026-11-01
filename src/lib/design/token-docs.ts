import { formatHex, parse } from 'culori';
import { evaluateContrast } from './contrast-matrix';
import {
  parseTokenSheet,
  resolveToken,
  semanticTokenNames,
  type ThemeName,
  type TokenSheet,
} from './css-tokens';

const colorPrimitive = /^(?:tinta|semen|kobalt|kuning|hijau|merah)-\d+$/;
const themeLabels: Readonly<Record<ThemeName, string>> = { light: 'terang', dark: 'gelap' };

function hexOf(sheet: TokenSheet, theme: ThemeName, token: string): string {
  const color = parse(resolveToken(sheet, theme, token));
  if (color === undefined) {
    throw new Error(`Token ${token} tidak dapat dibaca sebagai warna`);
  }
  return formatHex(color);
}

function referenceOf(value: string | undefined): string {
  const match = /^var\(--([\w-]+)\)$/.exec(value ?? '');
  return match?.[1] ?? value ?? '';
}

function formatRatio(value: number): string {
  return value.toFixed(2).replace('.', ',');
}

function table(header: readonly string[], rows: readonly (readonly string[])[]): string[] {
  return [
    `| ${header.join(' | ')} |`,
    `| ${header.map(() => '---').join(' | ')} |`,
    ...rows.map((row) => `| ${row.join(' | ')} |`),
    '',
  ];
}

export function renderTokenDocs(css: string, date: string): string {
  const sheet = parseTokenSheet(css);
  const lines: string[] = [
    '# 01 Token',
    '',
    '- Status: dibangkitkan dari src/styles/tokens.css oleh `pnpm tokens:docs`; jangan disunting manual',
    `- Tanggal: ${date}`,
    '- Sumber: src/styles/tokens.css; kontras dihitung dengan culori 4.0.2 (rumus WCAG 2.x)',
    '- Alat: culori 4.0.2, Node 24',
    '',
    'Tiga lapis: primitif (skala dan ukuran mentah), semantik (peran, berbeda per tema), dan komponen (mengacu ke semantik). Komponen dan halaman hanya memakai lapis semantik dan komponen.',
    '',
    '## Primitif warna (OKLCH)',
    '',
  ];

  const colorRows = [...sheet.primitives]
    .filter(([name]) => colorPrimitive.test(name.slice(2)))
    .map(([name, value]) => {
      const token = name.slice(2);
      return [`\`${token}\``, `\`${value}\``, hexOf(sheet, 'light', token)];
    });
  lines.push(...table(['Token', 'OKLCH', 'Hex'], colorRows));

  lines.push('## Semantik', '');
  const semanticRows = semanticTokenNames.map((token) => {
    const cell = (theme: ThemeName) => {
      const scoped = theme === 'light' ? sheet.light : sheet.dark;
      return `\`${referenceOf(scoped.get(`--${token}`))}\` (${hexOf(sheet, theme, token)})`;
    };
    return [`\`${token}\``, cell('light'), cell('dark')];
  });
  lines.push(...table(['Token', 'Terang', 'Gelap'], semanticRows));

  lines.push('## Komponen', '');
  const componentRows = [...sheet.shared].map(([name, value]) => [
    `\`${name.slice(2)}\``,
    `\`${referenceOf(value)}\``,
  ]);
  lines.push(...table(['Token', 'Mengacu ke'], componentRows));

  lines.push('## Bentuk, tipografi, dan lapisan', '');
  const otherRows = [...sheet.primitives]
    .filter(([name]) => !colorPrimitive.test(name.slice(2)))
    .map(([name, value]) => [`\`${name.slice(2)}\``, `\`${value}\``]);
  lines.push(...table(['Token', 'Nilai'], otherRows));

  lines.push('## Kontras', '');
  const light = evaluateContrast(sheet, 'light');
  const dark = evaluateContrast(sheet, 'dark');
  const contrastRows = light.map((result, index) => {
    const pair = dark[index];
    if (pair === undefined) {
      throw new Error('Matriks kontras tidak simetris antara dua tema');
    }
    return [
      `\`${result.foreground}\` pada \`${result.background}\``,
      result.kind === 'teks' ? 'teks' : 'komponen UI',
      formatRatio(result.minimum),
      `${formatRatio(result.ratio)} (${result.passes ? 'lulus' : 'GAGAL'})`,
      `${formatRatio(pair.ratio)} (${pair.passes ? 'lulus' : 'GAGAL'})`,
    ];
  });
  lines.push(
    ...table(['Pasangan', 'Jenis', 'Batas', themeLabels.light, themeLabels.dark], contrastRows),
  );
  return `${lines.join('\n').trimEnd()}\n`;
}
