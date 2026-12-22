import { owner } from '../support/owner';
import { expect, openAdmin, test } from '../support/admin-test';
import { field } from '../support/content';

test('ganti kata sandi mempertahankan sesi ini dan membatalkan sandi lama', async ({
  page,
  browser,
}) => {
  const next = `${owner.password}-baru`;
  await openAdmin(page, '/admin/keamanan', 'Keamanan akun');
  await field(page, 'Kata sandi saat ini').fill(owner.password);
  await field(page, 'Kata sandi baru').fill(next);
  await field(page, 'Ulangi kata sandi baru').fill(next);
  await page.getByRole('button', { name: 'Ganti kata sandi' }).click();
  await expect(page.getByText(/Kata sandi diganti/).first()).toBeVisible();
  await openAdmin(page, '/admin/media', 'Media');

  const context = await browser.newContext({ storageState: { cookies: [], origins: [] } });
  const other = await context.newPage();
  await other.goto('/admin/masuk');
  await field(other, 'Email').fill(owner.email);
  await field(other, 'Kata sandi').fill(owner.password);
  await other.getByRole('button', { name: 'Masuk' }).click();
  await expect(other.getByText(/tidak cocok/).first()).toBeVisible();
  await context.close();
});
