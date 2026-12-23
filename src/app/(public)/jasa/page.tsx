import type { Metadata } from 'next';
import { JsonLd } from '@/components/seo/json-ld';
import { Breadcrumbs } from '@/components/site/breadcrumbs';
import { ClosingBand } from '@/components/site/closing-band';
import { SiteLink } from '@/components/site/site-link';
import { WhatsAppLink } from '@/components/site/whatsapp-link';
import { homeCopy } from '@/content/home';
import { servicesCopy } from '@/content/services';
import { mainPackages, startingPrice } from '@/features/services/domain/pricing';
import { finderOptions } from '@/features/services/domain/finder';
import { getServices } from '@/features/services/public';
import { MissingPage } from '@/features/site/components/missing-page';
import { getSiteContext, getSiteSettings } from '@/features/site/public';
import { templateHref } from '@/features/site/whatsapp';
import { itemListNode, pageGraph } from '@/lib/seo/json-ld';
import { buildMetadata, missingPage } from '@/lib/seo/metadata';

const path = '/jasa';
const crumbs = [
  { name: 'Beranda', path: '/' },
  { name: 'Jasa', path },
];

export async function generateMetadata(): Promise<Metadata> {
  if ((await getServices()).length === 0) return missingPage;
  return buildMetadata(await getSiteContext(), {
    path,
    title: servicesCopy.title,
    seo: { ...servicesCopy.seo, noindex: false },
  });
}

export default async function ServicesPage() {
  const services = await getServices();
  if (services.length === 0) return <MissingPage />;
  const [settings, site] = await Promise.all([getSiteSettings(), getSiteContext()]);
  return (
    <main id="konten-utama">
      <JsonLd
        graph={pageGraph(site, {
          path,
          type: 'CollectionPage',
          name: servicesCopy.title,
          description: servicesCopy.seo.description,
          crumbs,
          nodes: [itemListNode(site, path, services)],
        })}
      />
      <div className="shell grid gap-6 pt-6 pb-10">
        <Breadcrumbs crumbs={crumbs} />
        <h1 className="type-display title-measure">{servicesCopy.title}</h1>
        <p className="type-body text-lg">{servicesCopy.intro}</p>
        {finderOptions(services).length === 0 ? null : (
          <p>
            <SiteLink
              href="/harga#penentu-paket"
              className="cta cta-primary cut-plate outlined cut-sm"
            >
              Buka penentu paket
            </SiteLink>
          </p>
        )}
      </div>
      <div className="shell grid pb-16">
        {services.map((service) => {
          const price = startingPrice(service);
          return (
            <section
              key={service.slug}
              className="grid gap-4 border-t-2 border-line py-8 lg:grid-cols-12 lg:gap-8"
            >
              <div className="grid content-start gap-3 lg:col-span-4">
                <h2 className="type-h3">
                  <SiteLink
                    href={service.path}
                    className="inline-flex min-h-11 items-center text-link underline"
                  >
                    {service.name}
                  </SiteLink>
                </h2>
                {price === null ? null : <p className="ap-tag justify-self-start">{price}</p>}
              </div>
              <p className="type-body lg:col-span-4">{service.summary}</p>
              <ul className="grid content-start gap-2 lg:col-span-4">
                {mainPackages(service).map((item) => (
                  <li key={item.slug}>
                    <strong>{item.name}</strong>
                    <span className="block text-ink-muted">{item.audience}</span>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
      <ClosingBand {...homeCopy.closing}>
        <WhatsAppLink href={templateHref(settings, 'umum')}>Tanya lewat WhatsApp</WhatsAppLink>
      </ClosingBand>
    </main>
  );
}
