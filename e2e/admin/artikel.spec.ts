import { field, fillSeo, saveDraft, typeBody, uploadFromPicker } from '../support/content';
import { expect, openAdmin, test, uniqueName } from '../support/admin-test';

test('artikel bersampul dan bertautan internal dijadwalkan', async ({ page }) => {
  const title = uniqueName('Artikel Terjadwal');
  await openAdmin(page, '/admin/artikel/baru', 'Tambah artikel');
  await field(page, 'Judul').fill(title);
  await uploadFromPicker(page, page.getByRole('button', { name: /Pilih gambar/ }).first(), {
    name: 'sampul-artikel.png',
    alt: `Sampul ${title}`,
    hue: 90,
  });

  await typeBody(page, 'Isi artikel', 'Bagian pertama');
  await page.getByRole('button', { name: 'Judul bagian (H2)' }).click();
  const editor = page.getByRole('textbox', { name: 'Isi artikel' });
  await editor.press('End');
  await editor.press('Enter');
  await editor.pressSequentially('Paragraf dengan rujukan ke ');
  await page.getByRole('button', { name: 'Tautan', exact: true }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('searchbox').fill('Contoh Artikel Terbit');
  await dialog
    .getByRole('list', { name: 'Hasil pencarian halaman' })
    .getByRole('button', { name: /Contoh Artikel Terbit/ })
    .click();
  await dialog.getByRole('button', { name: 'Terapkan tautan' }).click();
  await expect(editor.getByRole('link')).toHaveAttribute('href', '/blog/contoh-artikel-terbit');

  await fillSeo(
    page,
    'Artikel Terjadwal untuk Uji Otomatis',
    'Artikel uji otomatis yang memeriksa sampul, tautan internal, dan penjadwalan terbit pada panel admin situs.',
  );
  const date = new Date(Date.now() + 30 * 86_400_000);
  const schedule = `${date.toISOString().slice(0, 10)}T09:30`;
  await field(page, 'Kategori').selectOption({ label: 'Panduan Uji' });
  await page.getByLabel('Jadwalkan terbit (WIB)').fill(schedule);
  await page.getByRole('button', { name: 'Jadwalkan', exact: true }).click();
  await expect(page.getByText('Terjadwal', { exact: true }).first()).toBeVisible();
  await expect(page.getByText(/09[.:]30/).first()).toBeVisible();

  await openAdmin(page, '/admin', 'Dasbor');
  await expect(page.getByRole('link', { name: title }).first()).toBeVisible();
});

test('dua tab yang menyunting artikel sama menampilkan dialog konflik', async ({
  page,
  context,
}) => {
  const title = uniqueName('Artikel Konflik');
  await openAdmin(page, '/admin/artikel/baru', 'Tambah artikel');
  await field(page, 'Judul').fill(title);
  await saveDraft(page);

  const other = await context.newPage();
  await other.goto(page.url());
  await field(other, 'Judul').fill(`${title} dari tab dua`);
  await other.getByRole('button', { name: 'Simpan draf' }).click();
  await expect(other.getByText(/^Tersimpan/).first()).toBeVisible();

  await field(page, 'Judul').fill(`${title} dari tab satu`);
  await page.getByRole('button', { name: 'Simpan draf' }).click();
  const dialog = page.getByRole('dialog', { name: 'Konten berubah di tempat lain' });
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: 'Lihat perbedaan' }).click();
  await expect(dialog.getByText(`${title} dari tab dua`)).toBeVisible();
  await expect(dialog.getByText(`${title} dari tab satu`)).toBeVisible();
  await dialog.getByRole('button', { name: 'Pertahankan isian saya' }).click();
  await page.getByRole('button', { name: 'Simpan draf' }).click();
  await expect(
    page.getByRole('heading', { level: 1, name: `${title} dari tab satu` }),
  ).toBeVisible();
});

test('mengganti slug artikel terbit membuat redirect 301 yang langsung berlaku', async ({
  page,
  request,
}) => {
  const title = uniqueName('Artikel Slug');
  await openAdmin(page, '/admin/artikel/baru', 'Tambah artikel');
  await field(page, 'Judul').fill(title);
  await uploadFromPicker(page, page.getByRole('button', { name: /Pilih gambar/ }).first(), {
    name: 'sampul-slug.png',
    alt: `Sampul ${title}`,
    hue: 160,
  });
  await typeBody(page, 'Isi artikel', 'Isi artikel untuk uji pergantian slug.');
  await fillSeo(
    page,
    'Artikel Uji Pergantian Slug Otomatis',
    'Artikel uji otomatis yang memeriksa pembentukan redirect permanen ketika slug artikel terbit diganti pemilik.',
  );
  await field(page, 'Kategori').selectOption({ label: 'Panduan Uji' });
  await page.getByRole('button', { name: 'Terbitkan' }).click();
  await expect(page.getByRole('button', { name: 'Simpan perubahan' })).toBeVisible();
  const slug = field(page, 'Slug');
  const before = await slug.inputValue();
  await slug.fill(`${before}-baru`);
  await page.getByRole('button', { name: 'Simpan perubahan' }).click();
  await expect(page.getByText(/Redirect 301 dibuat/).first()).toBeVisible();

  await openAdmin(page, `/admin/redirect?q=${before}`, 'Redirect');
  await expect(page.getByText(`/blog/${before}`, { exact: true }).first()).toBeVisible();
  await expect(page.getByText(`/blog/${before}-baru`).first()).toBeVisible();

  const visit = async () => {
    const response = await request.get(`/blog/${before}`, { maxRedirects: 0 });
    return [response.status(), response.headers()['location']];
  };
  await expect.poll(visit, { timeout: 15_000 }).toEqual([301, `/blog/${before}-baru`]);
  expect((await request.get(`/blog/${before}-baru`)).status()).toBe(200);
});
