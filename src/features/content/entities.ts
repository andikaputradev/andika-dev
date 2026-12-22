import type { ContentEntity } from '@/lib/routes';

export type ContentStatus = 'draft' | 'scheduled' | 'published' | 'archived';

export interface EntityInfo {
  label: string;
  plural: string;
  adminPath: string;
  titleLabel: string;
  revisioned: boolean;
  hasSlug: boolean;
  hasSeo: boolean;
}

export const entityInfo: Record<ContentEntity, EntityInfo> = {
  service: {
    label: 'Layanan',
    plural: 'Layanan',
    adminPath: '/admin/layanan',
    titleLabel: 'Nama',
    revisioned: true,
    hasSlug: true,
    hasSeo: true,
  },
  product: {
    label: 'Produk',
    plural: 'Produk',
    adminPath: '/admin/produk',
    titleLabel: 'Nama',
    revisioned: false,
    hasSlug: true,
    hasSeo: true,
  },
  project: {
    label: 'Proyek',
    plural: 'Portofolio',
    adminPath: '/admin/portofolio',
    titleLabel: 'Judul',
    revisioned: true,
    hasSlug: true,
    hasSeo: true,
  },
  article: {
    label: 'Artikel',
    plural: 'Artikel',
    adminPath: '/admin/artikel',
    titleLabel: 'Judul',
    revisioned: true,
    hasSlug: true,
    hasSeo: true,
  },
  testimonial: {
    label: 'Testimoni',
    plural: 'Testimoni',
    adminPath: '/admin/testimoni',
    titleLabel: 'Nama',
    revisioned: false,
    hasSlug: false,
    hasSeo: false,
  },
  faq: {
    label: 'FAQ',
    plural: 'FAQ',
    adminPath: '/admin/faq',
    titleLabel: 'Pertanyaan',
    revisioned: false,
    hasSlug: true,
    hasSeo: false,
  },
};

export const statusLabels: Record<ContentStatus, string> = {
  draft: 'Draf',
  scheduled: 'Terjadwal',
  published: 'Terbit',
  archived: 'Diarsipkan',
};

export const listSorts = ['updated', 'title', 'published', 'order'] as const;
export type ListSort = (typeof listSorts)[number];

export const TRASH_RETENTION_DAYS = 30;
export const MAX_REVISIONS = 20;
export const MAX_BULK = 50;

export const serviceCategories = [
  'website',
  'aplikasi_android',
  'upload_play_store',
  'joki_koding',
  'keamanan_siber',
  'web3_blockchain',
] as const;
export type ServiceCategory = (typeof serviceCategories)[number];

export const serviceCategoryLabels: Record<ServiceCategory, string> = {
  website: 'Pembuatan Website',
  aplikasi_android: 'Pembuatan Aplikasi Android',
  upload_play_store: 'Upload Play Store',
  joki_koding: 'Joki Koding',
  keamanan_siber: 'Keamanan Siber',
  web3_blockchain: 'Web3 dan Blockchain',
};
