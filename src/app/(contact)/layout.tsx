import { headers } from 'next/headers';
import type { ReactNode } from 'react';
import { SiteShell } from '@/features/site/site-shell';

export default async function ContactLayout({ children }: Readonly<{ children: ReactNode }>) {
  const nonce = (await headers()).get('x-nonce') ?? undefined;
  return (
    <SiteShell nonce={nonce} contactBar={false}>
      {children}
    </SiteShell>
  );
}
