const remPattern = /^(?<amount>\d*\.?\d+)rem$/u;

export function remToPixels(value: string, rootPixels = 16): number {
  const amount = remPattern.exec(value.trim())?.groups?.amount;
  if (amount === undefined) {
    throw new Error(`Bukan nilai rem: ${value}`);
  }
  return Number(amount) * rootPixels;
}
