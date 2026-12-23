import { expect, test } from '@playwright/test';
import { serverUrl } from './servers';
import { fillContactForm, randomNetwork, randomPhone, storedLead } from './support/contact';

test.use({ baseURL: serverUrl('situs') });

test('kunci uji resmi Cloudflare lolos dari widget sampai siteverify', async ({
  page,
  context,
}) => {
  await page.route(`${serverUrl('situs')}/**`, (route) =>
    route.continue({
      headers: { ...route.request().headers(), 'x-forwarded-for': randomNetwork() },
    }),
  );
  const violations: string[] = [];
  page.on('console', (message) => {
    if (/Content Security Policy/i.test(message.text())) violations.push(message.text());
  });
  const phone = randomPhone();
  await page.goto('/kontak');
  await fillContactForm(page, phone);
  await expect(page.locator('input[name="turnstile"]')).not.toHaveValue('', { timeout: 20_000 });
  await page.getByRole('button', { name: 'Kirim pesan' }).click();
  await expect(page).toHaveURL(/\/kontak\/terima-kasih$/, { timeout: 20_000 });
  expect(await storedLead(phone)).toBeDefined();
  expect(violations).toEqual([]);
  expect((await context.cookies(serverUrl('situs'))).map(({ name }) => name)).toEqual([]);
});
