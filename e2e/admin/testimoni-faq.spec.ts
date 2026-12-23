import { field, saveDraft, typeBody } from '../support/content';
import { expect, openAdmin, test, uniqueName } from '../support/admin-test';

test('testimoni tanpa persetujuan ditolak dan terbit setelah persetujuan dicatat', async ({
  page,
}) => {
  const name = uniqueName('Pemberi Testimoni');
  await openAdmin(page, '/admin/testimoni/baru', 'Tambah testimoni');
  await field(page, 'Nama').fill(name);
  await field(page, 'Kutipan testimoni').fill('Pengerjaan sesuai jadwal dan komunikasinya jelas.');
  await saveDraft(page);
  await page.getByRole('button', { name: 'Terbitkan' }).click();
  await expect(page.getByRole('link', { name: /persetujuan/i }).first()).toBeVisible();
  await expect(page.getByRole('button', { name: 'Terbitkan' })).toBeVisible();

  await field(page, 'Rujukan arsip bukti').fill('Arsip persetujuan uji nomor 1');
  await field(page, 'Status persetujuan').selectOption({ label: 'Disetujui' });
  await field(page, 'Tanggal persetujuan').fill('2026-11-20');
  await field(page, 'Cakupan persetujuan').fill('Nama dan kutipan boleh tampil di situs.');
  await field(page, 'Catatan persetujuan').fill('Persetujuan tertulis lewat formulir.');
  await page.getByRole('button', { name: 'Terbitkan' }).click();
  await expect(page.getByRole('button', { name: 'Simpan perubahan' })).toBeVisible();
});

test('urutan FAQ dapat diubah hanya dengan papan ketik', async ({ page, context }) => {
  const names = [uniqueName('Pertanyaan pertama'), uniqueName('Pertanyaan kedua')];
  for (const [index, name] of names.entries()) {
    await openAdmin(page, '/admin/faq/baru', 'Tambah FAQ');
    await field(page, 'Pertanyaan').fill(`${name}?`);
    await typeBody(page, 'Jawaban', 'Jawaban uji.');
    await field(page, 'Urutan').fill(String(9000 + index));
    await saveDraft(page);
  }
  await openAdmin(page, '/admin/faq/urutan', /Urutan/);
  const otherTab = await context.newPage();
  await openAdmin(otherTab, '/admin/faq/urutan', /Urutan/);
  const list = page.getByRole('list', { name: 'Urutan tampil' });
  const position = async (name: string) => {
    const texts = await list.getByRole('listitem').allInnerTexts();
    return texts.findIndex((text) => text.includes(name));
  };
  const [first = '', second = ''] = names;
  const before = [await position(first), await position(second)];
  expect(before[1]).toBeGreaterThan(before[0] ?? 0);

  const steps = (before[1] ?? 0) - (before[0] ?? 0);
  await list.getByRole('button', { name: `Seret ${second}` }).focus();
  await page.keyboard.press('Space');
  for (let step = 0; step <= steps; step += 1) {
    if (step > 0) await page.keyboard.press('ArrowUp');
    const place = (before[1] ?? 0) + 1 - step;
    await expect(page.getByText(`${second}? di atas posisi ${String(place)} dari`)).toBeAttached();
    // dnd-kit memasang pendengar panah lewat setTimeout sesudah item diangkat; timer ini antre di belakangnya.
    if (step === 0) await page.evaluate(() => new Promise((resolve) => setTimeout(resolve)));
  }
  await page.keyboard.press('Space');
  await expect.poll(() => position(second)).toBeLessThan(await position(first));

  await list.getByRole('button', { name: `Naikkan ${first}` }).click();
  await list.getByRole('button', { name: `Turunkan ${first}` }).click();
  await page.getByRole('button', { name: 'Simpan urutan' }).click();
  await expect(page.getByText(/[Uu]rutan (tersimpan|disimpan)/).first()).toBeVisible();
  await page.reload();
  await expect(list.getByRole('button', { name: `Seret ${second}` })).toBeVisible();
  expect(await position(second)).toBeLessThan(await position(first));

  const otherList = otherTab.getByRole('list', { name: 'Urutan tampil' });
  await otherList.getByRole('button', { name: `Naikkan ${first}` }).click();
  await otherTab.getByRole('button', { name: 'Simpan urutan' }).click();
  await expect(otherTab.getByText(/Daftar ini sudah berubah di tempat lain/)).toBeVisible();
  await expect(otherTab.getByRole('button', { name: 'Simpan urutan' })).toBeDisabled();
  await otherTab.getByRole('button', { name: 'Muat urutan terbaru' }).click();
  await expect(otherTab.getByRole('button', { name: 'Muat urutan terbaru' })).toHaveCount(0);
  expect(await otherList.getByRole('listitem').allInnerTexts()).toEqual(
    await list.getByRole('listitem').allInnerTexts(),
  );
});
