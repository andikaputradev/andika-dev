const NON_BREAKING_SPACE = '\u00a0';

const rupiahFormatter = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

export const PRICE_ON_REQUEST_LABEL = 'Tanya harga';

export interface PriceInput {
  minIdr: number | null;
  maxIdr: number | null;
  onRequest: boolean;
}

function assertRupiahAmount(amount: number): void {
  if (!Number.isSafeInteger(amount) || amount < 0) {
    throw new RangeError(`Jumlah rupiah harus bilangan bulat tidak negatif: ${String(amount)}`);
  }
}

export function formatRupiah(amount: number): string {
  assertRupiahAmount(amount);
  return rupiahFormatter.format(amount).replace(/^Rp\s*/u, `Rp${NON_BREAKING_SPACE}`);
}

export function formatRupiahRange(minimum: number, maximum: number): string {
  assertRupiahAmount(minimum);
  assertRupiahAmount(maximum);
  if (maximum < minimum) {
    throw new RangeError('Batas atas harga tidak boleh lebih kecil daripada batas bawah.');
  }
  if (maximum === minimum) {
    return formatRupiah(minimum);
  }
  return `${formatRupiah(minimum)} sampai ${formatRupiah(maximum)}`;
}

export function formatPriceLabel(price: PriceInput): string {
  if (price.onRequest || price.minIdr === null) {
    return PRICE_ON_REQUEST_LABEL;
  }
  if (price.maxIdr === null) {
    return `Mulai ${formatRupiah(price.minIdr)}`;
  }
  return formatRupiahRange(price.minIdr, price.maxIdr);
}

const sizeFormatter = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 1 });
const sizeUnits = ['B', 'KB', 'MB', 'GB', 'TB'] as const;

export function formatPercent(value: number): string {
  return sizeFormatter.format(value);
}

export function formatBytes(bytes: number): string {
  let value = Math.max(0, bytes);
  let unit = 0;
  while (value >= 1024 && unit < sizeUnits.length - 1) {
    value /= 1024;
    unit += 1;
  }
  return `${sizeFormatter.format(value)} ${sizeUnits[unit] ?? 'B'}`;
}
