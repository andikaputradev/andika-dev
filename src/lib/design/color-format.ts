import { formatHex, parse } from 'culori';

const ratioFormatter = new Intl.NumberFormat('id-ID', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatRatio(ratio: number): string {
  return ratioFormatter.format(ratio);
}

export function toHex(color: string): string {
  const parsed = parse(color);
  if (parsed === undefined) {
    throw new Error(`Nilai tidak dapat dibaca sebagai warna: ${color}`);
  }
  return formatHex(parsed);
}

export function oklchComponents(value: string): string {
  const match = /^oklch\((?<inner>[^)]+)\)$/u.exec(value.trim());
  const inner = match?.groups?.inner;
  if (inner === undefined) {
    throw new Error(`Bukan nilai oklch: ${value}`);
  }
  return inner.trim();
}
