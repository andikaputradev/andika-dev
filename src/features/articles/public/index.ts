import 'server-only';
import { ARTICLES_PER_PAGE, type TermKind } from '@/features/articles/model';
import type { ArticleDetailDto } from '@/features/content/dto';
import { cacheTags, publicPathFor } from '@/lib/routes';
import { getContainer } from '@/server/app-container';
import { cachedRead } from '@/server/cache/cached-read';
import { draftPath } from '@/server/draft/draft-session';

const publicSite = () => getContainer().services.publicSite;
const tags = [cacheTags.entity('article'), cacheTags.taxonomy, cacheTags.media];

export const getArticles = cachedRead('artikel', tags, (page: number) =>
  publicSite().articles({ page, pageSize: ARTICLES_PER_PAGE }),
);

export const getArchive = cachedRead(
  'artikel-arsip',
  tags,
  (kind: TermKind, slug: string, page: number) => publicSite().archive(kind, slug, page),
);

export const getCategories = cachedRead('artikel-kategori', tags, () => publicSite().categories());

const visibleArticle = cachedRead('artikel-rinci', tags, (slug: string) =>
  publicSite().article(slug),
);

export async function getArticle(slug: string): Promise<ArticleDetailDto | null> {
  return (await draftPath()) === publicPathFor('article', slug)
    ? publicSite().article(slug, { draft: true })
    : visibleArticle(slug);
}
