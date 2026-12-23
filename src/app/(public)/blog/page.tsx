import type { Metadata } from 'next';
import { JsonLd } from '@/components/seo/json-ld';
import { Breadcrumbs } from '@/components/site/breadcrumbs';
import { DateText } from '@/components/site/date-text';
import { SiteLink } from '@/components/site/site-link';
import { articlesCopy } from '@/content/articles';
import { getArticles } from '@/features/articles/public';
import { MissingPage } from '@/features/site/components/missing-page';
import { getSiteContext } from '@/features/site/public';
import { itemListNode, pageGraph } from '@/lib/seo/json-ld';
import { buildMetadata, missingPage } from '@/lib/seo/metadata';

const path = '/blog';
const crumbs = [
  { name: 'Beranda', path: '/' },
  { name: 'Blog', path },
];

export async function generateMetadata(): Promise<Metadata> {
  if ((await getArticles(1)).total === 0) return missingPage;
  return buildMetadata(await getSiteContext(), {
    path,
    title: articlesCopy.title,
    seo: { ...articlesCopy.seo, noindex: false },
  });
}

export default async function BlogPage() {
  const { items } = await getArticles(1);
  if (items.length === 0) return <MissingPage />;
  const site = await getSiteContext();
  return (
    <main id="konten-utama" className="shell grid gap-10 pt-6 pb-20">
      <JsonLd
        graph={pageGraph(site, {
          path,
          type: 'CollectionPage',
          name: articlesCopy.title,
          description: articlesCopy.seo.description,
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
        <h1 className="type-display title-measure">{articlesCopy.title}</h1>
        <p className="type-body text-lg">{articlesCopy.intro}</p>
      </div>
      <ul>
        {items.map((article) => (
          <li key={article.path} className="grid gap-2 border-t-2 border-line py-6">
            <h2 className="type-h3">
              <SiteLink href={article.path} className="text-link underline">
                {article.title}
              </SiteLink>
            </h2>
            <p className="type-body">{article.excerpt}</p>
            <p className="text-sm text-ink-muted">
              <DateText value={article.publishedAt} />, {article.readingMinutes} menit baca
            </p>
          </li>
        ))}
      </ul>
    </main>
  );
}
