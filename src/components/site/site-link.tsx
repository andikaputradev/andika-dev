import type { Route } from 'next';
import Link from 'next/link';
import type { AriaAttributes, ReactNode } from 'react';
import { needsFullLoad } from '@/lib/routes';

interface SiteLinkProps {
  href: string;
  className?: string;
  rel?: string;
  'aria-current'?: AriaAttributes['aria-current'] | undefined;
  children: ReactNode;
}

export function SiteLink({ href, ...props }: Readonly<SiteLinkProps>) {
  return needsFullLoad(href) ? (
    <a href={href} {...props} />
  ) : (
    <Link href={href as Route} {...props} />
  );
}
