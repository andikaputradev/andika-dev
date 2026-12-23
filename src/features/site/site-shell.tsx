import type { ReactNode } from 'react';
import { ThemeRoot } from '@/components/providers/theme-root';
import { WhatsAppLink } from '@/components/site/whatsapp-link';
import { getServices } from '@/features/services/public';
import { Measurement } from '@/features/measurement/components/measurement';
import { measurementActive } from '@/features/measurement/public';
import { DraftBanner } from './components/draft-banner';
import { SiteFooter } from './components/site-footer';
import { SiteHeader } from './components/site-header';
import { activeDraftPath, getNavigation, getSiteSettings, siteOpen } from './public';
import { templateHref } from './whatsapp';

export async function SiteShell({
  nonce,
  contactBar = true,
  children,
}: Readonly<{ nonce?: string | undefined; contactBar?: boolean; children: ReactNode }>) {
  const theme = nonce === undefined ? {} : { nonce };
  if (!siteOpen) return <ThemeRoot {...theme}>{children}</ThemeRoot>;
  const [settings, navigation, services, draft] = await Promise.all([
    getSiteSettings(),
    getNavigation(),
    getServices(),
    activeDraftPath(),
  ]);
  const whatsapp = templateHref(settings, 'beranda');
  return (
    <ThemeRoot {...theme}>
      {draft === null ? null : <DraftBanner path={draft} />}
      {draft === null && measurementActive() ? <Measurement /> : null}
      <SiteHeader brand={settings.brand.name} links={navigation.header} whatsapp={whatsapp} />
      {children}
      <SiteFooter
        settings={settings}
        navigation={navigation}
        services={services.map(({ name, path }) => ({ name, path }))}
        whatsapp={whatsapp}
      />
      {contactBar ? (
        <div className="contact-bar">
          <WhatsAppLink href={whatsapp} className="w-full">
            Tanya harga lewat WhatsApp
          </WhatsAppLink>
        </div>
      ) : null}
    </ThemeRoot>
  );
}
