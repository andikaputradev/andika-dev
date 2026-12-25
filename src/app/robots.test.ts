import { afterEach, describe, expect, it, vi } from 'vitest';

afterEach(() => {
  vi.resetModules();
  vi.doUnmock('@/config/env');
});

async function robotsDengan(env: { SITE_INDEXING: 'enabled' | 'disabled'; VERCEL_ENV?: string }) {
  vi.doMock('@/config/env', () => ({ env: { ...env, SITE_URL: 'https://andikadev.com' } }));
  const { default: robots } = await import('./robots');
  return robots();
}

describe('robots', () => {
  it.each([
    { SITE_INDEXING: 'disabled' as const },
    { SITE_INDEXING: 'disabled' as const, VERCEL_ENV: 'production' },
    { SITE_INDEXING: 'enabled' as const, VERCEL_ENV: 'preview' },
    { SITE_INDEXING: 'enabled' as const, VERCEL_ENV: 'development' },
  ])('melarang semua perayap pada %j', async (env) => {
    expect(await robotsDengan(env)).toEqual({ rules: { userAgent: '*', disallow: '/' } });
  });

  it.each([undefined, 'production'])(
    'saat indeks aktif hanya melarang /design, /admin, dan /api (VERCEL_ENV %s)',
    async (VERCEL_ENV) => {
      const result = await robotsDengan({
        SITE_INDEXING: 'enabled',
        ...(VERCEL_ENV === undefined ? {} : { VERCEL_ENV }),
      });
      expect(result.sitemap).toBe('https://andikadev.com/sitemap.xml');
      expect(result.rules).toMatchObject({ allow: '/' });
      const { disallow } = result.rules as { disallow: string[] };
      expect([...disallow].sort()).toEqual(['/admin', '/api', '/design']);
    },
  );
});
