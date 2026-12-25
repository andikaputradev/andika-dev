export const pageKinds = ['about', 'privacy', 'terms', 'accessibility', 'other'] as const;
export type PageKind = (typeof pageKinds)[number];

export const pageKindLabels: Record<PageKind, string> = {
  about: 'Tentang',
  privacy: 'Kebijakan privasi',
  terms: 'Syarat layanan',
  accessibility: 'Pernyataan aksesibilitas',
  other: 'Lainnya',
};
