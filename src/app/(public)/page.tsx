import type { Metadata } from 'next';
import { JsonLd } from '@/components/seo/json-ld';
import { ClosingBand } from '@/components/site/closing-band';
import { FaqList } from '@/components/site/faq-list';
import { ProcessSteps } from '@/components/site/process-steps';
import { SiteLink } from '@/components/site/site-link';
import { WhatsAppLink } from '@/components/site/whatsapp-link';
import { homeCopy } from '@/content/home';
import { RichText } from '@/features/content/render/rich-text';
import { faqCopy } from '@/content/faq';
import { portfolioCopy } from '@/content/portfolio';
import { getFaqGroups } from '@/features/faq/public';
import { ProjectCard } from '@/features/projects/components/project-card';
import { getProjects } from '@/features/projects/public';
import { Assembler } from '@/features/services/components/assembler';
import { PackageFinder } from '@/features/services/components/package-finder';
import { Toolboard } from '@/features/services/components/toolboard';
import { assemblerCatalog } from '@/features/services/domain/assembler-view';
import { finderOptions } from '@/features/services/domain/finder';
import { lowestPrice } from '@/features/services/domain/pricing';
import { getServices } from '@/features/services/public';
import { ComingSoon } from '@/features/site/components/coming-soon';
import { getSiteContext, getSiteSettings, siteOpen } from '@/features/site/public';
import { richTextContext } from '@/features/site/rich-text-context';
import { templateHref, whatsappHref } from '@/features/site/whatsapp';
import { formatRupiah } from '@/lib/format';
import { itemListNode, pageGraph } from '@/lib/seo/json-ld';
import { buildMetadata } from '@/lib/seo/metadata';

const HOME_FAQS = 5;
const HOME_PROJECTS = 3;

export async function generateMetadata(): Promise<Metadata> {
  if (!siteOpen) return {};
  return buildMetadata(await getSiteContext(), {
    path: '/',
    title: homeCopy.seo.title,
    seo: { ...homeCopy.seo, noindex: false },
  });
}

export default async function HomePage() {
  if (!siteOpen) return <ComingSoon />;
  const [settings, services, groups, projects, site] = await Promise.all([
    getSiteSettings(),
    getServices(),
    getFaqGroups(),
    getProjects(),
    getSiteContext(),
  ]);
  const faqs = groups.flatMap(({ items }) => items).slice(0, HOME_FAQS);
  const website = services.find((service) => service.category === 'website');
  const catalog = assemblerCatalog(website);
  const price = website === undefined ? null : lowestPrice(website);
  const options = finderOptions(services);
  const whatsapp = templateHref(settings, 'beranda');
  const context = richTextContext(settings);
  return (
    <main id="konten-utama">
      <JsonLd
        graph={pageGraph(site, {
          path: '/',
          name: homeCopy.seo.title,
          description: homeCopy.seo.description,
          crumbs: [],
          nodes: services.length === 0 ? [] : [itemListNode(site, '/', services)],
        })}
      />
      <section className="pegboard">
        <div className="shell grid gap-10 py-10 md:py-16 lg:grid-cols-12 lg:items-center lg:gap-12">
          <div className="grid gap-6 lg:col-span-5">
            <h1 className="type-display">{homeCopy.title}</h1>
            <p className="type-body text-lg">
              {homeCopy.intro} {price === null ? null : `Website mulai ${formatRupiah(price)}. `}
              {homeCopy.promise}
            </p>
            <div className="flex flex-wrap gap-4">
              <WhatsAppLink href={whatsapp}>Tanya harga lewat WhatsApp</WhatsAppLink>
              {services.length === 0 ? null : (
                <SiteLink href="/harga" className="cta cta-quiet cut-plate outlined cut-sm">
                  Lihat paket
                </SiteLink>
              )}
            </div>
          </div>
          {catalog === null ? null : (
            <div className="lg:col-span-7">
              <Assembler catalog={catalog} />
            </div>
          )}
        </div>
      </section>
      {services.length === 0 ? null : (
        <section className="shell band grid gap-8">
          <h2 className="type-h2">{homeCopy.toolboard}</h2>
          <Toolboard services={services} />
        </section>
      )}
      <section className="border-y-2 border-line bg-surface">
        <div className="shell band grid gap-12">
          <div className="grid gap-3">
            <h2 className="type-h2 title-measure">{homeCopy.process.title}</h2>
            <p className="type-body text-ink-muted">{homeCopy.process.intro}</p>
          </div>
          <ProcessSteps />
        </div>
      </section>
      {projects.length === 0 ? null : (
        <section className="shell band grid gap-8">
          <div className="grid gap-3">
            <h2 className="type-h2">{portfolioCopy.title}</h2>
            <p className="type-body text-ink-muted">{portfolioCopy.intro}</p>
          </div>
          <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {projects.slice(0, HOME_PROJECTS).map((project) => (
              <ProjectCard key={project.path} project={project} heading="h3" />
            ))}
          </ul>
          <p>
            <SiteLink
              href="/portofolio"
              className="inline-flex min-h-11 items-center text-link underline"
            >
              Lihat semua contoh pekerjaan
            </SiteLink>
          </p>
        </section>
      )}
      {options.length === 0 ? null : (
        <section id="penentu-paket" className="shell band grid gap-10">
          <div className="grid gap-3">
            <h2 className="type-h2">{homeCopy.finder.title}</h2>
            <p className="type-body text-ink-muted">{homeCopy.finder.intro}</p>
          </div>
          <PackageFinder
            options={options}
            brand={settings.brand.name}
            whatsappBase={whatsappHref(settings, '')}
          />
        </section>
      )}
      {faqs.length === 0 ? null : (
        <section className="shell band grid gap-8 border-t-2 border-line lg:grid-cols-12">
          <div className="grid content-start gap-3 lg:col-span-4">
            <h2 className="type-h2">{homeCopy.faq}</h2>
            <p>
              <SiteLink
                href="/faq"
                className="inline-flex min-h-11 items-center text-link underline"
              >
                {faqCopy.more}
              </SiteLink>
            </p>
          </div>
          <div className="lg:col-span-8">
            <FaqList
              items={faqs.map(({ slug, question, answer }) => ({
                slug,
                question,
                answer: <RichText doc={answer} context={context} />,
              }))}
            />
          </div>
        </section>
      )}
      <ClosingBand {...homeCopy.closing}>
        <WhatsAppLink href={whatsapp}>Tanya harga lewat WhatsApp</WhatsAppLink>
      </ClosingBand>
    </main>
  );
}
