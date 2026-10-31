import { afterEach, describe, expect, it, vi } from 'vitest';

afterEach(() => {
  vi.resetModules();
  vi.doUnmock('@/config/env');
});

async function robotsDengan(indexing: 'enabled' | 'disabled') {
  vi.doMock('@/config/env', () => ({ env: { SITE_INDEXING: indexing } }));
  const { default: robots } = await import('./robots');
  return robots();
}

describe('robots', () => {
  it('melarang semua perayap saat indeks nonaktif', async () => {
    expect(await robotsDengan('disabled')).toEqual({ rules: { userAgent: '*', disallow: '/' } });
  });

  it('saat indeks aktif tetap melarang /design, /admin, dan /api', async () => {
    const result = await robotsDengan('enabled');
    expect(result.rules).toMatchObject({
      allow: '/',
      disallow: expect.arrayContaining(['/design', '/admin', '/api']) as string[],
    });
  });
});
