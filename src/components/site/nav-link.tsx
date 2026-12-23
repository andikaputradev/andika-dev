'use client';

import { usePathname } from 'next/navigation';
import { SiteLink } from './site-link';

export function NavLink({ href, label }: Readonly<{ href: string; label: string }>) {
  const pathname = usePathname();
  const current =
    pathname === href ? 'page' : pathname.startsWith(`${href}/`) ? ('true' as const) : undefined;
  return (
    <SiteLink href={href} className="nav-link" aria-current={current}>
      {label}
    </SiteLink>
  );
}
