import type { Metadata } from 'next';
import type { TermKind } from '@/features/articles/model';
import { MissingPage } from '@/features/site/components/missing-page';
import { getSiteContext } from '@/features/site/public';
import { buildMetadata, missingPage } from '@/lib/seo/metadata';
import { ArticleArchive } from './components/article-archive';
import { FEED_PATH } from './feed';
import { blogView, termView, type ArchiveView } from './domain/archive-view';
import { getArchive, getArticles, getCategories } from './public';

export async function loadBlog(page: number | null): Promise<ArchiveView | null> {
  if (page === null) return null;
  const list = await getArticles(page);
  return list.total === 0 || list.page !== page ? null : blogView(list);
}

export async function loadTerm(
  kind: TermKind,
  slug: string,
  page: number | null,
): Promise<ArchiveView | null> {
  if (page === null) return null;
  const archive = await getArchive(kind, slug, page);
  return archive === null ? null : termView(archive);
}

export async function archiveMetadata(view: ArchiveView | null): Promise<Metadata> {
  if (view === null) return missingPage;
  const { path, title, seoTitle, description, noindex } = view;
  return buildMetadata(await getSiteContext(), {
    path,
    title,
    seo: { title: seoTitle, description, noindex },
    feed: FEED_PATH,
  });
}

export async function ArchivePage({ view }: Readonly<{ view: ArchiveView | null }>) {
  if (view === null) return <MissingPage />;
  const [site, topics] = await Promise.all([getSiteContext(), getCategories()]);
  return <ArticleArchive site={site} view={view} topics={topics} />;
}
