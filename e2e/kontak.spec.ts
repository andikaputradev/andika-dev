import { serverUrl } from './servers';
import { expect, expectAccessibleEverywhere, test } from './support/admin-test';
import {
  fakeTurnstile,
  fillContactForm,
  randomNetwork,
  randomPhone,
  storedLead,
} from './support/contact';

test.use({ baseURL: serverUrl('situs') });

test.beforeEach(async ({ context }) => {
  await context.setExtraHTTPHeaders({ 'x-forwarded-for': randomNetwork() });
});

test('kiriman sukses tersimpan, memicu notifikasi, dan tidak membawa data ke alamat', async ({
  page,
  context,
}) => {
  const requests = await fakeTurnstile(page, ['XXXX.DUMMY.TOKEN.XXXX']);
  const phone = randomPhone();
  await page.goto('/faq');
  await page.getByRole('contentinfo').getByRole('link', { name: 'Kontak' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Hubungi');
  expect(requests).toEqual([]);
  await fillContactForm(page, phone);
  expect(requests).toHaveLength(1);
  await page.getByRole('button', { name: 'Kirim pesan' }).click();
  await expect(page).toHaveURL(`${serverUrl('situs')}/kontak/terima-kasih`);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, follow');
  await expect(page.getByRole('link', { name: 'Lanjutkan di WhatsApp' })).toHaveAttribute(
    'href',
    /^https:\/\/wa\.me\/62\d+\?text=/,
  );
  await expect(page.locator('main')).not.toContainText('Pengirim Uji');
  await expect
    .poll(async () => (await storedLead(phone))?.status, { message: 'status antrean' })
    .toBe('sent');
  expect((await storedLead(phone))?.consent_version).toMatch(/^formulir-1\/kebijakan-\d+$/);
  expect(await context.cookies()).toEqual([]);
});

test('isian kosong ditandai per isian, ringkasan menerima fokus, dan tetap dapat diakses', async ({
  page,
}) => {
  await fakeTurnstile(page, ['XXXX.DUMMY.TOKEN.XXXX']);
  await page.goto('/kontak');
  await page.getByLabel('Pesan', { exact: true }).fill('ok');
  await page.waitForTimeout(3100);
  await page.getByRole('button', { name: 'Kirim pesan' }).click();
  const summary = page.getByRole('alert').filter({ hasText: 'Pesan belum terkirim' });
  await expect(summary).toBeFocused();
  await expect(summary.getByRole('link')).toHaveCount(5);
  await expect(page.getByLabel('Pesan', { exact: true })).toHaveValue('ok');
  await expect(page.getByLabel('Pesan', { exact: true })).toHaveAttribute('aria-invalid', 'true');
  await expect(page.getByLabel('Pesan', { exact: true })).toHaveAccessibleDescription(
    /Minimal 5 karakter\./,
  );
  await expectAccessibleEverywhere(page, '/kontak dengan galat');
  await summary.getByRole('link', { name: /Nama/ }).click();
  await expect(page.getByLabel('Nama', { exact: true })).toBeFocused();
});

test('Turnstile yang gagal memberi pesan jelas, jalur WhatsApp, dan kesempatan ulang', async ({
  page,
}) => {
  await fakeTurnstile(page, ['token-basi', 'token-palsu', 'XXXX.DUMMY.TOKEN.XXXX']);
  await page.goto('/kontak?layanan=pembuatan-website');
  await expect(page.getByLabel('Kebutuhan')).toHaveValue('pembuatan-website');
  const phone = randomPhone();
  await fillContactForm(page, phone);
  const send = page.getByRole('button', { name: 'Kirim pesan' });
  await send.click();
  await expect(page.getByRole('alert').filter({ hasText: 'kedaluwarsa' })).toBeFocused();
  await expect(page.getByRole('link', { name: 'Lanjutkan lewat WhatsApp' })).toHaveAttribute(
    'href',
    /^https:\/\/wa\.me\/62\d+/,
  );
  await expect(page.locator('input[name="turnstile"]')).toHaveValue('token-palsu');
  await send.click();
  await expect(
    page.getByRole('alert').filter({ hasText: 'Pemeriksaan bot belum berhasil' }),
  ).toBeFocused();
  await expect(page.locator('input[name="turnstile"]')).toHaveValue('XXXX.DUMMY.TOKEN.XXXX');
  expect(await storedLead(phone)).toBeUndefined();
  await send.click();
  await expect(page).toHaveURL(/\/kontak\/terima-kasih$/);
});

test('skrip Turnstile yang terblokir dijelaskan dan dapat dimuat ulang', async ({ page }) => {
  let blocked = true;
  await page.route('https://challenges.cloudflare.com/**', (route) =>
    blocked ? route.abort() : route.fallback(),
  );
  await page.goto('/kontak');
  await page.getByLabel('Nama', { exact: true }).focus();
  await expect(page.getByText('Pemeriksaan bot tidak dapat dimuat.')).toBeVisible();
  await expect(page.getByRole('main').getByRole('link', { name: /WhatsApp/ })).toBeVisible();
  blocked = false;
  await page.unroute('https://challenges.cloudflare.com/**');
  await fakeTurnstile(page, ['XXXX.DUMMY.TOKEN.XXXX']);
  await page.getByRole('button', { name: 'Muat ulang pemeriksaan' }).click();
  await expect(page.locator('input[name="turnstile"]')).toHaveValue('XXXX.DUMMY.TOKEN.XXXX');
});

test('pilihan email dan bantuan koding mengubah isian yang diminta', async ({ page }) => {
  await fakeTurnstile(page, ['XXXX.DUMMY.TOKEN.XXXX']);
  await page.goto('/kontak?layanan=joki-koding&paket=tidak-ada');
  await expect(page.getByLabel('Untuk apa kode ini dipakai?')).toBeVisible();
  await page.getByRole('radio', { name: 'Email' }).check();
  await expect(page.getByLabel('Alamat email')).toHaveAttribute('autocomplete', 'email');
  await expect(page.getByLabel('Nomor WhatsApp')).toHaveCount(0);
  await page.getByLabel('Kebutuhan').selectOption('lainnya');
  await expect(page.getByLabel('Untuk apa kode ini dipakai?')).toHaveCount(0);
  await expect(page.getByLabel('Paket')).toHaveCount(0);
});

test('hanya halaman kontak yang membuka asal Turnstile pada CSP', async ({ request }) => {
  const policy = async (path: string) => {
    const headers = (await request.get(path)).headersArray();
    return headers
      .filter(({ name }) => name.toLowerCase() === 'content-security-policy')
      .map(({ value }) => value);
  };
  const [contact, ...rest] = await policy('/kontak');
  expect(rest).toEqual([]);
  expect(contact).toMatch(/script-src 'self' 'nonce-[^']+' 'strict-dynamic'/);
  expect(contact).toContain('frame-src https://challenges.cloudflare.com');
  for (const path of ['/', '/kontak/terima-kasih', '/harga']) {
    const policies = await policy(path);
    expect(policies, path).toHaveLength(1);
    expect(policies[0], path).not.toContain('challenges.cloudflare.com');
  }
});

test('tanpa JavaScript, kontak langsung tetap tersedia dan formulir tidak bocor ke alamat', async ({
  browser,
}) => {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    baseURL: serverUrl('situs'),
  });
  const page = await context.newPage();
  await page.goto('/kontak');
  await expect(page.locator('noscript p')).toBeVisible();
  await expect(page.locator('form')).toHaveAttribute('method', /post/i);
  await expect(page.getByRole('main').getByRole('link', { name: /@/ })).toBeVisible();
  await context.close();
});
