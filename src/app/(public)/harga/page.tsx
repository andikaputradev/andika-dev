import type { Metadata } from 'next';
import { JsonLd } from '@/components/seo/json-ld';
import { Breadcrumbs } from '@/components/site/breadcrumbs';
import { ClosingBand } from '@/components/site/closing-band';
import { SiteLink } from '@/components/site/site-link';
import { WhatsAppLink } from '@/components/site/whatsapp-link';
import { homeCopy } from '@/content/home';
import { costFactors, excludedCosts, pricingCopy } from '@/content/pricing';
import { AddOnList } from '@/features/services/components/add-on-list';
import { PackageFinder } from '@/features/services/components/package-finder';
import { PriceTable } from '@/features/services/components/price-table';
import { finderOptions } from '@/features/services/domain/finder';
import { addOns } from '@/features/services/domain/pricing';
import { getServices } from '@/features/services/public';
import { MissingPage } from '@/features/site/components/missing-page';
import { getSiteContext, getSiteSettings } from '@/features/site/public';
import { templateHref, whatsappHref } from '@/features/site/whatsapp';
import { pageGraph, serviceNode } from '@/lib/seo/json-ld';
import { buildMetadata, missingPage } from '@/lib/seo/metadata';

const path = '/harga';
const crumbs = [
  { name: 'Beranda', path: '/' },
  { name: 'Harga', path },
];

async function pricedServices() {
  return (await getServices()).filter((service) => service.packages.length > 0);
}

export async function generateMetadata(): Promise<Metadata> {
  if ((await pricedServices()).length === 0) return missingPage;
  return buildMetadata(await getSiteContext(), {
    path,
    title: pricingCopy.title,
    seo: { ...pricingCopy.seo, noindex: false },
  });
}

export default async function PricingPage() {
  const services = await pricedServices();
  if (services.length === 0) return <MissingPage />;
  const [settings, site] = await Promise.all([getSiteSettings(), getSiteContext()]);
  const options = finderOptions(services);
  const extras = services.flatMap(addOns);
  const whatsapp = templateHref(settings, 'harga');
  return (
    <main id="konten-utama">
      <JsonLd
        graph={pageGraph(site, {
          path,
          name: pricingCopy.title,
          description: pricingCopy.seo.description,
          crumbs,
          nodes: services.map((service) => serviceNode(site, service)),
        })}
      />
      <div className="shell grid gap-6 pt-6 pb-12">
        <Breadcrumbs crumbs={crumbs} />
        <h1 className="type-display title-measure">{pricingCopy.title}</h1>
        <p className="type-body text-lg">{pricingCopy.intro}</p>
        <nav aria-label="Harga per layanan">
          <ul className="flex flex-wrap gap-x-6">
            {services.map(({ slug, name }) => (
              <li key={slug}>
                <a
                  href={`#${slug}`}
                  className="inline-flex min-h-11 items-center text-link underline"
                >
                  {name}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      {services.map((service) => (
        <section key={service.slug} id={service.slug} className="shell grid gap-5 pb-14">
          <h2 className="type-h2">{service.name}</h2>
          <PriceTable service={service} />
          <p>
            <SiteLink
              href={service.path}
              className="inline-flex min-h-11 items-center text-link underline"
            >
              Isi paket, syarat, dan garansi {service.name}
            </SiteLink>
          </p>
        </section>
      ))}
      {extras.length === 0 ? null : (
        <section className="shell grid gap-5 pb-14">
          <h2 className="type-h2">Tambahan</h2>
          <AddOnList items={extras} />
        </section>
      )}
      {options.length === 0 ? null : (
        <section id="penentu-paket" className="border-y-2 border-line bg-surface">
          <div className="shell band grid gap-10">
            <div className="grid gap-3">
              <h2 className="type-h2">{homeCopy.finder.title}</h2>
              <p className="type-body text-ink-muted">{homeCopy.finder.intro}</p>
            </div>
            <PackageFinder
              options={options}
              brand={settings.brand.name}
              whatsappBase={whatsappHref(settings, '')}
            />
          </div>
        </section>
      )}
      <div className="shell band grid gap-12 lg:grid-cols-12">
        <section className="grid content-start gap-6 lg:col-span-7">
          <h2 className="type-h2">Yang membuat harga naik atau turun</h2>
          <dl className="grid gap-5">
            {costFactors.map(({ title, detail }) => (
              <div key={title} className="border-t-2 border-line pt-3">
                <dt className="font-bold">{title}</dt>
                <dd className="type-body mt-1">{detail}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section className="grid content-start gap-6 lg:col-span-5">
          <h2 className="type-h2">Di luar harga paket</h2>
          <ul className="grid gap-3">
            {excludedCosts.map((item) => (
              <li key={item} className="border-t border-line-soft pt-3">
                {item}
              </li>
            ))}
          </ul>
        </section>
      </div>
      <ClosingBand {...homeCopy.closing}>
        <WhatsAppLink href={whatsapp}>Tanya harga lewat WhatsApp</WhatsAppLink>
      </ClosingBand>
    </main>
  );
}
