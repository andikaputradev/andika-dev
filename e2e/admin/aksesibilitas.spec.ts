import { expect, expectAccessible, test } from '../support/admin-test';
import { sampleIds } from '../support/samples';

const ids = () => sampleIds();

const routes: readonly (string | (() => string))[] = [
  '/admin',
  '/admin/cari?q=contoh',
  '/admin/layanan',
  '/admin/layanan/baru',
  '/admin/layanan/urutan',
  () => `/admin/layanan/${ids().service}`,
  '/admin/produk',
  '/admin/produk/baru',
  () => `/admin/produk/${ids().product}`,
  '/admin/portofolio',
  '/admin/portofolio/baru',
  () => `/admin/portofolio/${ids().project}`,
  '/admin/artikel',
  '/admin/artikel?sampah=true',
  '/admin/artikel/baru',
  '/admin/artikel/kategori',
  '/admin/artikel/tag',
  () => `/admin/artikel/${ids().article}`,
  '/admin/testimoni',
  '/admin/testimoni/baru',
  () => `/admin/testimoni/${ids().testimonial}`,
  '/admin/faq',
  '/admin/faq/baru',
  '/admin/faq/urutan',
  () => `/admin/faq/${ids().faq}`,
  '/admin/leads',
  () => `/admin/leads/${ids().lead}`,
  '/admin/media',
  '/admin/media?tampilan=daftar',
  '/admin/media/kesehatan',
  '/admin/redirect',
  '/admin/pengaturan',
  '/admin/pengaturan?bagian=whatsapp_templates',
  '/admin/log',
  '/admin/keamanan',
  () => `/admin/lihat/article/${ids().article}`,
  () => `/admin/pratinjau/article/${ids().article}`,
  () => `/admin/pratinjau/service/${ids().service}?tema=gelap`,
  '/admin/tidak-ada',
];

const groups = 4;

for (const theme of ['light', 'dark'] as const) {
  for (const width of [390, 1440]) {
    for (let group = 0; group < groups; group += 1) {
      test(`axe tema ${theme} lebar ${String(width)} bagian ${String(group + 1)}`, async ({
        page,
      }) => {
        await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
        await page.setViewportSize({ width, height: 900 });
        for (const [index, route] of routes.entries()) {
          if (index % groups !== group) continue;
          const path = typeof route === 'string' ? route : route();
          await page.goto(path);
          expect(new URL(page.url()).pathname).toBe(path.split('?')[0]);
          await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();
          await expect(page.getByText('Memuat editor')).toHaveCount(0);
          await expectAccessible(page, `${path} ${theme} ${String(width)}`);
          const overflow = await page.evaluate(
            () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
          );
          expect(overflow, `gulir mendatar pada ${path} ${String(width)}`).toBeLessThanOrEqual(0);
        }
      });
    }
  }
}

for (const width of [768, 1024, 1280]) {
  test(`isian tidak saling bertumpuk pada lebar ${String(width)}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const route of routes) {
      const path = typeof route === 'string' ? route : route();
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();
      const collisions = await page.evaluate(() => {
        const controls = [...document.querySelectorAll<HTMLElement>('main input, main select')]
          .filter((control) => control.checkVisibility() && control.offsetWidth > 1)
          .map((control) => ({
            name: control.getAttribute('name') ?? control.id,
            box: control.getBoundingClientRect(),
          }));
        return controls.flatMap((a, index) =>
          controls
            .slice(index + 1)
            .filter(
              (b) =>
                a.box.left < b.box.right - 0.5 &&
                b.box.left < a.box.right - 0.5 &&
                a.box.top < b.box.bottom - 0.5 &&
                b.box.top < a.box.bottom - 0.5,
            )
            .map((b) => `${a.name} dengan ${b.name}`),
        );
      });
      expect(collisions, `isian bertumpuk pada ${path}`).toEqual([]);
    }
  });
}
