import type { ReactNode } from 'react';
import { ThemeRoot } from '@/components/providers/theme-root';

export default function PublicLayout({ children }: Readonly<{ children: ReactNode }>) {
  return <ThemeRoot>{children}</ThemeRoot>;
}
