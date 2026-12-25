import { SLUG_PATTERN } from './slug';

export const contentEntities = [
  'service',
  'product',
  'project',
  'article',
  'testimonial',
  'faq',
  'page',
] as const;

export type ContentEntity = (typeof contentEntities)[number];

const detailPrefixes: Record<ContentEntity, string | null> = {
  service: '/jasa',
  product: null,
  project: '/portofolio',
  article: '/blog',
  testimonial: null,
  faq: null,
  page: '',
};

export const CONTACT_PATH = '/kontak';
export const THANK_YOU_PATH = '/kontak/terima-kasih';
const FILTERED_PORTFOLIO = '/portofolio?';

export const staticPublicPaths = [
  '/',
  '/jasa',
  '/harga',
  '/portofolio',
  '/blog',
  '/testimoni',
  '/faq',
  CONTACT_PATH,
  THANK_YOU_PATH,
  '/hwpos',
  '/jasa/website-jawa-tengah',
] as const;

const reservedRootSlugs: ReadonlySet<string> = new Set([
  'admin',
  'api',
  'brand',
  'design',
  'kartu',
  ...staticPublicPaths.map((path) => path.split('/')[1] ?? ''),
]);

export function isReservedRootSlug(slug: string): boolean {
  return reservedRootSlugs.has(slug);
}

export function publicPathFor(entity: ContentEntity, slug: string): string | null {
  const prefix = detailPrefixes[entity];
  return prefix === null ? null : `${prefix}/${slug}`;
}

export function termPath(kind: 'category' | 'tag', slug: string): string {
  return `/blog/${kind === 'category' ? 'kategori' : 'tag'}/${slug}`;
}

export function listPagePath(base: string, page: number): string {
  return page === 1 ? base : `${base}/halaman/${page}`;
}

export function parseDetailPath(path: string): { entity: ContentEntity; slug: string } | undefined {
  for (const entity of contentEntities) {
    const prefix = detailPrefixes[entity];
    if (prefix !== null && path.startsWith(`${prefix}/`)) {
      const slug = path.slice(prefix.length + 1);
      if (SLUG_PATTERN.test(slug) && !(entity === 'page' && isReservedRootSlug(slug))) {
        return { entity, slug };
      }
    }
  }
  return undefined;
}

export function needsFullLoad(href: string): boolean {
  return href.split(/[?#]/)[0] === CONTACT_PATH || href.startsWith(FILTERED_PORTFOLIO);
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
