import type { Page } from '@playwright/test';
import { serverUrl } from '../servers';
import { expect, openAdmin, test, uniqueName } from '../support/admin-test';
import { field, fillSeo, saveDraft, typeBody } from '../support/content';

const origin = serverUrl('bawaan');

async function draftPage(page: Page, title: string): Promise<string> {
  await openAdmin(page, '/admin/halaman/baru', 'Tambah Halaman');
  await field(page, 'Judul').fill(title);
  await typeBody(page, 'Isi halaman', `Isi rahasia ${title}.`);
  await fillSeo(
    page,
    `${title} | Uji Halaman Publik`,
    'Halaman uji otomatis untuk memeriksa pratinjau draf dan pembaruan tembolok halaman publik.',
  );
  await saveDraft(page);
  return `/${await field(page, 'Slug').inputValue()}`;
}

async function previewLink(page: Page): Promise<string> {
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.getByRole('button', { name: 'Salin tautan pratinjau' }).click();
  await expect(page.getByText(/Tautan pratinjau disalin/).first()).toBeVisible();
  return page.evaluate(() => navigator.clipboard.readText());
}

test('pratinjau draf hanya terbuka untuk jalur dan sesi pemegang tautan', async ({
  page,
  browser,
}) => {
  const title = uniqueName('Draf publik');
  const path = await draftPage(page, title);
  const link = await previewLink(page);
  const other = await draftPage(page, uniqueName('Draf lain'));

  const guest = await browser.newContext({ storageState: { cookies: [], origins: [] } });
  const reader = await browser.newContext({ storageState: { cookies: [], origins: [] } });
  expect((await guest.request.get(`${origin}${path}`)).status()).toBe(404);

  const view = await reader.newPage();
  const response = await view.goto(link);
  expect(new URL(view.url()).pathname).toBe(path);
  expect(response?.status()).toBe(200);
  const headers = response?.headers() ?? {};
  expect(headers['cache-control']).toContain('private');
  expect(headers['cache-control']).toContain('no-store');
  await expect(view.getByRole('heading', { level: 1, name: title })).toBeVisible();
  await expect(view.getByRole('complementary', { name: 'Pratinjau draf' })).toBeVisible();
  await expect(view.locator('meta[name="robots"]').first()).toHaveAttribute('content', /noindex/);

  const unrelated = await view.goto(`${origin}${other}`);
  expect(await unrelated?.text()).not.toContain('Isi rahasia');
  await expect(view.getByRole('heading', { name: 'Halaman tidak ditemukan' })).toBeVisible();

  for (let attempt = 0; attempt < 3; attempt += 1) {
    const leaked = await guest.request.get(`${origin}${path}`);
    expect(leaked.status()).toBe(404);
    expect(await leaked.text()).not.toContain('Isi rahasia');
  }

  await view.goto(`${origin}${path}`);
  await view.getByRole('button', { name: 'Tutup pratinjau' }).click();
  await expect(view).toHaveURL(`${origin}/`);
  expect((await reader.request.get(`${origin}${path}`)).status()).toBe(404);
  await guest.close();
  await reader.close();
});

test('token pratinjau yang diubah atau kosong ditolak', async ({ page, playwright }) => {
  await draftPage(page, uniqueName('Draf token'));
  const link = new URL(await previewLink(page));
  const token = link.searchParams.get('token') ?? '';
  const guest = await playwright.request.newContext({ baseURL: origin });
  for (const altered of ['', 'acak', `${token.slice(0, -2)}xx`, token.slice(1)]) {
    const response = await guest.get(`/api/draft?token=${encodeURIComponent(altered)}`, {
      maxRedirects: 0,
    });
    expect(response.status()).toBe(401);
    expect(response.headers()['set-cookie']).toBeUndefined();
    expect(response.headers()['cache-control']).toBe('private, no-store');
  }
  const exit = await guest.post('/api/draft/exit', { headers: { origin: 'https://lain.invalid' } });
  expect(exit.status()).toBe(403);
  await guest.dispose();
});

test('terbit dan tarik ke draf langsung terlihat pada halaman publik', async ({
  page,
  playwright,
}) => {
  const title = uniqueName('Halaman terbit');
  const path = await draftPage(page, title);
  const guest = await playwright.request.newContext({ baseURL: origin });
  expect((await guest.get(path)).status()).toBe(404);

  await page.getByRole('button', { name: 'Terbitkan' }).click();
  await expect(page.getByRole('button', { name: 'Simpan perubahan' })).toBeVisible();
  const published = await guest.get(path);
  expect(published.status()).toBe(200);
  expect(await published.text()).toContain(`Isi rahasia ${title}.`);
  expect(await (await guest.get('/sitemap.xml')).text()).toContain(`${origin}${path}<`);

  await page.getByRole('button', { name: 'Tarik ke draf' }).click();
  await expect(page.getByRole('button', { name: 'Terbitkan' })).toBeVisible();
  expect((await guest.get(path)).status()).toBe(404);
  expect(await (await guest.get('/sitemap.xml')).text()).not.toContain(`${origin}${path}<`);
  await guest.dispose();
});
