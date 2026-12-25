import { expect, test } from '@playwright/test';
import { serverUrl } from './servers';

test('liveness mengembalikan ok tanpa cache', async ({ request }) => {
  const response = await request.get('/api/health');
  expect(response.status()).toBe(200);
  expect(response.headers()['cache-control']).toBe('no-store');
  expect(await response.json()).toMatchObject({ status: 'ok' });
});

test('kesiapan memeriksa database', async ({ request }) => {
  const response = await request.get('/api/health/ready');
  expect(response.status()).toBe(200);
  expect(await response.json()).toMatchObject({ status: 'ok', database: 'up' });
});

test('beranda noindex, berbahasa Indonesia, dan memakai header keamanan', async ({ request }) => {
  const response = await request.get('/');
  expect(response.status()).toBe(200);
  const headers = response.headers();
  expect(headers['x-robots-tag']).toContain('noindex');
  expect(headers['x-content-type-options']).toBe('nosniff');
  expect(headers['x-frame-options']).toBe('DENY');
  expect(headers['referrer-policy']).toBe('strict-origin-when-cross-origin');
  expect(headers['strict-transport-security']).toContain('max-age=');
  expect(headers['x-powered-by']).toBeUndefined();
  const body = await response.text();
  expect(body).toContain('lang="id"');
  expect(body).toMatch(/<meta name="robots" content="noindex/);
  expect(body).toContain('Tanya harga lewat WhatsApp');
});

test('server produksi hanya menampilkan halaman sementara dan sitemap kosong', async ({
  request,
}) => {
  const base = serverUrl('produksi');
  const home = await request.get(`${base}/`);
  expect(home.status()).toBe(200);
  expect(await home.text()).not.toContain('<nav');
  for (const path of ['/jasa', '/harga', '/blog', '/jasa/pembuatan-website', '/tentang']) {
    expect((await request.get(`${base}${path}`)).status(), path).toBe(404);
  }
  expect(await (await request.get(`${base}/sitemap.xml`)).text()).not.toContain('<url>');
});

test('robots.txt melarang semua perayap saat indeks nonaktif', async ({ request }) => {
  const response = await request.get('/robots.txt');
  expect(response.status()).toBe(200);
  expect(await response.text()).toContain('Disallow: /');
});

test('rute admin mengalihkan tamu ke halaman masuk tanpa membuka isi', async ({ request }) => {
  const admin = await request.get('/admin', { maxRedirects: 0 });
  expect(admin.status()).toBe(307);
  expect(admin.headers()['location']).toContain('/admin/masuk');
});

test('halaman tidak dikenal memberi 404 berbahasa Indonesia', async ({ request }) => {
  const missing = await request.get('/tidak-ada');
  expect(missing.status()).toBe(404);
  expect(await missing.text()).toContain('Halaman tidak ditemukan');
});
