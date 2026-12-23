import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { authFiles, owner, totpCode } from '../support/owner';
import { expect, expectAccessibleEverywhere, test as setup } from '../support/admin-test';

setup('pemilik mengaktifkan TOTP saat pertama masuk', async ({ page }) => {
  await page.goto('/admin/layanan');
  await expect(page).toHaveURL(/\/admin\/masuk\?lanjut=/);
  await expectAccessibleEverywhere(page, 'halaman masuk');
  await page.getByLabel('Email').fill(owner.email);
  await page.getByLabel('Kata sandi').fill('kata-sandi-yang-salah');
  await page.getByRole('button', { name: 'Masuk' }).click();
  await expect(page.getByText(/tidak cocok/).first()).toBeVisible();
  await page.getByLabel('Kata sandi').fill(owner.password);
  await page.getByRole('button', { name: 'Masuk' }).click();

  await expect(page).toHaveURL(/\/admin\/masuk\/aktifkan$/);
  await page.goto('/admin');
  await expect(page).toHaveURL(/\/admin\/masuk\/aktifkan$/);
  await page.getByLabel('Kata sandi').fill(owner.password);
  await page.getByRole('button', { name: 'Lanjutkan' }).click();

  const secret = (await page.locator('code').first().innerText()).trim();
  await expect(
    page.getByRole('list', { name: 'Kode pemulihan' }).getByRole('listitem'),
  ).toHaveCount(10);
  await expectAccessibleEverywhere(page, 'halaman aktivasi');
  await page.getByLabel('Kode pemulihan sudah saya simpan').check();
  await page.getByLabel('Kode autentikator').fill(totpCode(secret));
  await page.getByRole('button', { name: 'Aktifkan autentikator' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Dasbor' })).toBeVisible();

  mkdirSync(dirname(authFiles.state), { recursive: true });
  writeFileSync(authFiles.secret, JSON.stringify({ secret }));
  await page.context().storageState({ path: authFiles.state });
});
