import type { Metadata } from 'next';
import { SiteLink } from '@/components/site/site-link';
import { WhatsAppLink } from '@/components/site/whatsapp-link';
import { contactCopy } from '@/content/contact';
import { MissingPage } from '@/features/site/components/missing-page';
import { getSiteContext, getSiteSettings, siteOpen } from '@/features/site/public';
import { whatsappHref } from '@/features/site/whatsapp';
import { THANK_YOU_PATH } from '@/lib/routes';
import { buildMetadata, missingPage } from '@/lib/seo/metadata';

const { thanks } = contactCopy;

export async function generateMetadata(): Promise<Metadata> {
  if (!siteOpen) return missingPage;
  return buildMetadata(await getSiteContext(), {
    path: THANK_YOU_PATH,
    title: thanks.title,
    seo: { ...thanks.seo, noindex: true },
  });
}

export default async function ThankYouPage() {
  if (!siteOpen) return <MissingPage />;
  const settings = await getSiteSettings();
  return (
    <main id="konten-utama" className="shell band grid content-start justify-items-start gap-6">
      <h1 className="type-display title-measure">{thanks.title}</h1>
      <p className="type-body text-lg">{thanks.detail}</p>
      <WhatsAppLink
        href={whatsappHref(settings, `Halo ${settings.brand.name}, ${thanks.whatsappMessage}`)}
      >
        Lanjutkan di WhatsApp
      </WhatsAppLink>
      <SiteLink href="/" className="inline-flex min-h-11 items-center text-link underline">
        Kembali ke beranda
      </SiteLink>
    </main>
  );
}
