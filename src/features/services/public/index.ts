import 'server-only';
import type { ServiceDetailDto } from '@/features/content/dto';
import { cacheTags, publicPathFor } from '@/lib/routes';
import { getContainer } from '@/server/app-container';
import { cachedRead } from '@/server/cache/cached-read';
import { draftPath } from '@/server/draft/draft-session';

const publicSite = () => getContainer().services.publicSite;

export const getServices = cachedRead(
  'layanan',
  [cacheTags.entity('service'), cacheTags.media],
  () => publicSite().services(),
);

const visibleService = cachedRead(
  'layanan-rinci',
  [cacheTags.entity('service'), cacheTags.entity('faq'), cacheTags.media],
  (slug: string) => publicSite().service(slug),
);

export async function getService(slug: string): Promise<ServiceDetailDto | null> {
  return (await draftPath()) === publicPathFor('service', slug)
    ? publicSite().service(slug, { draft: true })
    : visibleService(slug);
}
