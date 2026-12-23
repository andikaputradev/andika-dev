import type { ServerEnv } from '@/config/env.schema';
import { mediaEnvironment } from '@/lib/media/environment';
import type { MediaNamespace } from '@/lib/media/public-id';

export interface AppConfig {
  authSecret: string;
  authBaseUrl: string;
  siteUrl: string;
  siteStage: ServerEnv['SITE_STAGE'];
  siteIndexing: ServerEnv['SITE_INDEXING'];
  deployed: boolean;
  previewTokenSecret: string;
  cronSecret: string;
  media: {
    driver: ServerEnv['MEDIA_DRIVER'];
    namespace: MediaNamespace;
    cloudName: string;
    apiKey: string;
    apiSecret: string;
    videoEnabled: boolean;
    uploadsEnabled: boolean;
  };
}

export function configFromEnv(env: ServerEnv): AppConfig {
  return {
    authSecret: env.BETTER_AUTH_SECRET,
    authBaseUrl: env.BETTER_AUTH_URL,
    siteUrl: env.SITE_URL,
    siteStage: env.SITE_STAGE,
    siteIndexing: env.SITE_INDEXING,
    deployed: env.VERCEL_ENV === 'preview' || env.VERCEL_ENV === 'production',
    previewTokenSecret: env.PREVIEW_TOKEN_SECRET,
    cronSecret: env.CRON_SECRET,
    media: {
      driver: env.MEDIA_DRIVER,
      namespace: { root: env.CLOUDINARY_ROOT_FOLDER, env: mediaEnvironment(env.VERCEL_ENV) },
      cloudName: env.CLOUDINARY_CLOUD_NAME,
      apiKey: env.CLOUDINARY_API_KEY,
      apiSecret: env.CLOUDINARY_API_SECRET,
      videoEnabled: env.MEDIA_VIDEO_ENABLED,
      uploadsEnabled: env.MEDIA_UPLOADS_ENABLED,
    },
  };
}
