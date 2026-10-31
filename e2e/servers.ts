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

export const servers = {
  bawaan: { port: 3100, env: {} },
  preview: { port: 3101, env: { SITE_STAGE: 'preview' } },
  produksi: {
    port: 3102,
    env: { SITE_STAGE: 'coming-soon', VERCEL_ENV: 'production', ...unpooledVariant() },
  },
} as const;

export function serverUrl(name: keyof typeof servers): string {
  return `http://127.0.0.1:${String(servers[name].port)}`;
}
