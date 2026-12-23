import type { VitalMetric, VitalRating } from '../model';

const thresholds: Record<VitalMetric, readonly [number, number]> = {
  LCP: [2500, 4000],
  INP: [200, 500],
  CLS: [0.1, 0.25],
};

export const GOOD_SHARE_TARGET = 0.75;

export function rateVital(metric: VitalMetric, value: number): VitalRating {
  const [good, poor] = thresholds[metric];
  if (value <= good) return 'good';
  return value <= poor ? 'needs_improvement' : 'poor';
}

export function formatVital(metric: VitalMetric, value: number): string {
  return metric === 'CLS'
    ? value.toFixed(3).replace('.', ',')
    : `${Math.round(value).toLocaleString('id-ID')} ms`;
}
