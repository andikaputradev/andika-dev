import { field, fillSeo, saveDraft, typeBody } from '../support/content';
import { expect, openAdmin, test, uniqueName } from '../support/admin-test';

test('layanan dengan paket ditahan gerbang terbit lalu terbit setelah lengkap', async ({
  page,
}) => {
  const name = uniqueName('Layanan Uji');
  await openAdmin(page, '/admin/layanan/baru', 'Tambah layanan');
  await page.getByRole('button', { name: 'Terbitkan' }).click();
  await expect(page.getByText(/isian perlu diperbaiki/)).toBeVisible();

  await page.getByLabel('Nama layanan').fill(name);
  await expect(field(page, 'Slug')).toHaveValue(/^layanan-uji-/);
  await page.getByLabel('Kategori layanan').selectOption({ label: 'Pembuatan Website' });
  await page
    .getByLabel('Ringkasan')
    .fill('Pembuatan website uji untuk pemeriksaan otomatis panel admin.');
  await typeBody(page, 'Isi layanan', 'Isi layanan uji ditulis lewat editor.');
  await saveDraft(page);

  await page.getByRole('button', { name: 'Terbitkan' }).click();
  await expect(page.getByText(/Tambahkan minimal satu paket aktif/).first()).toBeVisible();

  await page.getByRole('button', { name: 'Tambah paket' }).click();
  await page.getByLabel('Nama paket').fill('Paket Dasar');
  await page.getByLabel('Cocok untuk').fill('Usaha yang baru mulai');
  await page.getByLabel('Hasil yang didapat').fill('Situs satu halaman siap dipakai.');
  await page.getByLabel('Harga minimum (Rp)').fill('1500000');
  await page.getByLabel('Harga maksimum (Rp)').fill('2500000');
  await page.getByLabel('Jumlah revisi').fill('2');
  await page.getByRole('button', { name: 'Tambah butir' }).click();
  await page.getByLabel('Teks butir 1').fill('Domain tahun pertama');
  await page.getByLabel('Paket unggulan').check();
  await fillSeo(
    page,
    'Jasa Pembuatan Website Uji Otomatis',
    'Halaman uji otomatis panel admin untuk memastikan layanan dan paket dapat disimpan lalu diterbitkan pemilik.',
  );
  await page.getByRole('button', { name: 'Terbitkan' }).click();
  await expect(page.getByRole('button', { name: 'Simpan perubahan' })).toBeVisible();

  await openAdmin(page, `/admin/layanan?q=${encodeURIComponent(name)}`, 'Layanan');
  await expect(page.getByRole('row', { name: new RegExp(name) })).toContainText('Terbit');
});

test('harga terbalik ditolak dengan galat pada isian yang salah', async ({ page }) => {
  await openAdmin(page, '/admin/layanan/baru', 'Tambah layanan');
  await page.getByLabel('Nama layanan').fill(uniqueName('Layanan Harga'));
  await page.getByRole('button', { name: 'Tambah paket' }).click();
  await page.getByLabel('Nama paket').fill('Terbalik');
  await page.getByLabel('Cocok untuk').fill('Uji');
  await page.getByLabel('Hasil yang didapat').fill('Uji harga');
  await page.getByLabel('Harga minimum (Rp)').fill('5000000');
  await page.getByLabel('Harga maksimum (Rp)').fill('1000000');
  await page.getByRole('button', { name: 'Simpan draf' }).click();
  await expect(page.getByText(/isian perlu diperbaiki/)).toBeVisible();
  await expect(page.getByLabel('Harga maksimum (Rp)')).toHaveAttribute('aria-invalid', 'true');
});
