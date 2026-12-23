import type { ReactNode } from 'react';
import { SiteShell } from '@/features/site/site-shell';

export const revalidate = 300;

export default function PublicLayout({ children }: Readonly<{ children: ReactNode }>) {
  return <SiteShell>{children}</SiteShell>;
}
