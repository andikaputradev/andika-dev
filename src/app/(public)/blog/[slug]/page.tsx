import type { Metadata } from 'next';
import { CloudinaryImage } from '@/components/media/cloudinary-image';
import { JsonLd } from '@/components/seo/json-ld';
import { Breadcrumbs } from '@/components/site/breadcrumbs';
import { ClosingBand } from '@/components/site/closing-band';
import { DateText } from '@/components/site/date-text';
import { SiteLink } from '@/components/site/site-link';
import { WhatsAppLink } from '@/components/site/whatsapp-link';
import { articlesCopy } from '@/content/articles';
import { getArticle, getArticles } from '@/features/articles/public';
import { ArticleList } from '@/features/articles/components/article-list';
import { AuthorBox } from '@/features/articles/components/author-box';
import { FEED_PATH } from '@/features/articles/feed';
import { RichText } from '@/features/content/render/rich-text';
import { getAboutPath } from '@/features/pages/public';
import { getServices } from '@/features/services/public';
import { MissingPage } from '@/features/site/components/missing-page';
import { getSiteContext, getSiteSettings, isDraftView } from '@/features/site/public';
import { richTextMediaContext } from '@/features/site/rich-text-media-context';
import { serviceHref, templateHref } from '@/features/site/whatsapp';
import { articleNode, pageGraph } from '@/lib/seo/json-ld';
import { absoluteUrl, buildMetadata, missingPage } from '@/lib/seo/metadata';
import { formatDate } from '@/lib/time';
import { ARTICLE_COVER_SHAPE } from '@/features/articles/model';

type Props = PageProps<'/blog/[slug]'>;

const MIN_HEADINGS = 3;

export async function generateStaticParams() {
  return (await getArticles(1)).items.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const article = await getArticle((await params).slug);
  if (article === null) return missingPage;
  const [site, draft] = await Promise.all([getSiteContext(), isDraftView(article.path)]);
  return buildMetadata(site, {
    path: article.path,
    title: article.title,
    seo: { ...article.seo, description: article.seo.description ?? article.excerpt },
    article,
    draft,
    feed: FEED_PATH,
  });
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (article === null) return <MissingPage />;
  const [settings, site, services, about] = await Promise.all([
    getSiteSettings(),
    getSiteContext(),
    getServices(),
    getAboutPath(),
  ]);
  const service = services.find((item) => item.category === article.cluster);
  const contents = article.headings.filter((heading) => heading.level === 2);
  const revised =
    formatDate(new Date(article.updatedAt)) !== formatDate(new Date(article.publishedAt));
  const crumbs = [
    { name: 'Beranda', path: '/' },
    { name: 'Blog', path: '/blog' },
    ...(article.category === null ? [] : [article.category]),
    { name: article.title, path: article.path },
  ];
  return (
    <main id="konten-utama">
      <JsonLd
        graph={pageGraph(site, {
          path: article.path,
          name: article.title,
          description: article.seo.description ?? article.excerpt,
          publishedAt: article.publishedAt,
          updatedAt: article.updatedAt,
          crumbs,
          nodes: articleNode(site, article),
          about: `${absoluteUrl(site.origin, article.path)}#article`,
        })}
      />
      <article className="shell grid gap-8 pt-6 pb-16">
        <Breadcrumbs crumbs={crumbs} />
        <header className="grid gap-4">
          <h1 className="type-display title-measure">{article.title}</h1>
          <p className="text-ink-muted">
            Oleh {article.authorName}, terbit <DateText value={article.publishedAt} />
            {revised ? (
              <>
                , diperbarui <DateText value={article.updatedAt} />
              </>
            ) : null}
            . {article.readingMinutes} menit baca.
          </p>
        </header>
        {article.cover === null ? null : (
          <CloudinaryImage
            asset={article.cover}
            shape={ARTICLE_COVER_SHAPE}
            sizes="(min-width: 75rem) 75rem, 100vw"
            className="h-auto w-full border-2 border-line"
            eager
          />
        )}
        <div className="grid gap-10 lg:grid-cols-12">
          {contents.length < MIN_HEADINGS ? null : (
            <nav aria-labelledby="daftar-isi" className="lg:order-last lg:col-span-4">
              <h2 id="daftar-isi" className="font-bold">
                Isi panduan
              </h2>
              <ol className="mt-2 list-decimal ps-5">
                {contents.map(({ id, text }) => (
                  <li key={id}>
                    <a href={`#${id}`} className="inline-flex min-h-8 text-link underline">
                      {text}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          )}
          <div className="prose-flow lg:col-span-8">
            <RichText doc={article.body} context={richTextMediaContext(settings, article.media)} />
          </div>
        </div>
        {article.sources.length === 0 ? null : (
          <section className="grid gap-2">
            <h2 className="type-h3">{articlesCopy.sources}</h2>
            <ol className="list-decimal ps-5">
              {article.sources.map(({ href, text, host }) => (
                <li key={href} className="py-1">
                  <a href={href} rel="noopener noreferrer" className="text-link underline">
                    {text}
                  </a>{' '}
                  <span className="text-ink-muted">({host})</span>
                </li>
              ))}
            </ol>
          </section>
        )}
        {article.tags.length === 0 ? null : (
          <nav aria-label="Tag tulisan ini">
            <ul className="flex flex-wrap gap-x-5">
              {article.tags.map((tag) => (
                <li key={tag.path}>
                  <SiteLink
                    href={tag.path}
                    rel="tag"
                    className="inline-flex min-h-11 items-center text-link underline"
                  >
                    {tag.name}
                  </SiteLink>
                </li>
              ))}
            </ul>
          </nav>
        )}
        <AuthorBox name={article.authorName} settings={settings} about={about} />
        {service === undefined ? null : (
          <p className="type-body border-t-2 border-line pt-5">
            Butuh bantuan mengerjakannya? Lihat isi dan kisaran harga{' '}
            <SiteLink href={service.path} className="text-link underline">
              {service.headline}
            </SiteLink>
            .
          </p>
        )}
        {article.related.length === 0 ? null : (
          <section className="grid gap-4">
            <h2 className="type-h2">{articlesCopy.related}</h2>
            <ArticleList items={article.related} heading="h3" />
          </section>
        )}
      </article>
      <ClosingBand {...articlesCopy.closing}>
        <WhatsAppLink
          href={
            service === undefined ? templateHref(settings, 'umum') : serviceHref(settings, service)
          }
        >
          Tanya topik ini lewat WhatsApp
        </WhatsAppLink>
      </ClosingBand>
    </main>
  );
}
