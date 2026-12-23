import { readFileSync } from 'node:fs';
import { expect, openAdmin, test } from '../support/admin-test';
import { field } from '../support/content';
import { sampleIds } from '../support/samples';

test('ekspor leads menghasilkan CSV aman dan tercatat di log audit', async ({ page }) => {
  await openAdmin(page, '/admin/leads', 'Leads');
  await page.getByRole('button', { name: 'Ekspor CSV' }).click();
  const dialog = page.getByRole('dialog', { name: 'Ekspor leads' });
  await dialog.getByLabel('Pesan').check();
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    dialog.getByRole('button', { name: /^Ekspor \d+ leads$/ }).click(),
  ]);
  const csv = readFileSync(await download.path(), 'utf8');
  expect(csv.split('\r\n').filter((line) => line !== '').length).toBeGreaterThan(20);
  expect(csv).toContain(`"'=HYPERLINK(`);
  expect(csv).not.toMatch(/(^|,)"?[=+@]/m);

  await openAdmin(page, '/admin/log', 'Log audit');
  const main = page.getByRole('main');
  await expect(
    main.getByRole('list', { name: 'Catatan audit' }).getByText('Mengekspor leads').first(),
  ).toBeVisible();
  await expect(main.getByText('Calon Klien')).toHaveCount(0);
});

test('token ekspor palsu ditolak', async ({ page }) => {
  await openAdmin(page, '/admin/leads', 'Leads');
  const response = await page.request.get('/admin/leads/ekspor?token=palsu');
  expect(response.status()).toBe(403);
});

test('status leads berubah, catatan tersimpan, dan hapus permanen meminta kata konfirmasi', async ({
  page,
}) => {
  await openAdmin(page, `/admin/leads/${sampleIds().lead}`, /Calon Klien/);
  await expect(page.getByRole('link', { name: /WhatsApp/ })).toHaveAttribute(
    'href',
    /^https:\/\/wa\.me\/62812/,
  );
  await page.getByRole('group', { name: 'Ubah status' }).getByRole('button').first().click();
  await expect(page.getByText(/[Ss]tatus/).first()).toBeVisible();
  await field(page, 'Catatan baru').fill('Sudah dihubungi untuk uji.');
  await page.getByRole('button', { name: 'Tambah catatan' }).click();
  await expect(page.getByText('Sudah dihubungi untuk uji.').first()).toBeVisible();

  await page.getByRole('button', { name: 'Hapus permanen' }).click();
  const dialog = page.getByRole('dialog', { name: 'Hapus data orang ini?' });
  const confirm = dialog.getByRole('button', { name: 'Hapus permanen' });
  await expect(confirm).toBeDisabled();
  await dialog.getByLabel(/^Ketik/).fill('HAPUS');
  await expect(confirm).toBeEnabled();
  await dialog.getByRole('button', { name: 'Batal' }).click();
});
