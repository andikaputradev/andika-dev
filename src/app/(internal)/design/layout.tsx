import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { ThemeRoot } from '@/components/providers/theme-root';
import { requireDesignGallery } from './gate';
import './board.css';

export async function generateMetadata(): Promise<Metadata> {
  await requireDesignGallery();
  return {
    title: 'Galeri desain',
    robots: { index: false, follow: false, nocache: true },
  };
}

export default async function DesignLayout({ children }: Readonly<{ children: ReactNode }>) {
  await requireDesignGallery();
  return <ThemeRoot>{children}</ThemeRoot>;
}
