import { ThemeProvider } from 'next-themes';
import type { ReactNode } from 'react';
import { ThemeColorSync } from '@/components/theme/theme-color-sync';

export function ThemeRoot({ nonce, children }: Readonly<{ nonce?: string; children: ReactNode }>) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
      {...(nonce === undefined ? {} : { nonce })}
    >
      <ThemeColorSync />
      {children}
    </ThemeProvider>
  );
}
