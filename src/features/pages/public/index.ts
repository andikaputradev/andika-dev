import 'server-only';
import type { PageDetailDto } from '@/features/content/dto';
import { cacheTags, publicPathFor } from '@/lib/routes';
import { getContainer } from '@/server/app-container';
import { cachedRead } from '@/server/cache/cached-read';
import { draftPath } from '@/server/draft/draft-session';

const publicSite = () => getContainer().services.publicSite;

const visiblePage = cachedRead(
  'halaman',
  [cacheTags.entity('page'), cacheTags.media],
  (slug: string) => publicSite().page(slug),
);

export async function getPage(slug: string): Promise<PageDetailDto | null> {
  return (await draftPath()) === publicPathFor('page', slug)
    ? publicSite().page(slug, { draft: true })
    : visiblePage(slug);
}

export const getAboutPath = cachedRead(
  'halaman-tentang',
  [cacheTags.entity('page')],
  async () => (await publicSite().pages()).find(({ kind }) => kind === 'about')?.path ?? null,
);

export const getPagePaths = cachedRead('halaman-jalur', [cacheTags.entity('page')], async () =>
  (await publicSite().pages()).map(({ path }) => path),
);
