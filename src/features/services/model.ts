export const priceUnits = [
  'per_project',
  'per_hour',
  'per_30_minutes',
  'per_integration',
  'per_page',
  'per_month',
] as const;

export const priceUnitLabels: Record<(typeof priceUnits)[number], string> = {
  per_project: 'per proyek',
  per_hour: 'per jam',
  per_30_minutes: 'per 30 menit',
  per_integration: 'per integrasi',
  per_page: 'per halaman',
  per_month: 'per bulan',
};
