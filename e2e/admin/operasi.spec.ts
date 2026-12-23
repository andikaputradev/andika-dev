import { readFileSync } from 'node:fs';
import { owner, savedTotpSecret, totpCode } from '../support/owner';
import {
  expect,
  expectAccessibleEverywhere,
  openAdmin,
  test,
  uniqueName,
} from '../support/admin-test';
import { field, saveDraft, typeBody } from '../support/content';
import { sampleIds } from '../support/samples';

test('masuk kembali meminta kode autentikator dan kode salah ditolak', async ({ browser }) => {
  const context = await browser.newContext({ storageState: { cookies: [], origins: [] } });
  const page = await context.newPage();
  await page.goto('/admin/masuk?lanjut=/admin/media');
  await field(page, 'Email').fill(owner.email);
  await field(page, 'Kata sandi').fill(owner.password);
  await page.getByRole('button', { name: 'Masuk' }).click();
  await expect(page).toHaveURL(/\/admin\/masuk\/verifikasi/);
  await expectAccessibleEverywhere(page, 'halaman verifikasi');
  await page.goto('/admin/media');
  await expect(page).toHaveURL(/\/admin\/masuk/);
  await page.goto('/admin/masuk/verifikasi?lanjut=/admin/media');
  await page.getByLabel(/Kode/).first().fill('000000');
  await page.getByRole('button', { name: 'Verifikasi' }).click();
  await expect(page.getByText(/isian perlu diperbaiki/)).toBeVisible();
  await page.getByLabel(/Kode/).first().fill(totpCode(savedTotpSecret()));
  await page.getByRole('button', { name: 'Verifikasi' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Media' })).toBeVisible();
  await context.close();
});

test('aksi massal ke sampah, pemulihan, dan hapus permanen dengan kata konfirmasi', async ({
  page,
}) => {
  const marker = uniqueName('Produk Massal');
  for (const suffix of ['satu', 'dua']) {
    await openAdmin(page, '/admin/produk/baru', 'Tambah produk');
    await field(page, 'Nama produk').fill(`${marker} ${suffix}`);
    await typeBody(page, 'Isi produk', 'Isi uji.');
    await saveDraft(page);
  }
  const query = `q=${encodeURIComponent(marker)}`;
  await openAdmin(page, `/admin/produk?${query}`, 'Produk');
  await page.getByLabel('Pilih semua di halaman ini').check();
  await page.getByRole('button', { name: 'Pindahkan ke sampah' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Pindahkan ke sampah' }).click();
  await expect(page.getByText('2 konten dipindahkan ke sampah.').first()).toBeVisible();

  await openAdmin(page, `/admin/produk?sampah=true&${query}`, 'Sampah Produk');
  await page.getByRole('table').getByLabel(`Pilih ${marker} satu`).check();
  await page.getByRole('button', { name: 'Pulihkan' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Pulihkan' }).click();
  await expect(page.getByText('1 konten dipulihkan.').first()).toBeVisible();
  const purge = page.getByRole('table').getByRole('button', { name: /Hapus permanen/ });
  await expect(purge).toHaveCount(1);

  await purge.click();
  const dialog = page.getByRole('dialog', { name: 'Hapus permanen?' });
  await dialog.getByLabel(/^Ketik/).fill('HAPUS');
  await dialog.getByRole('button', { name: 'Hapus permanen' }).click();
  await expect(page.getByText('Tidak ada yang cocok dengan saringan')).toBeVisible();
});

test('redirect yang membentuk putaran ditolak dan CSV situs lama dapat diimpor', async ({
  page,
}) => {
  const path = `/${uniqueName('uji-putaran').replaceAll(' ', '-')}`;
  await openAdmin(page, '/admin/redirect', 'Redirect');
  const add = async (from: string, to: string) => {
    await page.getByRole('button', { name: 'Tambah redirect' }).click();
    const dialog = page.getByRole('dialog', { name: 'Tambah redirect' });
    await field(dialog, 'Path asal').fill(from);
    await field(dialog, 'Tujuan').fill(to);
    await dialog.getByRole('button', { name: /[Ss]impan/ }).click();
    return dialog;
  };
  await expect(await add(path, `${path}-tujuan`)).toBeHidden();
  const looping = await add(`${path}-tujuan`, path);
  await expect(looping.getByText(/membentuk lingkaran/).first()).toBeVisible();
  await looping.getByRole('button', { name: 'Tutup' }).click();

  await page.getByLabel('Berkas CSV').setInputFiles({
    name: 'redirect.csv',
    mimeType: 'text/csv',
    buffer: Buffer.concat([
      readFileSync('docs/phase3/redirect-situs-lama.csv'),
      Buffer.from('/admin/curang,/jasa,301\n'),
    ]),
  });
  await expect(page.getByText('6 dari 7 baris siap diimpor.')).toBeVisible();
  await page.getByRole('button', { name: 'Impor 6 redirect' }).click();
  await expect(page.getByText('/layanan/pembuatan-website').first()).toBeVisible();
});

test('pengaturan tersimpan sebagai versi baru dan dapat dipulihkan', async ({ page }) => {
  await openAdmin(page, '/admin/pengaturan', 'Pengaturan');
  const slogan = field(page, 'Slogan');
  for (const text of ['Slogan uji pertama', 'Slogan uji kedua']) {
    await slogan.fill(text);
    await page.getByRole('button', { name: 'Simpan pengaturan' }).click();
    await expect(page.getByText('Ada perubahan yang belum disimpan')).toBeHidden();
    await expect(page.getByRole('button', { name: 'Simpan pengaturan' })).toBeEnabled();
  }
  await page.reload();
  await expect(slogan).toHaveValue('Slogan uji kedua');
  await page
    .getByRole('button', { name: /Pulihkan/ })
    .first()
    .click();
  await page
    .getByRole('dialog')
    .getByRole('button', { name: /Pulihkan/ })
    .click();
  await expect(slogan).toHaveValue('Slogan uji pertama');
});

test('pratinjau berbingkai menampilkan isi dan menahan tautan keluar', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  const { article } = sampleIds();
  await openAdmin(page, `/admin/lihat/article/${article}`, 'Pratinjau');
  const frame = page.frameLocator('iframe');
  await expect(frame.getByRole('heading', { level: 1 })).toHaveText('Contoh Artikel Terbit');
  await expect(frame.getByRole('navigation', { name: 'Daftar isi' })).toBeVisible();
  await page.getByRole('button', { name: 'Gelap', exact: true }).click();
  await expect(frame.locator('[data-theme="dark"]').first()).toBeVisible();
  await page.getByRole('button', { name: 'Desktop', exact: true }).click();
  await expect(page.locator('iframe')).toHaveAttribute('width', '1280');

  await openAdmin(page, `/admin/artikel/${article}`, 'Contoh Artikel Terbit');
  await page.getByRole('button', { name: 'Salin tautan pratinjau' }).click();
  await expect(page.getByText(/berlaku 15 menit/).first()).toBeVisible();
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  const token = new URL(copied).searchParams.get('token') ?? '';
  const [payload = ''] = token.split('.');
  expect(JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'))).toMatchObject({
    path: '/blog/contoh-artikel-terbit',
  });
});

test('meninggalkan formulir yang belum disimpan meminta konfirmasi', async ({ page }) => {
  await openAdmin(page, '/admin/produk/baru', 'Tambah produk');
  await field(page, 'Nama produk').fill('Belum disimpan');
  await page
    .getByRole('navigation', { name: 'Menu admin' })
    .getByRole('link', { name: 'Media' })
    .click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await expect(page).toHaveURL(/\/admin\/produk\/baru$/);
});
