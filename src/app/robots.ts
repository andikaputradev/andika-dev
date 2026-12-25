import type { MetadataRoute } from 'next';
import { env } from '@/config/env';
import { indexingOpen } from '@/config/indexing';
import { nonIndexableRoutePrefixes } from '@/config/routes';

export default function robots(): MetadataRoute.Robots {
  if (!indexingOpen(env)) {
    return { rules: { userAgent: '*', disallow: '/' } };
  }
  return {
    rules: { userAgent: '*', allow: '/', disallow: [...nonIndexableRoutePrefixes] },
    sitemap: new URL('/sitemap.xml', env.SITE_URL).toString(),
  };
}
