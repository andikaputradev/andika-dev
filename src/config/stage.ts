import type { ServerEnv } from './env.schema';

export function isDesignGalleryEnabled(env: Pick<ServerEnv, 'SITE_STAGE' | 'VERCEL_ENV'>): boolean {
  return env.SITE_STAGE === 'preview' && env.VERCEL_ENV !== 'production';
}
