import type { Metadata } from 'next';
import type { ArticleDto, SeoDto } from '@/features/content/dto';
import { shareImageOf, type ShareImage, type SiteContext } from './site-context';
import { cardPath, cardSize } from './social-card';

export type SeoSite = Pick<
  SiteContext,
  'origin' | 'indexing' | 'name' | 'titleSuffix' | 'description' | 'shareImage'
>;

export interface PageSeo {
  path: string;
  title: string;
  seo: Omit<SeoDto, 'image' | 'canonicalUrl'> & Partial<Pick<SeoDto, 'image' | 'canonicalUrl'>>;
  draft?: boolean;
  feed?: string;
  article?: Pick<ArticleDto, 'publishedAt' | 'updatedAt' | 'authorName' | 'category'>;
}

export const missingPage: Metadata = {
  title: 'Halaman tidak ditemukan',
  robots: { index: false, follow: false },
};

function robotsFor(site: SeoSite, page: PageSeo): Metadata['robots'] {
  if (!site.indexing || page.draft === true) {
    return { index: false, follow: false, nocache: true };
  }
  return page.seo.noindex
    ? { index: false, follow: true }
    : { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 };
}

export function absoluteUrl(origin: string, path: string): string {
  return new URL(path, origin).toString();
}

function shareImageFor(site: SeoSite, page: PageSeo): ShareImage {
  const own = page.seo.image ?? null;
  if (own !== null) {
    const image = shareImageOf(own, site.origin);
    return image.alt === '' ? { ...image, alt: page.title } : image;
  }
  return (
    site.shareImage ?? {
      url: absoluteUrl(site.origin, cardPath(page.draft === true ? '/' : page.path)),
      ...cardSize,
      alt: page.draft === true ? site.name : `${page.title}, ${site.name}`,
    }
  );
}

export function buildMetadata(site: SeoSite, page: PageSeo): Metadata {
  const { seo, article } = page;
  const title = seo.title ?? `${page.title}${site.titleSuffix}`;
  const description = seo.description ?? site.description;
  const canonical = seo.canonicalUrl ?? absoluteUrl(site.origin, page.path);
  const image = shareImageFor(site, page);
  const shared = {
    title,
    description,
    url: canonical,
    siteName: site.name,
    locale: 'id_ID',
    images: [image],
  };
  return {
    title: { absolute: title },
    description,
    alternates: {
      canonical,
      ...(page.feed === undefined
        ? {}
        : { types: { 'application/rss+xml': absoluteUrl(site.origin, page.feed) } }),
    },
    robots: robotsFor(site, page),
    openGraph:
      article === undefined
        ? { ...shared, type: 'website' }
        : {
            ...shared,
            type: 'article',
            publishedTime: article.publishedAt,
            modifiedTime: article.updatedAt,
            authors: [article.authorName],
            ...(article.category === null ? {} : { section: article.category.name }),
          },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [{ url: image.url, alt: image.alt }],
    },
  };
}
