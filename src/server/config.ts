import type { ServerEnv } from '@/config/env.schema';
import { indexingOpen } from '@/config/indexing';
import { mediaEnvironment } from '@/lib/media/environment';
import type { MediaNamespace } from '@/lib/media/public-id';

export interface AppConfig {
  authSecret: string;
  authBaseUrl: string;
  siteUrl: string;
  siteStage: ServerEnv['SITE_STAGE'];
  indexing: boolean;
  indexNowKey: string | null;
  deployed: boolean;
  previewTokenSecret: string;
  cronSecret: string;
  ipHashSecret: string | null;
  analyticsMode: ServerEnv['ANALYTICS_MODE'];
  turnstile: { siteKey: string; secretKey: string } | null;
  leadEmail: { apiKey: string; to: string; from: string } | null;
  leadTelegram: { botToken: string; chatId: string } | null;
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

function turnstileFrom(env: ServerEnv): AppConfig['turnstile'] {
  const { TURNSTILE_SITE_KEY: siteKey, TURNSTILE_SECRET_KEY: secretKey } = env;
  return siteKey === undefined || secretKey === undefined ? null : { siteKey, secretKey };
}

function leadEmailFrom(env: ServerEnv): AppConfig['leadEmail'] {
  const { RESEND_API_KEY: apiKey, LEAD_NOTIFY_EMAIL_TO: to, LEAD_NOTIFY_EMAIL_FROM: from } = env;
  return apiKey === undefined || to === undefined || from === undefined
    ? null
    : { apiKey, to, from };
}

function leadTelegramFrom(env: ServerEnv): AppConfig['leadTelegram'] {
  const { TELEGRAM_BOT_TOKEN: botToken, TELEGRAM_CHAT_ID: chatId } = env;
  return botToken === undefined || chatId === undefined ? null : { botToken, chatId };
}

export function configFromEnv(env: ServerEnv): AppConfig {
  return {
    authSecret: env.BETTER_AUTH_SECRET,
    authBaseUrl: env.BETTER_AUTH_URL,
    siteUrl: env.SITE_URL,
    siteStage: env.SITE_STAGE,
    indexing: indexingOpen(env),
    indexNowKey:
      indexingOpen(env) && env.VERCEL_ENV === 'production' ? (env.INDEXNOW_KEY ?? null) : null,
    deployed: env.VERCEL_ENV === 'preview' || env.VERCEL_ENV === 'production',
    previewTokenSecret: env.PREVIEW_TOKEN_SECRET,
    cronSecret: env.CRON_SECRET,
    ipHashSecret: env.IP_HASH_SECRET ?? null,
    analyticsMode: env.ANALYTICS_MODE,
    turnstile: turnstileFrom(env),
    leadEmail: leadEmailFrom(env),
    leadTelegram: leadTelegramFrom(env),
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
