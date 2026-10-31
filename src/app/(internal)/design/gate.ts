import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { env } from '@/config/env';
import { isDesignGalleryEnabled } from '@/config/stage';

export async function requireDesignGallery(): Promise<void> {
  await connection();
  if (!isDesignGalleryEnabled(env)) {
    notFound();
  }
}
