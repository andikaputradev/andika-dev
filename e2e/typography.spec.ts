import { expect, test, type Page } from '@playwright/test';
import { serverUrl } from './servers';

test.use({ baseURL: serverUrl('preview') });

const layoutShiftLimit = 0.1;

function observeLayoutShift(): void {
  const state = { value: 0 };
  Reflect.set(window, '__layoutShift', state);
  new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      const value: unknown = Reflect.get(entry, 'value');
      const recentInput: unknown = Reflect.get(entry, 'hadRecentInput');
      if (typeof value === 'number' && recentInput !== true) {
        state.value += value;
      }
    }
  }).observe({ type: 'layout-shift', buffered: true });
}

async function readLayoutShift(page: Page): Promise<number> {
  return page.evaluate(() => {
    const state: unknown = Reflect.get(window, '__layoutShift');
    const value: unknown =
      typeof state === 'object' && state !== null ? Reflect.get(state, 'value') : 0;
    return typeof value === 'number' ? value : 0;
  });
}

interface FaceInfo {
  weight: string;
  stretch: string;
  status: string;
}

async function readFontFaces(page: Page): Promise<FaceInfo[]> {
  return page.evaluate(async () => {
    await document.fonts.ready;
    return Array.from(document.fonts).map((face) => ({
      weight: face.weight,
      stretch: face.stretch,
      status: face.status,
    }));
  });
}

async function openDesign(page: Page): Promise<void> {
  await page.addInitScript(observeLayoutShift);
  await page.goto('/design', { waitUntil: 'networkidle' });
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.waitForTimeout(400);
}

test.describe('tipografi', () => {
  test('memuat huruf hanya dari asal yang sama dan memberi header cache permanen', async ({
    page,
    baseURL,
  }) => {
    const requested: string[] = [];
    const fontResponses: { contentType: string; cacheControl: string }[] = [];
    page.on('request', (request) => {
      requested.push(request.url());
    });
    page.on('response', (response) => {
      if (response.url().endsWith('.woff2')) {
        const headers = response.headers();
        fontResponses.push({
          contentType: headers['content-type'] ?? '',
          cacheControl: headers['cache-control'] ?? '',
        });
      }
    });
    await openDesign(page);

    const foreign = requested.filter(
      (url) => !url.startsWith(`${String(baseURL)}/`) && !/^(data|blob):/u.test(url),
    );
    expect(foreign).toEqual([]);
    expect(requested.filter((url) => url.endsWith('.woff2'))).toHaveLength(1);
    expect(fontResponses).toHaveLength(1);
    expect(fontResponses[0]?.contentType).toBe('font/woff2');
    expect(fontResponses[0]?.cacheControl).toContain('immutable');
  });

  test('huruf termuat dengan rentang sumbu yang diumumkan dan tanpa pergeseran tata letak', async ({
    page,
  }) => {
    await openDesign(page);
    const faces = await readFontFaces(page);
    expect(faces).toContainEqual({ weight: '400 800', stretch: '85% 112%', status: 'loaded' });
    expect(await readLayoutShift(page)).toBeLessThan(layoutShiftLimit);
  });

  test('seluler dengan jaringan lambat dan CPU diperlambat: pergantian huruf tetap dalam anggaran pergeseran', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const session = await page.context().newCDPSession(page);
    await session.send('Network.enable');
    await session.send('Network.emulateNetworkConditions', {
      offline: false,
      latency: 150,
      downloadThroughput: (1.6 * 1024 * 1024) / 8,
      uploadThroughput: (750 * 1024) / 8,
    });
    await session.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await page.addInitScript(observeLayoutShift);
    await page.goto('/design', { waitUntil: 'load' });
    const faces = await readFontFaces(page);
    expect(faces).toContainEqual({ weight: '400 800', stretch: '85% 112%', status: 'loaded' });
    await page.waitForTimeout(1500);
    expect(await readLayoutShift(page)).toBeLessThan(layoutShiftLimit);
  });

  test('huruf gagal dimuat: halaman tetap terbaca, tanpa luapan datar, dan pergeseran terbatas', async ({
    page,
  }) => {
    await page.route('**/*.woff2', (route) => route.abort());
    await openDesign(page);

    const archivoFaces = (await readFontFaces(page)).filter(
      (face) => face.weight === '400 800' && face.stretch === '85% 112%',
    );
    expect(archivoFaces).toHaveLength(1);
    expect(archivoFaces[0]?.status).toBe('error');
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
    expect(await readLayoutShift(page)).toBeLessThan(layoutShiftLimit);
  });
});
