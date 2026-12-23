import 'server-only';
import { env } from '@/config/env';
import { indexingOpen } from '@/config/indexing';
import { cacheTags } from '@/lib/routes';
import { getContainer } from '@/server/app-container';
import { cachedRead } from '@/server/cache/cached-read';
import { draftPath } from '@/server/draft/draft-session';
import { siteContext, type SiteContext } from '@/lib/seo/site-context';

const publicSite = () => getContainer().services.publicSite;
const contentTags = [
  ...(['service', 'project', 'article', 'testimonial', 'faq', 'page'] as const).map((entity) =>
    cacheTags.entity(entity),
  ),
  cacheTags.taxonomy,
  cacheTags.settings,
];

export const siteOpen = env.SITE_STAGE !== 'coming-soon';

export const getSiteSettings = cachedRead('pengaturan', [cacheTags.settings, cacheTags.media], () =>
  publicSite().settings(),
);

export const getNavigation = cachedRead('navigasi', contentTags, () => publicSite().navigation());

export const getSitemap = cachedRead('sitemap', contentTags, () => publicSite().sitemap());

export async function getSiteContext(): Promise<SiteContext> {
  return siteContext(await getSiteSettings(), env.SITE_URL, indexingOpen(env));
}

export async function isDraftView(path: string): Promise<boolean> {
  return (await draftPath()) === path;
}

export { draftPath as activeDraftPath } from '@/server/draft/draft-session';
