import type { Metadata } from 'next';
import { JsonLd } from '@/components/seo/json-ld';
import { Breadcrumbs } from '@/components/site/breadcrumbs';
import { ClosingBand } from '@/components/site/closing-band';
import { FaqList } from '@/components/site/faq-list';
import { ProcessSteps } from '@/components/site/process-steps';
import { SiteLink } from '@/components/site/site-link';
import { WhatsAppLink } from '@/components/site/whatsapp-link';
import { homeCopy } from '@/content/home';
import { getArticles } from '@/features/articles/public';
import { RichText } from '@/features/content/render/rich-text';
import { AddOnList } from '@/features/services/components/add-on-list';
import { PackageCard } from '@/features/services/components/package-card';
import { ServiceFacts } from '@/features/services/components/service-facts';
import { ServiceSections } from '@/features/services/components/service-sections';
import { addOns, mainPackages } from '@/features/services/domain/pricing';
import { ProjectCard } from '@/features/projects/components/project-card';
import { getProjects } from '@/features/projects/public';
import { getService, getServices } from '@/features/services/public';
import { MissingPage } from '@/features/site/components/missing-page';
import { getSiteContext, getSiteSettings, isDraftView } from '@/features/site/public';
import { richTextMediaContext } from '@/features/site/rich-text-media-context';
import { packageHref, serviceHref } from '@/features/site/whatsapp';
import { pageGraph, serviceNode } from '@/lib/seo/json-ld';
import { CONTACT_PATH } from '@/lib/routes';
import { absoluteUrl, buildMetadata, missingPage } from '@/lib/seo/metadata';

type Props = PageProps<'/jasa/[slug]'>;

export async function generateStaticParams() {
  return (await getServices()).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const service = await getService((await params).slug);
  if (service === null) return missingPage;
  const [site, draft] = await Promise.all([getSiteContext(), isDraftView(service.path)]);
  return buildMetadata(site, {
    path: service.path,
    title: service.headline,
    seo: { ...service.seo, description: service.seo.description ?? service.summary },
    draft,
  });
}

export default async function ServicePage({ params }: Props) {
  const { slug } = await params;
  const service = await getService(slug);
  if (service === null) return <MissingPage />;
  const [settings, site, services, articles, projects] = await Promise.all([
    getSiteSettings(),
    getSiteContext(),
    getServices(),
    getArticles(1),
    getProjects(),
  ]);
  const context = richTextMediaContext(settings, service.media);
  const whatsapp = serviceHref(settings, service);
  const extras = addOns(service);
  const related = articles.items.filter((article) => article.cluster === service.category);
  const examples = projects.filter((item) => item.service?.path === service.path).slice(0, 2);
  const others = services.filter((item) => item.slug !== service.slug);
  const crumbs = [
    { name: 'Beranda', path: '/' },
    { name: 'Jasa', path: '/jasa' },
    { name: service.name, path: service.path },
  ];
  return (
    <main id="konten-utama" data-layanan={service.slug}>
      <JsonLd
        graph={pageGraph(site, {
          path: service.path,
          name: service.headline,
          description: service.seo.description ?? service.summary,
          publishedAt: service.publishedAt,
          updatedAt: service.updatedAt,
          crumbs,
          nodes: [serviceNode(site, service)],
          about: `${absoluteUrl(site.origin, service.path)}#service`,
        })}
      />
      <div className="shell grid gap-8 pt-6 pb-12">
        <Breadcrumbs crumbs={crumbs} />
        <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="grid content-start gap-5 lg:col-span-7">
            <h1 className="type-display">{service.headline}</h1>
            <p className="type-body text-lg">{service.summary}</p>
          </div>
          <div className="lg:col-span-5">
            <ServiceFacts service={service} whatsapp={whatsapp} />
          </div>
        </div>
      </div>
      <div className="shell pb-16">
        <ServiceSections doc={service.body} context={context} />
      </div>
      <section className="border-y-2 border-line bg-surface">
        <div className="shell band grid gap-8">
          <div className="grid gap-3">
            <h2 className="type-h2">Paket {service.name}</h2>
            <p className="type-body">
              Perbandingan seluruh layanan ada di halaman{' '}
              <SiteLink href="/harga" className="text-link underline">
                harga website, aplikasi Android, dan koding
              </SiteLink>
              .
            </p>
          </div>
          <ul data-ukur="price_view" className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {mainPackages(service).map((item) => (
              <PackageCard
                key={item.slug}
                item={item}
                whatsapp={packageHref(settings, item.name)}
              />
            ))}
          </ul>
          {extras.length === 0 ? null : (
            <div className="grid gap-3">
              <h3 className="type-h3">Tambahan</h3>
              <AddOnList items={extras} />
            </div>
          )}
        </div>
      </section>
      <section className="shell band grid gap-12">
        <h2 className="type-h2 title-measure">{homeCopy.process.title}</h2>
        <ProcessSteps />
      </section>
      {examples.length === 0 ? null : (
        <section className="shell band grid gap-8 border-t-2 border-line">
          <h2 className="type-h2">Contoh {service.name}</h2>
          <ul className="grid gap-6 md:grid-cols-2">
            {examples.map((project) => (
              <ProjectCard key={project.path} project={project} heading="h3" />
            ))}
          </ul>
        </section>
      )}
      {service.faqs.length === 0 ? null : (
        <section className="shell band grid gap-8 border-t-2 border-line lg:grid-cols-12">
          <h2 className="type-h2 lg:col-span-4">Pertanyaan tentang {service.name}</h2>
          <div className="lg:col-span-8">
            <FaqList
              items={service.faqs.map((faq) => ({
                slug: faq.slug,
                question: faq.question,
                answer: <RichText doc={faq.answer} context={context} />,
              }))}
            />
          </div>
        </section>
      )}
      {related.length + others.length === 0 ? null : (
        <div className="shell band grid gap-10 border-t-2 border-line md:grid-cols-2">
          {related.length === 0 ? null : (
            <section className="grid content-start gap-3">
              <h2 className="type-h3">Panduan terkait</h2>
              <ul>
                {related.map((article) => (
                  <li key={article.path}>
                    <SiteLink
                      href={article.path}
                      className="inline-flex min-h-11 items-center text-link underline"
                    >
                      {article.title}
                    </SiteLink>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {others.length === 0 ? null : (
            <section className="grid content-start gap-3">
              <h2 className="type-h3">Layanan lain</h2>
              <ul>
                {others.map(({ name, path }) => (
                  <li key={path}>
                    <SiteLink
                      href={path}
                      className="inline-flex min-h-11 items-center text-link underline"
                    >
                      {name}
                    </SiteLink>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}
      <ClosingBand {...homeCopy.closing}>
        <WhatsAppLink href={whatsapp}>Tanya {service.name} lewat WhatsApp</WhatsAppLink>
        <SiteLink
          href={`${CONTACT_PATH}?layanan=${service.slug}`}
          className="cta cta-quiet cut-plate outlined cut-sm"
        >
          Tulis lewat formulir
        </SiteLink>
      </ClosingBand>
    </main>
  );
}
