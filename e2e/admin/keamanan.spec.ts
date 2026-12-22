import { expect, openAdmin, test } from '../support/admin-test';
import { serverUrl } from '../servers';

const cronHeader = { authorization: `Bearer ${process.env.CRON_SECRET ?? ''}` };

test('CSP admin dan publik berbeda sesuai kebutuhan', async ({ request }) => {
  const admin = (await request.get('/admin')).headers()['content-security-policy'] ?? '';
  const home = (await request.get('/')).headers()['content-security-policy'] ?? '';
  expect(admin).toContain('https://api.cloudinary.com');
  expect(admin).toMatch(/img-src[^;]*blob:/);
  expect(admin).toContain("frame-ancestors 'none'");
  expect(home).not.toContain('https://api.cloudinary.com');
  expect(home).toContain('https://res.cloudinary.com');
  expect(admin).not.toMatch(/script-src [^;]*unsafe-inline/);
  expect(admin).toMatch(/script-src [^;]*'nonce-[^']+' 'strict-dynamic'/);
  for (const policy of [admin, home]) expect(policy).not.toContain('unsafe-eval');
});

test('rute cron menolak permintaan tanpa rahasia dan hanya menerima GET', async ({ request }) => {
  const path = '/api/cron/publish-due';
  expect((await request.get(path)).status()).toBe(401);
  expect((await request.get(path, { headers: { authorization: 'Bearer salah' } })).status()).toBe(
    401,
  );
  expect((await request.post(path, { headers: cronHeader })).status()).toBe(405);
  expect((await request.get('/api/cron/tidak-ada', { headers: cronHeader })).status()).toBe(404);
  const response = await request.get(path, { headers: cronHeader });
  expect(response.status()).toBe(200);
  expect(response.headers()['cache-control']).toBe('no-store');
  expect(await response.json()).toMatchObject({
    status: expect.stringMatching(/succeeded|skipped/),
  });
});

test('server produksi menolak jalur media palsu', async ({ request }) => {
  const origin = serverUrl('produksi');
  expect((await request.post(`${origin}/api/test/media-upload`)).status()).toBe(404);
  expect((await request.get(`${origin}/api/test/media-file/t_site_thumb/x`)).status()).toBe(404);
});

test('pengunjung tanpa sesi diarahkan ke halaman masuk', async ({ browser }) => {
  const context = await browser.newContext({ storageState: { cookies: [], origins: [] } });
  const response = await context.request.get(`${serverUrl('bawaan')}/admin/leads`, {
    maxRedirects: 0,
  });
  expect([303, 307]).toContain(response.status());
  expect(response.headers()['location']).toContain('/admin/masuk');
  await context.close();
});

test('log audit tidak menyediakan tombol sunting atau hapus', async ({ page }) => {
  await openAdmin(page, '/admin/log', 'Log audit');
  await expect(page.getByRole('main').getByRole('button', { name: /hapus|ubah/i })).toHaveCount(0);
});
