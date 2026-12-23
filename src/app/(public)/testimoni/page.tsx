import type { Metadata } from 'next';
import { JsonLd } from '@/components/seo/json-ld';
import { Breadcrumbs } from '@/components/site/breadcrumbs';
import { ClosingBand } from '@/components/site/closing-band';
import { WhatsAppLink } from '@/components/site/whatsapp-link';
import { testimonialsCopy } from '@/content/testimonials';
import { MissingPage } from '@/features/site/components/missing-page';
import { getSiteContext, getSiteSettings } from '@/features/site/public';
import { templateHref } from '@/features/site/whatsapp';
import { TestimonialCard } from '@/features/testimonials/components/testimonial-card';
import { getTestimonials } from '@/features/testimonials/public';
import { pageGraph } from '@/lib/seo/json-ld';
import { buildMetadata, missingPage } from '@/lib/seo/metadata';

const path = '/testimoni';
const crumbs = [
  { name: 'Beranda', path: '/' },
  { name: 'Testimoni', path },
];

export async function generateMetadata(): Promise<Metadata> {
  if ((await getTestimonials()).length === 0) return missingPage;
  return buildMetadata(await getSiteContext(), {
    path,
    title: testimonialsCopy.title,
    seo: { ...testimonialsCopy.seo, noindex: false },
  });
}

export default async function TestimonialsPage() {
  const items = await getTestimonials();
  if (items.length === 0) return <MissingPage />;
  const [site, settings] = await Promise.all([getSiteContext(), getSiteSettings()]);
  return (
    <main id="konten-utama">
      <JsonLd
        graph={pageGraph(site, {
          path,
          name: testimonialsCopy.title,
          description: testimonialsCopy.seo.description,
          crumbs,
          nodes: [],
        })}
      />
      <div className="shell grid gap-10 pt-6 pb-20">
        <div className="grid gap-6">
          <Breadcrumbs crumbs={crumbs} />
          <h1 className="type-display title-measure">{testimonialsCopy.title}</h1>
          <p className="type-body text-lg">{testimonialsCopy.intro}</p>
        </div>
        <ul className="gap-12 lg:columns-2">
          {items.map((item) => (
            <TestimonialCard key={item.id} item={item} />
          ))}
        </ul>
      </div>
      <ClosingBand {...testimonialsCopy.closing}>
        <WhatsAppLink href={templateHref(settings, 'portofolio')}>
          Minta contoh serupa lewat WhatsApp
        </WhatsAppLink>
      </ClosingBand>
    </main>
  );
}
