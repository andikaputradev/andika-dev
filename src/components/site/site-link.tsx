import type { Route } from 'next';
import Link from 'next/link';
import type { ComponentProps } from 'react';

type SiteLinkProps = Omit<ComponentProps<typeof Link>, 'href'> & { href: string };

export function SiteLink({ href, ...props }: SiteLinkProps) {
  return <Link href={href as Route} {...props} />;
}
