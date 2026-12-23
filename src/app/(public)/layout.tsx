import type { ReactNode } from 'react';
import { ThemeRoot } from '@/components/providers/theme-root';
import { WhatsAppLink } from '@/components/site/whatsapp-link';
import { getServices } from '@/features/services/public';
import { DraftBanner } from '@/features/site/components/draft-banner';
import { SiteFooter } from '@/features/site/components/site-footer';
import { SiteHeader } from '@/features/site/components/site-header';
import { activeDraftPath, getNavigation, getSiteSettings, siteOpen } from '@/features/site/public';
import { templateHref } from '@/features/site/whatsapp';

export const revalidate = 300;

export default async function PublicLayout({ children }: Readonly<{ children: ReactNode }>) {
  if (!siteOpen) return <ThemeRoot>{children}</ThemeRoot>;
  const [settings, navigation, services, draft] = await Promise.all([
    getSiteSettings(),
    getNavigation(),
    getServices(),
    activeDraftPath(),
  ]);
  const whatsapp = templateHref(settings, 'beranda');
  return (
    <ThemeRoot>
      {draft === null ? null : <DraftBanner path={draft} />}
      <SiteHeader brand={settings.brand.name} links={navigation.header} whatsapp={whatsapp} />
      {children}
      <SiteFooter
        settings={settings}
        navigation={navigation}
        services={services.map(({ name, path }) => ({ name, path }))}
        whatsapp={whatsapp}
      />
      <div className="contact-bar">
        <WhatsAppLink href={whatsapp} className="w-full">
          Tanya harga lewat WhatsApp
        </WhatsAppLink>
      </div>
    </ThemeRoot>
  );
}
