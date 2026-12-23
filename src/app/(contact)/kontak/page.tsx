import type { Metadata } from 'next';
import { JsonLd } from '@/components/seo/json-ld';
import { Breadcrumbs } from '@/components/site/breadcrumbs';
import { WhatsAppLink } from '@/components/site/whatsapp-link';
import { contactCopy } from '@/content/contact';
import { ContactForm } from '@/features/leads/components/contact-form';
import { getContactForm } from '@/features/leads/public';
import { needQuerySchema } from '@/features/leads/submission';
import { MissingPage } from '@/features/site/components/missing-page';
import { getSiteContext, getSiteSettings, siteOpen } from '@/features/site/public';
import { templateHref, whatsappHref } from '@/features/site/whatsapp';
import { formatPhone } from '@/lib/phone';
import { CONTACT_PATH } from '@/lib/routes';
import { pageGraph } from '@/lib/seo/json-ld';
import { buildMetadata, missingPage } from '@/lib/seo/metadata';

const crumbs = [
  { name: 'Beranda', path: '/' },
  { name: 'Kontak', path: CONTACT_PATH },
];

export async function generateMetadata(): Promise<Metadata> {
  if (!siteOpen) return missingPage;
  return buildMetadata(await getSiteContext(), {
    path: CONTACT_PATH,
    title: contactCopy.title,
    seo: { ...contactCopy.seo, noindex: false },
  });
}

export default async function ContactPage({ searchParams }: PageProps<'/kontak'>) {
  if (!siteOpen) return <MissingPage />;
  const [query, site, settings, form] = await Promise.all([
    searchParams,
    getSiteContext(),
    getSiteSettings(),
    getContactForm(),
  ]);
  const { layanan, paket } = needQuerySchema.parse(query);
  const known = form?.needs.find(({ slug }) => slug === layanan);
  const { brand, contact } = settings;
  return (
    <main id="konten-utama" className="shell grid gap-10 pt-6 pb-20">
      <JsonLd
        graph={pageGraph(site, {
          path: CONTACT_PATH,
          type: 'ContactPage',
          name: contactCopy.title,
          description: contactCopy.seo.description,
          crumbs,
          nodes: [],
        })}
      />
      <Breadcrumbs crumbs={crumbs} />
      <div className="grid gap-12 lg:grid-cols-12">
        <div className="grid content-start gap-8 lg:col-span-5">
          <h1 className="type-display title-measure">{contactCopy.title}</h1>
          <p className="type-body text-lg">{contactCopy.intro}</p>
          <section aria-labelledby="jalur-langsung" className="grid justify-items-start gap-4">
            <h2 id="jalur-langsung" className="type-h3">
              {contactCopy.direct.title}
            </h2>
            <p>{contactCopy.direct.detail}</p>
            <WhatsAppLink href={templateHref(settings, 'umum')}>
              WhatsApp {formatPhone(contact.whatsapp)}
            </WhatsAppLink>
            <a
              href={`mailto:${contact.email}`}
              className="inline-flex min-h-11 items-center text-link break-all underline"
            >
              {contact.email}
            </a>
          </section>
        </div>
        <section
          aria-labelledby="judul-formulir"
          className="cut-plate outlined cut-lg grid content-start gap-6 self-start p-6 md:p-8 lg:col-span-7"
        >
          <div className="grid gap-2">
            <h2 id="judul-formulir" className="type-h2">
              {contactCopy.form.title}
            </h2>
            <p className="text-ink-muted">
              {form === null ? contactCopy.form.closed : contactCopy.form.detail}
            </p>
            <noscript>
              <p className="font-bold">{contactCopy.form.noScript}</p>
            </noscript>
          </div>
          {form === null ? null : (
            <ContactForm
              {...form}
              initial={{
                need: known?.slug ?? '',
                pack: known?.packages.some(({ slug }) => slug === paket) ? (paket ?? '') : '',
              }}
              whatsapp={whatsappHref(
                settings,
                `Halo ${brand.name}, ${contactCopy.form.whatsappMessage}`,
              )}
            />
          )}
        </section>
      </div>
    </main>
  );
}
