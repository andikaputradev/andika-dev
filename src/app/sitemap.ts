import type { MetadataRoute } from 'next';
import { env } from '@/config/env';
import { getSitemap } from '@/features/site/public';
import { absoluteUrl } from '@/lib/seo/metadata';

export const revalidate = 300;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return (await getSitemap()).map(({ path, lastModified }) => ({
    url: absoluteUrl(env.SITE_URL, path),
    ...(lastModified === undefined ? {} : { lastModified }),
  }));
}
