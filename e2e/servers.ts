import { existsSync } from 'node:fs';

if (existsSync('.env')) {
  process.loadEnvFile('.env');
}

function unpooledVariant(): Record<string, string> {
  const pooled = process.env.DATABASE_URL;
  if (pooled === undefined) {
    return {};
  }
  const url = new URL(pooled);
  url.searchParams.set('application_name', 'e2e-unpooled');
  return { DATABASE_URL_UNPOOLED: url.toString() };
}

const fakeMedia = {
  MEDIA_DRIVER: 'fake',
  CLOUDINARY_CLOUD_NAME: 'fake-local',
  NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME: 'fake-local',
} as const;

export const servers = {
  bawaan: { port: 3100, env: fakeMedia },
  preview: { port: 3101, env: { ...fakeMedia, SITE_STAGE: 'preview' } },
  produksi: {
    port: 3102,
    env: {
      NEXT_DIST_DIR: '.next-produksi',
      MEDIA_DRIVER: 'cloudinary',
      CLOUDINARY_CLOUD_NAME: 'contoh-cloud',
      NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME: 'contoh-cloud',
      SITE_STAGE: 'coming-soon',
      VERCEL_ENV: 'production',
      ...unpooledVariant(),
    },
  },
} as const;

export function serverUrl(name: keyof typeof servers): string {
  return `http://127.0.0.1:${String(servers[name].port)}`;
}
