import { MotionToggle } from '@/components/site/motion-toggle';
import { SiteLink } from '@/components/site/site-link';
import { ThemeToggle } from '@/components/theme/theme-toggle';
import type { NavigationDto } from '@/features/content/dto';
import type { SettingValues } from '@/features/settings/registry';

const linkClass = 'inline-flex min-h-8 items-center text-link underline';

function formatPhone(digits: string): string {
  return `+${digits.slice(0, 2)} ${digits.slice(2, 5)}-${digits.slice(5, 9)}-${digits.slice(9)}`;
}

export function SiteFooter({
  settings,
  navigation,
  services,
  whatsapp,
}: Readonly<{
  settings: Pick<SettingValues, 'brand' | 'contact' | 'social' | 'publication'>;
  navigation: NavigationDto;
  services: readonly { name: string; path: string }[];
  whatsapp: string;
}>) {
  const { brand, contact, social, publication } = settings;
  return (
    <footer className="border-t-2 border-line bg-surface">
      <div className="shell grid gap-10 py-12 md:grid-cols-2 lg:grid-cols-4">
        <section aria-labelledby="kaki-kontak" className="grid content-start gap-2">
          <h2 id="kaki-kontak" className="font-bold">
            {brand.name}
          </h2>
          <p>Jasa milik {brand.owner}.</p>
          <p>
            {publication.publicAddressVisible && contact.address !== null
              ? contact.address
              : contact.domicile}
          </p>
          <p>Melayani {contact.serviceArea}.</p>
          <ul>
            <li>
              <a href={whatsapp} target="_blank" rel="noopener noreferrer" className={linkClass}>
                WhatsApp {formatPhone(contact.whatsapp)}
              </a>
            </li>
            <li>
              <a href={`mailto:${contact.email}`} className={`${linkClass} break-all`}>
                {contact.email}
              </a>
            </li>
          </ul>
        </section>
        {services.length === 0 ? null : (
          <nav aria-labelledby="kaki-layanan" className="grid content-start gap-2">
            <h2 id="kaki-layanan" className="font-bold">
              Layanan
            </h2>
            <ul>
              {services.map(({ name, path }) => (
                <li key={path}>
                  <SiteLink href={path} className={linkClass}>
                    {name}
                  </SiteLink>
                </li>
              ))}
            </ul>
          </nav>
        )}
        <nav aria-labelledby="kaki-halaman" className="grid content-start gap-2">
          <h2 id="kaki-halaman" className="font-bold">
            Halaman
          </h2>
          <ul>
            {[{ label: 'Beranda', href: '/' }, ...navigation.header, ...navigation.footer].map(
              ({ label, href }) => (
                <li key={href}>
                  <SiteLink href={href} className={linkClass}>
                    {label}
                  </SiteLink>
                </li>
              ),
            )}
            {social.links.map(({ label, url }) => (
              <li key={url}>
                <a href={url} rel="me noopener noreferrer" className={linkClass}>
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <section aria-labelledby="kaki-tampilan" className="grid content-start gap-3">
          <h2 id="kaki-tampilan" className="font-bold">
            Tampilan
          </h2>
          <ThemeToggle className="justify-self-start" />
          <MotionToggle />
        </section>
      </div>
    </footer>
  );
}
