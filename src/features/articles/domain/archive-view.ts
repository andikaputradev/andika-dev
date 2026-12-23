import { articlesCopy } from '@/content/articles';
import type { ArchiveDto, ArticleDto, ListDto } from '@/features/content/dto';
import { listPagePath } from '@/lib/routes';

export interface ArchiveView {
  base: string;
  path: string;
  title: string;
  seoTitle: string | null;
  intro: string;
  description: string;
  noindex: boolean;
  crumbs: { name: string; path: string }[];
  items: readonly ArticleDto[];
  page: number;
  pageCount: number;
}

const BLOG = '/blog';
const root = [
  { name: 'Beranda', path: '/' },
  { name: 'Blog', path: BLOG },
];

export function pageNumber(value: string): number | null {
  const page = /^[1-9]\d{0,3}$/.test(value) ? Number(value) : 0;
  return page > 1 ? page : null;
}

function paged(
  view: Omit<ArchiveView, 'path' | 'page' | 'pageCount' | 'items'>,
  list: ListDto<ArticleDto>,
): ArchiveView {
  const { items, page, pageCount } = list;
  const path = listPagePath(view.base, page);
  const shared = { ...view, path, items, page, pageCount };
  if (page === 1) return shared;
  return {
    ...shared,
    title: `${view.title}, halaman ${page}`,
    seoTitle: null,
    description: `Halaman ${page} dari ${pageCount}. ${view.description}`,
    crumbs: [...view.crumbs, { name: `Halaman ${page}`, path }],
  };
}

export function blogView(list: ListDto<ArticleDto>): ArchiveView {
  return paged(
    {
      base: BLOG,
      title: articlesCopy.title,
      seoTitle: articlesCopy.seo.title,
      intro: articlesCopy.intro,
      description: articlesCopy.seo.description,
      noindex: false,
      crumbs: root,
    },
    list,
  );
}

const MIN_DESCRIPTION = 70;

export function termView(archive: ArchiveDto): ArchiveView {
  const { term } = archive;
  const intro = term.description ?? `${term.total} tulisan dengan topik ${term.name}.`;
  return paged(
    {
      base: term.path,
      title: `Tulisan tentang ${term.name}`,
      seoTitle: null,
      intro,
      description:
        intro.length < MIN_DESCRIPTION ? `${intro} ${articlesCopy.seo.description}` : intro,
      noindex: !term.indexable,
      crumbs: [...root, { name: term.name, path: term.path }],
    },
    archive,
  );
}
