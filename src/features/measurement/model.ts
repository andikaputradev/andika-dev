export const eventNames = [
  'service_view',
  'price_view',
  'package_finder_complete',
  'portfolio_click',
  'scroll_75',
  'wa_click',
  'form_view',
  'form_submit_success',
  'form_submit_error',
] as const;

export type EventName = (typeof eventNames)[number];

export const eventLabels: Record<EventName, string> = {
  service_view: 'Kunjungan halaman layanan',
  price_view: 'Tabel harga terlihat',
  package_finder_complete: 'Penentu paket selesai',
  portfolio_click: 'Klik contoh pekerjaan',
  scroll_75: 'Gulir sampai 75 persen',
  wa_click: 'Klik WhatsApp',
  form_view: 'Formulir terlihat',
  form_submit_success: 'Formulir terkirim',
  form_submit_error: 'Formulir gagal terkirim',
};

export const devices = ['mobile', 'desktop'] as const;
export type Device = (typeof devices)[number];

export const vitalMetrics = ['LCP', 'INP', 'CLS'] as const;
export type VitalMetric = (typeof vitalMetrics)[number];

export const vitalRatings = ['good', 'needs_improvement', 'poor'] as const;
export type VitalRating = (typeof vitalRatings)[number];

export const vitalRatingLabels: Record<VitalRating, string> = {
  good: 'Baik',
  needs_improvement: 'Perlu perbaikan',
  poor: 'Buruk',
};

export const EVENTS_ENDPOINT = '/api/events';
export const VITALS_ENDPOINT = '/api/vitals';
export const VITALS_SAMPLE_RATE = 0.1;
export const measurementRanges = [7, 30, 90] as const;
export type MeasurementRange = (typeof measurementRanges)[number];
