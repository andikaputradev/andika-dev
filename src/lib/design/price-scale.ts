export const priceScale = { minimum: 100_000, maximum: 30_000_000 } as const;

export function priceScalePercent(amount: number): number {
  const { minimum, maximum } = priceScale;
  const clamped = Math.min(Math.max(amount, minimum), maximum);
  return (Math.log(clamped / minimum) / Math.log(maximum / minimum)) * 100;
}
