import type { Page } from '@playwright/test';
import { serverUrl } from './servers';
import { expect, test } from './support/admin-test';
import {
  fakeTurnstile,
  fillContactForm,
  randomNetwork,
  randomPhone,
  storedLead,
} from './support/contact';
import { siteQuery } from './support/site-query';

interface Beacon {
  url: string;
  body: Record<string, unknown>;
}

test.use({ baseURL: serverUrl('situs') });

test.beforeEach(async ({ context }) => {
  await context.setExtraHTTPHeaders({ 'x-forwarded-for': randomNetwork() });
});

async function watchBeacons(page: Page): Promise<Beacon[]> {
  const beacons: Beacon[] = [];
  await page.exposeFunction('catatKiriman', (url: string, body: string) => {
    beacons.push({ url, body: JSON.parse(body) as Beacon['body'] });
  });
  await page.addInitScript(() => {
    const send = navigator.sendBeacon.bind(navigator);
    navigator.sendBeacon = (url, body) => {
      const record = Reflect.get(window, 'catatKiriman') as (url: string, body: string) => void;
      void (body as Blob).text().then((text) => {
        record(String(url), text);
      });
      return send(url, body);
    };
  });
  return beacons;
}

const namesOf = (beacons: readonly Beacon[]) =>
  beacons.filter(({ url }) => url === '/api/events').map(({ body }) => body.event);

async function counted(event: string, path: string, source: string): Promise<number> {
  const [row] = await siteQuery<{ total: number }>(
    `select coalesce(sum(count), 0)::int as total from analytics_events_daily
     where event = $1 and path = $2 and source = $3`,
    [event, path, source],
  );
  return row?.total ?? 0;
}

test('kunjungan layanan, tabel harga, gulir, dan klik WhatsApp tercatat tanpa kuki', async ({
  page,
  context,
}) => {
  const beacons = await watchBeacons(page);
  await context.route('https://wa.me/**', (route) => route.fulfill({ body: 'WhatsApp' }));
  const path = '/jasa/pembuatan-website';
  const before = await counted('wa_click', path, 'instagram');
  const statuses: number[] = [];
  page.on('response', (response) => {
    if (response.url().endsWith('/api/events')) statuses.push(response.status());
  });
  await page.goto(`${path}?utm_source=IG&utm_medium=bio&utm_campaign=des-2026`);
  await expect.poll(() => namesOf(beacons)).toContain('service_view');
  await page.locator('[data-ukur="price_view"]').first().scrollIntoViewIfNeeded();
  await expect.poll(() => namesOf(beacons)).toContain('price_view');
  await page.evaluate(() => {
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' });
  });
  await expect.poll(() => namesOf(beacons)).toContain('scroll_75');
  const popup = page.waitForEvent('popup');
  await page.locator('main a[href^="https://wa.me/"]').first().click();
  await popup;
  await expect.poll(() => counted('wa_click', path, 'instagram')).toBe(before + 1);
  const names = namesOf(beacons);
  expect(new Set(names).size).toBe(names.length);
  for (const { body } of beacons) {
    expect(Object.keys(body).sort()).toEqual(['device', 'event', 'path', 'service', 'source']);
    expect(body).toMatchObject({ path, source: 'ig', device: 'desktop' });
  }
  expect(statuses.every((status) => status === 204)).toBe(true);
  expect(await context.cookies()).toEqual([]);
});

test('navigasi klien memulai halaman baru dan mencatat klik contoh pekerjaan', async ({ page }) => {
  const beacons = await watchBeacons(page);
  await page.goto('/portofolio');
  await page.locator('main a[href^="/portofolio/"]').first().click();
  await expect.poll(() => namesOf(beacons)).toContain('portfolio_click');
  await page.getByRole('contentinfo').getByRole('link', { name: 'Harga' }).first().click();
  await expect(page).toHaveURL(/\/harga$/);
  await page.locator('[data-ukur="price_view"]').first().scrollIntoViewIfNeeded();
  await expect
    .poll(() => beacons.find(({ body }) => body.event === 'price_view')?.body.path)
    .toBe('/harga');
});

