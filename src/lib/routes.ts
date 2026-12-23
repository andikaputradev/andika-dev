import { SLUG_PATTERN } from './slug';

export const contentEntities = [
  'service',
  'product',
  'project',
  'article',
  'testimonial',
  'faq',
] as const;

export type ContentEntity = (typeof contentEntities)[number];

const detailPrefixes: Record<ContentEntity, string | null> = {
  service: '/jasa',
  product: null,
  project: '/portofolio',
  article: '/blog',
  testimonial: null,
  faq: null,
};

export const staticPublicPaths = [
  '/',
  '/jasa',
  '/harga',
  '/portofolio',
  '/blog',
  '/testimoni',
  '/tentang',
  '/faq',
  '/kontak',
  '/kontak/terima-kasih',
  '/hwpos',
  '/kebijakan-privasi',
  '/syarat-layanan',
  '/jasa/website-jawa-tengah',
] as const;

export function publicPathFor(entity: ContentEntity, slug: string): string | null {
  const prefix = detailPrefixes[entity];
  return prefix === null ? null : `${prefix}/${slug}`;
}

export function parseDetailPath(path: string): { entity: ContentEntity; slug: string } | undefined {
  for (const entity of contentEntities) {
    const prefix = detailPrefixes[entity];
    if (prefix !== null && path.startsWith(`${prefix}/`)) {
      const slug = path.slice(prefix.length + 1);
      if (SLUG_PATTERN.test(slug)) return { entity, slug };
    }
  }
  return undefined;
}

export function isStaticPublicPath(path: string): boolean {
  return (staticPublicPaths as readonly string[]).includes(path);
}

export const cacheTags = {
  entity: (entity: ContentEntity) => `content:${entity}`,
  item: (entity: ContentEntity, id: string) => `content:${entity}:${id}`,
  redirects: 'redirects',
  settings: 'settings',
  media: 'media',
  taxonomy: 'taxonomy',
} as const;
