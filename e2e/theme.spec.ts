import { expect, test, type Page } from '@playwright/test';
import { themeColors } from '../src/config/theme';
import { serverUrl } from './servers';

test.use({ baseURL: serverUrl('preview') });

async function themeColorContents(page: Page): Promise<string[]> {
  return page
    .locator('meta[name="theme-color"]')
    .evaluateAll((elements) => elements.map((element) => element.getAttribute('content') ?? ''));
}

test.describe('tema tampilan', () => {
  test('mengikuti preferensi sistem dan menyinkronkan theme-color', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('/design');
    await expect(page.locator('html')).toHaveClass(/dark/);
    await expect.poll(() => themeColorContents(page)).toEqual([themeColors.dark, themeColors.dark]);
    await expect(page.locator('html')).toHaveCSS('color-scheme', 'dark');
  });

  test('pilihan tersimpan, diterapkan sebelum DOMContentLoaded, dan dapat kembali ke sistem', async ({
    page,
  }) => {
    await page.addInitScript(() => {
      document.addEventListener('DOMContentLoaded', () => {
        Reflect.set(window, '__kelasSaatDcl', document.documentElement.className);
      });
    });
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('/design');
    await expect(page.locator('html')).not.toHaveClass(/dark/);
    await expect
      .poll(() => themeColorContents(page))
      .toEqual([themeColors.light, themeColors.light]);

    await page.getByRole('button', { name: 'Tema gelap' }).click();
    await expect(page.locator('html')).toHaveClass(/dark/);
    await expect(page.getByRole('button', { name: 'Tema gelap' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await expect.poll(() => themeColorContents(page)).toEqual([themeColors.dark, themeColors.dark]);
    expect(await page.evaluate(() => localStorage.getItem('theme'))).toBe('dark');

    await page.reload({ waitUntil: 'domcontentloaded' });
    const kelasSaatDcl = await page.evaluate(() => {
      const nilai: unknown = Reflect.get(window, '__kelasSaatDcl');
      return typeof nilai === 'string' ? nilai : '';
    });
    expect(kelasSaatDcl).toContain('dark');

    await page.getByRole('button', { name: 'Ikuti tema perangkat' }).click();
    await expect(page.locator('html')).not.toHaveClass(/dark/);
    await page.emulateMedia({ colorScheme: 'dark' });
    await expect(page.locator('html')).toHaveClass(/dark/);
  });

  test('tautan skip dan tombol tema dapat dioperasikan dengan papan ketik', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('/design');
    await page.keyboard.press('Tab');
    const skip = page.getByRole('link', { name: 'Lewati ke konten utama' });
    await expect(skip).toBeFocused();
    const box = await skip.boundingBox();
    expect(box?.y ?? -1).toBeGreaterThanOrEqual(0);

    await page.keyboard.press('Tab');
    const first = page.getByRole('button', { name: 'Tema terang' });
    await expect(first).toBeFocused();
    const shadow = await first.evaluate((element) => getComputedStyle(element).boxShadow);
    expect(shadow).not.toBe('none');

    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    await expect(page.locator('html')).toHaveClass(/dark/);
  });
});
