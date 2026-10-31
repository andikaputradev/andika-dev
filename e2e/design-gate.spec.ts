import { expect, test } from '@playwright/test';
import { serverUrl } from './servers';

test.describe('gerbang galeri desain', () => {
  test('tahap preview menampilkan galeri, noindex, dan tanpa cache bersama', async ({
    request,
  }) => {
    const response = await request.get(`${serverUrl('preview')}/design`);
    expect(response.status()).toBe(200);
    const headers = response.headers();
    expect(headers['x-robots-tag']).toBe('noindex, nofollow, noarchive');
    expect(headers['cache-control']).toContain('no-store');
    const body = await response.text();
    expect(body).toMatch(/<meta name="robots" content="noindex/);
    expect(body).toContain('Galeri desain');
    expect(body).toMatch(/data-testid="site-stage"[^>]*>preview</);
  });

  test('tahap coming-soon pada server bawaan mengembalikan 404', async ({ request }) => {
    const response = await request.get(`${serverUrl('bawaan')}/design`);
    expect(response.status()).toBe(404);
    expect(await response.text()).not.toContain('Galeri desain');
  });

  test('produksi mengembalikan 404 pada /design dan subrutenya, beranda tetap sementara', async ({
    request,
  }) => {
    const base = serverUrl('produksi');
    for (const path of ['/design', '/design/token', '/design/komponen/button']) {
      const response = await request.get(`${base}${path}`);
      expect(response.status(), path).toBe(404);
    }
    const home = await request.get(`${base}/`);
    expect(home.status()).toBe(200);
    expect(home.headers()['x-robots-tag']).toContain('noindex');
    expect(await home.text()).toContain('Tanya harga lewat WhatsApp');
  });
});
