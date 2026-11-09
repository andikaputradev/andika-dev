import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { serverUrl } from './servers';

test.use({ baseURL: serverUrl('preview') });

const sectionHeadings = [
  'Logo dan sudut tanda tangan',
  'Palet dan kontras',
  'Tipografi',
  'Bahasa bentuk',
  'Gerak',
  'Ikon',
  'Harga sebagai garis dimensi',
];

const axeTags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

interface MeasuredContrast {
  target: string;
  text: string;
  ratio: number;
}

function messageKeyOf(data: unknown): unknown {
  return typeof data === 'object' && data !== null ? Reflect.get(data, 'messageKey') : undefined;
}

async function measureContrast(page: Page, targets: string[]): Promise<MeasuredContrast[]> {
  return page.evaluate((selectors) => {
    const canvas = document.createElement('canvas');
    canvas.width = 1;
    canvas.height = 1;
    const context = canvas.getContext('2d', { willReadFrequently: true });
    if (context === null) {
      throw new Error('Kanvas 2D tidak tersedia');
    }
    const toRgb = (color: string): [number, number, number] => {
      context.clearRect(0, 0, 1, 1);
      context.fillStyle = '#000000';
      context.fillStyle = color;
      context.fillRect(0, 0, 1, 1);
      const data = context.getImageData(0, 0, 1, 1).data;
      return [data[0] ?? 0, data[1] ?? 0, data[2] ?? 0];
    };
    const channel = (value: number): number => {
      const unit = value / 255;
      return unit <= 0.04045 ? unit / 12.92 : ((unit + 0.055) / 1.055) ** 2.4;
    };
    const luminance = ([red, green, blue]: [number, number, number]): number =>
      0.2126 * channel(red) + 0.7152 * channel(green) + 0.0722 * channel(blue);
    const ratioOf = (a: [number, number, number], b: [number, number, number]): number => {
      const first = luminance(a);
      const second = luminance(b);
      return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
    };
    const transparent = new Set(['rgba(0, 0, 0, 0)', 'transparent']);
    const backgroundOf = (element: Element): string | null => {
      let node: Element | null = element;
      while (node !== null) {
        if (node.classList.contains('cut-plate')) {
          const pseudo = node.classList.contains('outlined') ? '::after' : '::before';
          return getComputedStyle(node, pseudo).backgroundColor;
        }
        if (node.classList.contains('module-piece')) {
          return getComputedStyle(node, '::after').backgroundColor;
        }
        const own = getComputedStyle(node).backgroundColor;
        if (!transparent.has(own)) {
          return own;
        }
        node = node.parentElement;
      }
      return null;
    };
    return selectors.map((selector) => {
      const element = document.querySelector(selector);
      const background = element === null ? null : backgroundOf(element);
      if (element === null || background === null) {
        return { target: selector, text: '', ratio: 0 };
      }
      const ratio = ratioOf(toRgb(getComputedStyle(element).color), toRgb(background));
      return { target: selector, text: element.textContent.trim().slice(0, 40), ratio };
    });
  }, targets);
}

async function openBoard(page: Page): Promise<void> {
  await page.goto('/design', { waitUntil: 'networkidle' });
  await expect(page.getByRole('heading', { level: 1, name: 'Galeri desain' })).toBeVisible();
}

