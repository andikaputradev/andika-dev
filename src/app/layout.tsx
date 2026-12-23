import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { env } from '@/config/env';
import { indexingOpen } from '@/config/indexing';
import { siteConfig } from '@/config/site';
import { themeColors } from '@/config/theme';
import { archivo } from './fonts';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(env.SITE_URL),
  title: { default: siteConfig.name, template: `%s | ${siteConfig.name}` },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  robots: indexingOpen(env)
    ? { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 }
    : { index: false, follow: false, nocache: true },
  openGraph: { locale: 'id_ID', type: 'website', siteName: siteConfig.name },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  colorScheme: 'light dark',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: themeColors.light },
    { media: '(prefers-color-scheme: dark)', color: themeColors.dark },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="id" className={archivo.variable} suppressHydrationWarning>
      <body className="min-h-dvh font-sans antialiased">
        <a href="#konten-utama" className="skip-link">
          Lewati ke konten utama
        </a>
        {children}
      </body>
    </html>
  );
}
