import { expect, openAdmin, test, uniqueName } from '../support/admin-test';
import { field, saveDraft, typeBody } from '../support/content';

test('tombol Batal meminta konfirmasi hanya bila ada perubahan', async ({ page }) => {
  await openAdmin(page, '/admin/faq/baru', 'Tambah FAQ');
  const cancel = page.getByRole('link', { name: 'Batal', exact: true });
  await field(page, 'Pertanyaan').fill('Isian yang belum disimpan?');
  await cancel.click();
  const dialog = page.getByRole('dialog', { name: 'Tinggalkan halaman ini?' });
  await dialog.getByRole('button', { name: 'Batal' }).click();
  await expect(dialog).toBeHidden();
  await expect(field(page, 'Pertanyaan')).toHaveValue('Isian yang belum disimpan?');
  await cancel.click();
  await dialog.getByRole('button', { name: 'Tinggalkan halaman' }).click();
  await expect(page).toHaveURL(/\/admin\/faq$/);

  await openAdmin(page, '/admin/faq/baru', 'Tambah FAQ');
  await cancel.click();
  await expect(page).toHaveURL(/\/admin\/faq$/);
});

test('simpan otomatis pulih sendiri setelah koneksi terputus', async ({ page, context }) => {
  await page.clock.install();
  await openAdmin(page, '/admin/faq/baru', 'Tambah FAQ');
  await field(page, 'Pertanyaan').fill(`${uniqueName('Uji koneksi')}?`);
  await typeBody(page, 'Jawaban', 'Jawaban awal.');
  await saveDraft(page);

  await context.setOffline(true);
  await typeBody(page, 'Jawaban', ' Tambahan saat luring.');
  await page.clock.runFor(21_000);
  await expect(page.getByText(/Koneksi internet terputus.*Dicoba lagi otomatis/)).toBeVisible();
  await context.setOffline(false);
  await expect(page.getByText(/^Tersimpan otomatis pukul/)).toBeVisible();
  await page.reload();
  await expect(page.getByRole('textbox', { name: 'Jawaban' })).toContainText('saat luring.');
});
