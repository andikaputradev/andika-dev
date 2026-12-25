import type { Metadata } from 'next';
import { JsonLd } from '@/components/seo/json-ld';
import { Breadcrumbs } from '@/components/site/breadcrumbs';
import { ClosingBand } from '@/components/site/closing-band';
import { FaqList } from '@/components/site/faq-list';
import { SiteLink } from '@/components/site/site-link';
import { WhatsAppLink } from '@/components/site/whatsapp-link';
import { faqCopy } from '@/content/faq';
import { RichText } from '@/features/content/render/rich-text';
import { getFaqGroups } from '@/features/faq/public';
import { getServices } from '@/features/services/public';
import { MissingPage } from '@/features/site/components/missing-page';
import { getSiteContext, getSiteSettings } from '@/features/site/public';
import { richTextContext } from '@/features/site/rich-text-context';
import { templateHref } from '@/features/site/whatsapp';
import { pageGraph } from '@/lib/seo/json-ld';
import { buildMetadata, missingPage } from '@/lib/seo/metadata';

const path = '/faq';
const crumbs = [
  { name: 'Beranda', path: '/' },
  { name: 'Tanya jawab', path },
];

export async function generateMetadata(): Promise<Metadata> {
  if ((await getFaqGroups()).length === 0) return missingPage;
  return buildMetadata(await getSiteContext(), {
    path,
    title: faqCopy.title,
    seo: { ...faqCopy.seo, noindex: false },
  });
}

export default async function FaqPage() {
  const groups = await getFaqGroups();
  if (groups.length === 0) return <MissingPage />;
  const [site, settings, services] = await Promise.all([
    getSiteContext(),
    getSiteSettings(),
    getServices(),
  ]);
  const context = richTextContext(settings);
  return (
    <main id="konten-utama">
      <JsonLd
        graph={pageGraph(site, {
          path,
          name: faqCopy.title,
          description: faqCopy.seo.description,
          crumbs,
          nodes: [],
        })}
      />
      <div className="shell grid gap-12 pt-6 pb-20">
        <div className="grid gap-6">
          <Breadcrumbs crumbs={crumbs} />
          <h1 className="type-display title-measure">{faqCopy.title}</h1>
          <p className="type-body text-lg">{faqCopy.intro}</p>
        </div>
        {groups.map(({ label, items }) => (
          <section key={label} className="grid gap-5 lg:grid-cols-12">
            <h2 className="type-h2 lg:col-span-4">{label}</h2>
            <div className="lg:col-span-8">
              <FaqList
                items={items.map(({ slug, question, answer }) => ({
                  slug,
                  question,
                  answer: <RichText doc={answer} context={context} />,
                }))}
              />
            </div>
          </section>
        ))}
        {services.length === 0 ? null : (
          <nav aria-labelledby="tanya-layanan" className="grid gap-1 border-t-2 border-line pt-5">
            <h2 id="tanya-layanan" className="type-body">
              {faqCopy.perService}
            </h2>
            <ul className="flex flex-wrap gap-x-6">
              {services.map((service) => (
                <li key={service.path}>
                  <SiteLink
                    href={service.path}
                    className="inline-flex min-h-11 items-center text-link underline"
                  >
                    {service.name}
                  </SiteLink>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </div>
      <ClosingBand {...faqCopy.closing}>
        <WhatsAppLink href={templateHref(settings, 'umum')}>Tanya lewat WhatsApp</WhatsAppLink>
      </ClosingBand>
    </main>
  );
}
