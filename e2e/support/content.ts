import type { Locator, Page } from '@playwright/test';
import { expect } from './admin-test';
import { pngFile } from './image';

export function field(scope: Page | Locator, label: string): Locator {
  const escaped = label.replaceAll(/[.*+?^${}()|[\]\\]/g, String.raw`\$&`);
  return scope.getByLabel(new RegExp(`^${escaped}(?: \\(wajib\\))?$`));
}

export async function uploadFromPicker(
  page: Page,
  trigger: Locator,
  file: { name: string; alt: string; hue: number },
): Promise<void> {
  await trigger.click();
  const dialog = page.getByRole('dialog');
  await dialog.getByText('Unggah gambar baru').click();
  await dialog
    .getByLabel('Pilih berkas untuk diunggah')
    .setInputFiles(pngFile(file.name, file.hue));
  await dialog.getByLabel(`Teks alternatif ${file.name}`).fill(file.alt);
  await dialog.getByRole('button', { name: 'Unggah 1 berkas' }).click();
  await expect(dialog.getByText('1 dari 1 berkas selesai diunggah.')).toBeAttached();
  await dialog.getByRole('list', { name: 'Gambar', exact: true }).getByText(file.alt).click();
  await expect(dialog).toBeHidden();
}

export async function typeBody(page: Page, label: string, text: string): Promise<void> {
  const editor = page.getByRole('textbox', { name: label });
  await editor.click();
  await editor.pressSequentially(text);
}

export async function saveDraft(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Simpan draf' }).click();
  await expect(page).toHaveURL(/\/admin\/[a-z]+\/[0-9a-f-]{36}$/);
  await expect(page.getByText(/^(Tersimpan|Semua perubahan tersimpan)/).first()).toBeVisible();
}

export async function fillSeo(page: Page, title: string, description: string): Promise<void> {
  await page.getByLabel('Judul SEO').fill(title);
  await page.getByLabel('Deskripsi SEO').fill(description);
}