test.describe('papan identitas C1', () => {
  test('memuat satu h1, tujuh bagian berjudul h2, dan navigasi bernama', async ({ page }) => {
    await openBoard(page);
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
    const h2 = await page.getByRole('heading', { level: 2 }).allTextContents();
    expect(h2.map((text) => text.trim())).toEqual(sectionHeadings);
    await expect(page.getByRole('main')).toHaveCount(1);
    await expect(page.getByRole('navigation', { name: 'Bagian papan identitas' })).toBeVisible();
    await expect(page.getByRole('table')).toHaveCount(3);
  });

  for (const colorScheme of ['light', 'dark'] as const) {
    for (const width of [390, 1440]) {
      test(`axe tanpa pelanggaran pada tema ${colorScheme} lebar ${String(width)}`, async ({
        page,
      }) => {
        await page.setViewportSize({ width, height: 900 });
        await page.emulateMedia({ colorScheme });
        await openBoard(page);
        const isDark = await page.evaluate(() =>
          document.documentElement.classList.contains('dark'),
        );
        expect(isDark).toBe(colorScheme === 'dark');
        const results = await new AxeBuilder({ page }).withTags(axeTags).analyze();
        const summary = results.violations.map((violation) => ({
          id: violation.id,
          impact: violation.impact,
          nodes: violation.nodes.map((node) => node.target.join(' ')).slice(0, 4),
        }));
        test.info().annotations.push({
          type: 'axe',
          description: `lulus=${String(results.passes.length)} perlu-tinjauan=${String(results.incomplete.length)}`,
        });
        expect(summary).toEqual([]);
      });
    }
  }

  for (const colorScheme of ['light', 'dark'] as const) {
    test(`kontras latar pseudo-elemen yang tidak terlihat axe tetap terukur pada tema ${colorScheme}`, async ({
      page,
    }) => {
      await page.emulateMedia({ colorScheme });
      await openBoard(page);
      const results = await new AxeBuilder({ page }).withTags(axeTags).analyze();
      const incomplete = results.incomplete;
      expect(incomplete.every((item) => item.id === 'color-contrast')).toBe(true);
      const reasons = new Set(
        incomplete.flatMap((item) =>
          item.nodes.flatMap((node) =>
            [...node.any, ...node.all, ...node.none].map((check) => messageKeyOf(check.data)),
          ),
        ),
      );
      expect([...reasons]).toEqual(incomplete.length === 0 ? [] : ['pseudoContent']);
      const targets = incomplete.flatMap((item) => item.nodes.map((node) => node.target.join(' ')));
      const measured = await measureContrast(page, targets);
      expect(measured).toHaveLength(targets.length);
      const failing = measured.filter((item) => item.ratio < 4.5);
      expect(failing, JSON.stringify(failing)).toEqual([]);
    });
  }

  test('demo klik: papan ketik memasang modul dan warna isi berubah menjadi sinyal', async ({
    page,
  }) => {
    await openBoard(page);
    const input = page.locator('#klik-demo');
    const fillOf = (): Promise<string> =>
      page.evaluate(() => {
        const klikModule = document.querySelector('.klik-module');
        return klikModule === null ? '' : getComputedStyle(klikModule, '::after').backgroundColor;
      });
    const transformOf = (): Promise<string> =>
      page.evaluate(() => {
        const klikModule = document.querySelector('.klik-module');
        return klikModule === null ? '' : getComputedStyle(klikModule).transform;
      });

    await expect(input).not.toBeChecked();
    const fillBefore = await fillOf();
    const transformBefore = await transformOf();
    expect(transformBefore).not.toBe('none');

    await input.focus();
    await page.keyboard.press('Space');
    await expect(input).toBeChecked();
    await page.waitForTimeout(700);
    expect(await fillOf()).not.toBe(fillBefore);
    expect(['none', 'matrix(1, 0, 0, 1, 0, 0)']).toContain(await transformOf());

    await page.keyboard.press('Space');
    await expect(input).not.toBeChecked();
    await page.waitForTimeout(700);
    expect(await fillOf()).toBe(fillBefore);
  });

  test('gerak dikurangi: transisi modul berdurasi hampir nol', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openBoard(page);
    const seconds = await page.evaluate(() => {
      const klikModule = document.querySelector('.klik-module');
      return klikModule === null
        ? Number.NaN
        : parseFloat(getComputedStyle(klikModule).transitionDuration);
    });
    expect(seconds).toBeLessThanOrEqual(0.001);
  });

  test('reflow pada lebar 320 piksel tanpa gulir datar halaman', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 });
    await openBoard(page);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
});
