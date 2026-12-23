import { expect, openAdmin, test, uniqueName } from '../support/admin-test';
import { field, saveDraft, uploadFromPicker } from '../support/content';
import { pngFile } from '../support/image';

test('tiga gambar diunggah sekaligus dan teks alternatif wajib', async ({ page }) => {
  const marker = uniqueName('unggahan');
  await openAdmin(page, '/admin/media', 'Media');
  const names = ['satu.png', 'dua.png', 'tiga.png'];
  await page
    .getByLabel('Pilih berkas untuk diunggah')
    .setInputFiles(names.map((name, index) => pngFile(name, 60 + index * 50)));
  const submit = page.getByRole('button', { name: 'Unggah 3 berkas' });
  await expect(submit).toBeDisabled();
  for (const name of names) {
    await page.getByLabel(`Teks alternatif ${name}`).fill(`${marker} ${name}`);
  }
  await submit.click();
  await expect(page.getByText('3 dari 3 berkas selesai diunggah.')).toBeAttached();
  await openAdmin(page, `/admin/media?q=${encodeURIComponent(marker)}`, 'Media');
  await expect(page.getByRole('list', { name: 'Daftar media' }).getByRole('listitem')).toHaveCount(
    3,
  );
});

test('berkas selain gambar ditolak sebelum dikirim', async ({ page }) => {
  await openAdmin(page, '/admin/media', 'Media');
  await page.getByLabel('Pilih berkas untuk diunggah').setInputFiles([
    { name: 'logo.svg', mimeType: 'image/svg+xml', buffer: Buffer.from('<svg/>') },
    { name: 'palsu.png', mimeType: 'image/png', buffer: Buffer.from('bukan gambar') },
  ]);
  await expect(page.getByText(/Jenis berkas tidak diterima/)).toBeVisible();
  await expect(page.getByText(/tidak dapat dibaca sebagai gambar/)).toBeVisible();
  await expect(page.getByRole('button', { name: /^Unggah/ })).toBeDisabled();
});

test('gambar yang masih dipakai tidak dapat dihapus', async ({ page }) => {
  const title = uniqueName('Artikel Pemakai Media');
  await openAdmin(page, '/admin/artikel/baru', 'Tambah artikel');
  await field(page, 'Judul').fill(title);
  await uploadFromPicker(page, page.getByRole('button', { name: /Pilih gambar/ }).first(), {
    name: 'terpakai.png',
    alt: `Terpakai ${title}`,
    hue: 200,
  });
  await saveDraft(page);

  await openAdmin(page, `/admin/media?q=${encodeURIComponent(title)}`, 'Media');
  await page.getByRole('list', { name: 'Daftar media' }).getByRole('button').first().click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('link', { name: new RegExp(title) })).toBeVisible();
  await expect(dialog.getByRole('button', { name: 'Pindahkan ke sampah' })).toBeDisabled();
});
