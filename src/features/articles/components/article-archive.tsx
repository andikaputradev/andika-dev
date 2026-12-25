import { JsonLd } from '@/components/seo/json-ld';
import { Breadcrumbs } from '@/components/site/breadcrumbs';
import { Pagination } from '@/components/site/pagination';
import { SiteLink } from '@/components/site/site-link';
import { articlesCopy } from '@/content/articles';
import type { TermDto } from '@/features/content/dto';
import { itemListNode, pageGraph } from '@/lib/seo/json-ld';
import type { SiteContext } from '@/lib/seo/site-context';
import type { ArchiveView } from '../domain/archive-view';
import { FEED_PATH } from '../feed';
import { ArticleList } from './article-list';

export function ArticleArchive({
  site,
  view,
  topics,
}: Readonly<{ site: SiteContext; view: ArchiveView; topics: readonly TermDto[] }>) {
  const { items, path, base, crumbs, title, intro, description, page, pageCount } = view;
  return (
    <main id="konten-utama" className="shell grid gap-10 pt-6 pb-20">
      <JsonLd
        graph={pageGraph(site, {
          path,
          type: 'CollectionPage',
          name: title,
          description,
          crumbs,
          nodes: [
            itemListNode(
              site,
              path,
              items.map((item) => ({ name: item.title, path: item.path })),
            ),
          ],
        })}
      />
      <div className="grid gap-6">
        <Breadcrumbs crumbs={crumbs} />
        <h1 className="type-display title-measure">{title}</h1>
        <p className="type-body text-lg">{intro}</p>
      </div>
      {topics.length === 0 ? null : (
        <nav aria-labelledby="topik" className="grid gap-1">
          <h2 id="topik" className="font-bold">
            {articlesCopy.topics}
          </h2>
          <ul className="flex flex-wrap gap-x-6">
            {topics.map((topic) => (
              <li key={topic.path}>
                <SiteLink
                  href={topic.path}
                  className="nav-link"
                  {...(topic.path === base ? { 'aria-current': 'true' as const } : {})}
                >
                  {topic.name}
                </SiteLink>
              </li>
            ))}
          </ul>
        </nav>
      )}
      <ArticleList items={items} />
      <Pagination base={base} page={page} pageCount={pageCount} />
      <p className="type-body">
        Ikuti tulisan baru lewat{' '}
        <a href={FEED_PATH} className="text-link underline">
          umpan RSS
        </a>
        .
      </p>
    </main>
  );
}
