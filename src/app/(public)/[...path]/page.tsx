import type { Metadata } from 'next';
import { JsonLd } from '@/components/seo/json-ld';
import { Breadcrumbs } from '@/components/site/breadcrumbs';
import { DateText } from '@/components/site/date-text';
import { RichText } from '@/features/content/render/rich-text';
import { getPage, getPagePaths } from '@/features/pages/public';
import { MissingPage } from '@/features/site/components/missing-page';
import { getSiteContext, getSiteSettings, isDraftView } from '@/features/site/public';
import { richTextMediaContext } from '@/features/site/rich-text-media-context';
import { parseDetailPath } from '@/lib/routes';
import { pageGraph } from '@/lib/seo/json-ld';
import { buildMetadata, missingPage } from '@/lib/seo/metadata';

type Props = PageProps<'/[...path]'>;

async function findPage(path: string) {
  const target = parseDetailPath(path);
  return target?.entity === 'page' ? getPage(target.slug) : null;
}

export async function generateStaticParams() {
  return (await getPagePaths()).map((path) => ({ path: path.slice(1).split('/') }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = await findPage(`/${(await params).path.join('/')}`);
  if (page === null) return missingPage;
  const [site, draft] = await Promise.all([getSiteContext(), isDraftView(page.path)]);
  return buildMetadata(site, { path: page.path, title: page.title, seo: page.seo, draft });
}

export default async function ContentPage({ params }: Props) {
  const path = `/${(await params).path.join('/')}`;
  const page = await findPage(path);
  if (page === null) return <MissingPage />;
  const [settings, site] = await Promise.all([getSiteSettings(), getSiteContext()]);
  const crumbs = [
    { name: 'Beranda', path: '/' },
    { name: page.title, path: page.path },
  ];
  return (
    <main id="konten-utama" className="shell grid gap-8 pt-6 pb-20">
      <JsonLd
        graph={pageGraph(site, {
          path: page.path,
          type: page.kind === 'about' ? 'AboutPage' : 'WebPage',
          name: page.title,
          description: page.seo.description ?? site.description,
          publishedAt: page.publishedAt,
          updatedAt: page.updatedAt,
          crumbs,
          nodes: [],
          ...(page.kind === 'about' ? { about: `${site.origin}/#person` } : {}),
        })}
      />
      <Breadcrumbs crumbs={crumbs} />
      <h1 className="type-display title-measure">{page.title}</h1>
      <div className="prose-flow">
        <RichText doc={page.body} context={richTextMediaContext(settings, page.media)} />
      </div>
      <p className="text-sm text-ink-muted">
        Diperbarui <DateText value={page.updatedAt} />
      </p>
    </main>
  );
}
