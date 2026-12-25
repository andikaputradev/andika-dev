import { LogoAp } from '@/components/brand/logo-ap';
import { NavLink } from '@/components/site/nav-link';
import { SiteLink } from '@/components/site/site-link';
import { WhatsAppLink } from '@/components/site/whatsapp-link';
import type { NavigationDto } from '@/features/content/dto';

export function SiteHeader({
  brand,
  links,
  whatsapp,
}: Readonly<{ brand: string; links: NavigationDto['header']; whatsapp: string }>) {
  return (
    <header className="border-b-2 border-line">
      <div className="shell flex flex-wrap items-center gap-x-4 gap-y-1 py-3 md:gap-x-8">
        <SiteLink
          href="/"
          className="mr-auto inline-flex min-h-11 items-center gap-3 font-bold text-ink no-underline"
        >
          <LogoAp className="h-8 w-auto" role="presentation" aria-hidden="true" />
          {brand}
        </SiteLink>
        {links.length === 0 ? null : (
          <nav aria-label="Utama" className="order-last w-full md:order-none md:w-auto">
            <ul className="flex flex-wrap gap-x-6">
              {links.map((link) => (
                <li key={link.href}>
                  <NavLink {...link} />
                </li>
              ))}
            </ul>
          </nav>
        )}
        <WhatsAppLink href={whatsapp}>
          <span className="sr-only md:not-sr-only">Tanya harga</span>
        </WhatsAppLink>
      </div>
    </header>
  );
}