test('penentu paket melaporkan layanan yang dipilih satu kali', async ({ page }) => {
  const beacons = await watchBeacons(page);
  await page.goto('/');
  await page.waitForLoadState('load');
  for (const name of ['Website', 'Menjual produk', 'Sudah', 'Belum']) {
    await page
      .locator('label')
      .filter({ hasText: new RegExp(`^${name}$`) })
      .first()
      .click();
  }
  await expect.poll(() => namesOf(beacons)).toContain('package_finder_complete');
  const done = beacons.filter(({ body }) => body.event === 'package_finder_complete');
  expect(done.map(({ body }) => body.service)).toEqual(['pembuatan-website']);
});

test('asal kunjungan terbawa ke formulir kontak dan hasil kirim tercatat', async ({ page }) => {
  await fakeTurnstile(page, ['XXXX.DUMMY.TOKEN.XXXX']);
  const beacons = await watchBeacons(page);
  const phone = randomPhone();
  await page.goto('/harga?utm_source=tiktok&utm_medium=video&utm_campaign=<b>');
  await page.getByRole('contentinfo').getByRole('link', { name: 'Kontak' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Hubungi');
  await expect.poll(() => namesOf(beacons)).toContain('form_view');
  await fillContactForm(page, phone);
  await page.getByRole('button', { name: 'Kirim pesan' }).click();
  await expect(page).toHaveURL(/\/kontak\/terima-kasih$/);
  expect(await storedLead(phone)).toMatchObject({
    utm_source: 'tiktok',
    utm_medium: 'video',
    utm_campaign: null,
  });
  await expect
    .poll(() => counted('form_submit_success', '/kontak', 'tiktok'))
    .toBeGreaterThanOrEqual(1);
});

test('vitals dikirim sekali saat halaman ditinggalkan dan diberi peringkat oleh server', async ({
  page,
}) => {
  await page.addInitScript(() => {
    Math.random = () => 0;
  });
  const beacons = await watchBeacons(page);
  const total = async () =>
    (
      await siteQuery<{ total: number }>(
        "select coalesce(sum(count), 0)::int as total from web_vitals_daily where template = '/faq'",
      )
    )[0]?.total ?? 0;
  const before = await total();
  await page.goto('/faq');
  await page.waitForLoadState('networkidle');
  await page.locator('summary').first().click();
  await page.waitForTimeout(300);
  await page.evaluate(() => {
    Object.defineProperty(document, 'visibilityState', { get: () => 'hidden' });
    document.dispatchEvent(new Event('visibilitychange', { bubbles: true }));
    document.dispatchEvent(new Event('visibilitychange', { bubbles: true }));
  });
  const vitals = () => beacons.filter(({ url }) => url === '/api/vitals');
  await expect.poll(() => vitals().length).toBe(1);
  const samples = vitals()[0]?.body.samples as { metric: string; value: number }[];
  expect(samples.map(({ metric }) => metric)).toEqual(expect.arrayContaining(['LCP', 'CLS']));
  await expect.poll(total).toBe(before + samples.length);
});

test('permintaan tidak dilacak dihormati di klien dan di server', async ({ page, request }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'globalPrivacyControl', { get: () => true });
  });
  const beacons = await watchBeacons(page);
  await page.goto('/jasa/pembuatan-website?utm_source=bing');
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(500);
  expect(beacons).toEqual([]);
  expect(await page.evaluate(() => sessionStorage.length)).toBe(0);

  const send = (headers: Record<string, string>, data: unknown) =>
    request.post('/api/events', { headers: { 'sec-fetch-site': 'same-origin', ...headers }, data });
  const event = {
    event: 'service_view',
    path: '/jasa/pembuatan-website',
    service: null,
    source: 'bing',
    device: 'mobile',
  };
  const before = await counted('service_view', event.path, 'bing');
  expect((await send({ 'sec-gpc': '1' }, event)).status()).toBe(204);
  expect((await send({ 'sec-fetch-site': 'cross-site' }, event)).status()).toBe(403);
  expect((await send({}, { ...event, nama: 'Sari' })).status()).toBe(400);
  expect(await counted('service_view', event.path, 'bing')).toBe(before);
  expect((await request.get('/api/events')).status()).toBe(405);
});
