import { existsSync } from 'node:fs';

if (existsSync('.env')) {
  process.loadEnvFile('.env');
}

function databaseVariant(change: (url: URL) => void): string | undefined {
  const base = process.env.DATABASE_URL;
  if (base === undefined) return undefined;
  const url = new URL(base);
  change(url);
  return url.toString();
}

function unpooledVariant(): Record<string, string> {
  const url = databaseVariant((value) => {
    value.searchParams.set('application_name', 'e2e-unpooled');
  });
  return url === undefined ? {} : { DATABASE_URL_UNPOOLED: url };
}

function siteDatabase(): Record<string, string> {
  const url = databaseVariant((value) => {
    value.pathname = `${value.pathname}_situs`;
  });
  return url === undefined ? {} : { DATABASE_URL: url, DATABASE_URL_UNPOOLED: url };
}

const fakeMedia = {
  MEDIA_DRIVER: 'fake',
  CLOUDINARY_CLOUD_NAME: 'fake-local',
  NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME: 'fake-local',
} as const;

const SITE_PORT = 3103;
const siteUrl = `http://127.0.0.1:${String(SITE_PORT)}`;

export const servers = {
  bawaan: { port: 3100, env: { ...fakeMedia, SITE_STAGE: 'preview' } },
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
  situs: {
    port: SITE_PORT,
    env: {
      ...fakeMedia,
      ...siteDatabase(),
      NEXT_DIST_DIR: '.next-situs',
      SITE_STAGE: 'live',
      SITE_INDEXING: 'enabled',
      SITE_URL: siteUrl,
      BETTER_AUTH_URL: siteUrl,
    },
  },
} as const;

export function serverUrl(name: keyof typeof servers): string {
  return `http://127.0.0.1:${String(servers[name].port)}`;
}
