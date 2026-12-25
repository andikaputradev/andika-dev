import { readdirSync } from 'node:fs';
import { indexNowKey, serverUrl } from './servers';
import { expect, expectAccessibleEverywhere, test, widths } from './support/admin-test';

test.use({ baseURL: serverUrl('situs') });

const routes = [
  '/',
  '/jasa',
  '/jasa/pembuatan-website',
  '/jasa/pembuatan-aplikasi-android',
  '/jasa/upload-play-store',
  '/jasa/joki-koding',
  '/harga',
  '/portofolio',
  '/portofolio?layanan=pembuatan-website',
  '/portofolio/contoh-uji-website',
  '/blog',
  '/blog/halaman/2',
  '/blog/domain-hosting-atas-nama-siapa',
  '/blog/kategori/persiapan',
  '/blog/kategori/persiapan/halaman/2',
  '/blog/tag/serah-terima',
  '/blog/tag/nama-domain/halaman/2',
  '/testimoni',
  '/faq',
  '/tentang',
  '/kontak',
  '/kontak/terima-kasih',
  '/halaman-yang-tidak-ada',
] as const;

test('setiap templat publik masuk daftar pemeriksaan', () => {
  const templates = ['src/app/(public)', 'src/app/(contact)']
    .flatMap((folder) => readdirSync(folder, { recursive: true, encoding: 'utf8' }))
    .filter((file) => /(^|[\\/])page\.tsx$/.test(file))
    .map((file) => `/${file.split(/[\\/]/).slice(0, -1).join('/')}`);
  const missed = templates.filter((template) => {
    const pattern = new RegExp(`^${template.replace(/\[[^\]]+\]/g, '[^/]+')}$`);
    return !routes.some((route) =>
      pattern.test(route.replace(/^\/portofolio\?layanan=/, '/portofolio/saring/')),
    );
  });
  expect(missed).toEqual([]);
});

for (const path of routes) {
  test(`axe, CSP, dan lebar layar pada ${path}`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
    await expectAccessibleEverywhere(page, path);
    for (const width of [320, ...widths]) {
      await page.setViewportSize({ width, height: 900 });
      await expect
        .poll(
          () =>
            page.evaluate(
              () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
            ),
          { message: `gulir mendatar pada ${path} ${String(width)}` },
        )
        .toBeLessThanOrEqual(0);
    }
  });
}

test('alamat tak dikenal memberi 404 dengan isi lengkap pada HTML awal', async ({ request }) => {
  for (const path of ['/tidak-ada', '/a/b/c', '/jasa/tidak-ada', '/blog/tidak-ada']) {
    const response = await request.get(path);
    expect(response.status(), path).toBe(404);
    const body = await response.text();
    expect(body, path).toMatch(/<h1[^>]*>Halaman tidak ditemukan<\/h1>/);
    expect(body, path).toMatch(/<meta name="robots" content="noindex/);
    expect(body, path).not.toContain('rel="canonical"');
  }
});

test('huruf besar dan garis miring akhir dialihkan sekali secara permanen', async ({ request }) => {
  for (const path of ['/Jasa/Pembuatan-Website', '/jasa/pembuatan-website/']) {
    const response = await request.get(`${path}?utm_source=ig`, { maxRedirects: 0 });
    expect(response.status(), path).toBe(308);
    const target = new URL(response.headers()['location'] ?? '', serverUrl('situs'));
    expect(`${target.pathname}${target.search}`).toBe('/jasa/pembuatan-website?utm_source=ig');
  }
});

test('peta redirect menjawab dengan kode yang tersimpan dalam satu lompatan', async ({
  request,
}) => {
  const cases = [
    ['/layanan', 301, '/jasa'],
    ['/Layanan/Pembuatan-Website', 301, '/jasa/pembuatan-website'],
    ['/uji/sementara', 302, '/jasa'],
    ['/uji/sementara-metode', 307, '/harga'],
    ['/uji/permanen-metode', 308, '/harga'],
  ] as const;
  for (const [from, status, to] of cases) {
    const response = await request.get(`${from}?utm_source=ig`, { maxRedirects: 0 });
    expect(response.status(), from).toBe(status);
    expect(response.headers()['location'], from).toBe(`${to}?utm_source=ig`);
    expect((await request.get(to, { maxRedirects: 0 })).status(), to).toBe(200);
  }
  const external = await request.get('/uji/ke-whatsapp', { maxRedirects: 0 });
  expect(external.headers()['location']).toBe('https://wa.me/6287730139582');
});

test('alamat yang dihapus menjawab 410 dengan jalan keluar', async ({ page }) => {
  const response = await page.goto('/uji/dihapus');
  expect(response?.status()).toBe(410);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Halaman ini sudah dihapus');
  await expectAccessibleEverywhere(page, 'halaman 410');
  await page.getByRole('link', { name: 'Daftar jasa' }).click();
  await expect(page).toHaveURL(/\/jasa$/);
});

test('sitemap menyertakan gambar yang benar tampil di halamannya', async ({ request }) => {
  const xml = await (await request.get('/sitemap.xml')).text();
  const entries = [...xml.matchAll(/<url>.*?<\/url>/gs)].map(([entry]) => ({
    page: /<loc>(.*?)<\/loc>/.exec(entry)?.[1] ?? '',
    images: [...entry.matchAll(/<image:loc>(.*?)<\/image:loc>/g)].map(([, url = '']) => url),
  }));
  const illustrated = entries.filter(({ images }) => images.length > 0);
  expect(illustrated.length).toBeGreaterThanOrEqual(4);
  for (const { page, images } of illustrated) {
    const html = await (await request.get(page)).text();
    for (const image of new Set(images)) {
      expect((await request.get(image)).status(), image).toBe(200);
      expect(html, `${page} memuat ${image}`).toContain(new URL(image).pathname);
    }
  }
});

test('berkas kunci IndexNow, manifest, dan metadata global tersedia', async ({ page, request }) => {
  const key = await request.get(`/${indexNowKey}.txt`, { maxRedirects: 0 });
  expect([key.status(), key.headers()['content-type'], await key.text()]).toEqual([
    200,
    'text/plain; charset=utf-8',
    indexNowKey,
  ]);
  expect((await request.get('/kunci-lain-yang-salah.txt')).status()).toBe(404);
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'id');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    'content',
    'index, follow, max-image-preview:large, max-snippet:-1',
  );
  await expect(page.locator('meta[name="theme-color"]')).toHaveCount(2);
  const href = await page.locator('link[rel="manifest"]').getAttribute('href');
  const manifest = await request.get(href ?? '');
  expect(manifest.headers()['content-type']).toContain('application/manifest+json');
  const { icons } = (await manifest.json()) as { icons: { src: string }[] };
  for (const { src } of icons) expect((await request.get(src)).status(), src).toBe(200);
});

test('parameter pelacakan tidak masuk canonical', async ({ page }) => {
  await page.goto('/jasa/pembuatan-website?utm_source=ig&utm_campaign=uji');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    `${serverUrl('situs')}/jasa/pembuatan-website`,
  );
});

test('saringan portofolio mengganti daftar pada setiap klik dan tetap di luar indeks', async ({
  page,
}) => {
  const heading = page.getByRole('heading', { level: 1 });
  const cards = page.getByRole('heading', { level: 2, name: /Contoh uji/ });
  const filters = page.getByRole('navigation', { name: 'Saring menurut layanan' });
  const choose = async (name: string, address: RegExp, count: number) => {
    await page.waitForLoadState('networkidle');
    await filters.getByRole('link', { name, exact: true }).click();
    await expect(page).toHaveURL(address);
    await expect(cards).toHaveCount(count);
    await expect(filters.locator('[aria-current]')).toHaveText(name);
  };
  await page.goto('/portofolio');
  await expect(cards).toHaveCount(3);
  await choose('Pembuatan Website', /\/portofolio\?layanan=pembuatan-website$/, 2);
  await expect(heading).toContainText('Pembuatan Website');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    `${serverUrl('situs')}/portofolio`,
  );
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, follow');
  await choose('Pembuatan Aplikasi Android', /\?layanan=pembuatan-aplikasi-android$/, 1);
  await choose('Semua', /\/portofolio$/, 3);
  await page.goBack();
  await expect(heading).toContainText('Pembuatan Aplikasi Android');
  await expect(cards).toHaveCount(1);
});

test('arsip blog berhalaman lewat tautan dan halaman pertama punya satu alamat', async ({
  page,
  request,
}) => {
  await page.goto('/blog');
  await page.getByRole('link', { name: 'Berikutnya' }).click();
  await expect(page).toHaveURL(/\/blog\/halaman\/2$/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('halaman 2');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    `${serverUrl('situs')}/blog/halaman/2`,
  );
  const first = await request.get('/blog/halaman/1', { maxRedirects: 0 });
  expect(first.status()).toBe(308);
  expect(first.headers()['location']).toBe('/blog');
  for (const path of ['/blog/halaman/99', '/blog/halaman/02', '/blog/kategori/tidak-ada']) {
    expect((await request.get(path)).status(), path).toBe(404);
  }
});

test('umpan RSS memuat artikel terbaru dengan tipe dan tembolok yang benar', async ({
  request,
}) => {
  const response = await request.get('/blog/rss.xml');
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toBe('application/rss+xml; charset=utf-8');
  expect(response.headers()['cache-control']).toContain('max-age=300');
  const body = await response.text();
  expect(body).toContain(`<link>${serverUrl('situs')}/blog/domain-hosting-atas-nama-siapa</link>`);
});

test('halaman tetap terbaca dan tertaut tanpa JavaScript', async ({ browser }) => {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    baseURL: serverUrl('situs'),
  });
  const page = await context.newPage();
  await page.goto('/jasa/pembuatan-website');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Jasa Pembuatan Website/);
  await expect(page.getByRole('heading', { name: 'Landing', exact: true })).toBeVisible();
  await page.getByText('Apa beda landing page dan profil usaha?').click();
  await expect(page.getByText(/halaman/).first()).toBeVisible();
  await page.goto('/tidak-ada');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Halaman tidak ditemukan');
  await context.close();
});

test('tautan bantuan WhatsApp berurutan sama pada setiap halaman', async ({ page }) => {
  const orders = new Set<string>();
  for (const path of routes) {
    await page.goto(path);
    const header = page.getByRole('banner').getByRole('link');
    const footer = page.getByRole('contentinfo').getByRole('link');
    const names = [...(await header.allInnerTexts()), ...(await footer.allInnerTexts())];
    orders.add(names.map((name) => name.trim()).join('|'));
  }
  expect(orders.size).toBe(1);
});

test('bilah WhatsApp ponsel muncul setelah digulir dan tidak menutupi fokus', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto('/');
  const bar = page.locator('.contact-bar').getByRole('link');
  await expect(bar).toBeHidden();
  await expect(page.getByRole('banner').getByRole('link', { name: 'Tanya harga' })).toBeVisible();
  const covered: string[] = [];
  for (let step = 0; step < 25; step += 1) {
    await page.keyboard.press('Tab');
    const text = await page.evaluate(() => {
      const target = document.activeElement;
      const strip = document.querySelector('.contact-bar');
      if (target === null || strip === null || strip.contains(target)) return null;
      const hidden = getComputedStyle(strip).visibility === 'hidden';
      const { top } = target.getBoundingClientRect();
      return !hidden && top >= strip.getBoundingClientRect().top ? target.textContent : null;
    });
    if (text !== null) covered.push(text);
  }
  expect(covered).toEqual([]);
  await expect(bar).toBeVisible();
});

test('perakit di beranda mengubah paket dan menuju kartu paketnya', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('checkbox', { name: 'Pendaftaran siswa' }).focus();
  await page.keyboard.press('Space');
  await expect(page.getByRole('status')).toContainText('Sekolah');
  await page.getByRole('link', { name: 'Lihat isi paket Sekolah' }).click();
  await expect(page).toHaveURL(/\/jasa\/pembuatan-website#paket-sekolah$/);
  await expect(page.locator('#paket-sekolah')).toBeInViewport();
});

test('penentu paket pada halaman harga menyusun nota WhatsApp', async ({ page }) => {
  await page.goto('/jasa');
  await page.getByRole('link', { name: 'Buka penentu paket' }).click();
  await expect(page).toHaveURL(/\/harga#penentu-paket$/);
  await page.getByRole('radio', { name: 'Website', exact: true }).check();
  await page.getByRole('group', { name: '2. Untuk apa?' }).getByRole('radio').first().check();
  await page.getByRole('radio', { name: 'Sudah' }).check();
  const note = page.getByRole('link', { name: 'Kirim nota lewat WhatsApp' });
  const href = new URL((await note.getAttribute('href')) ?? '');
  expect(href.origin).toBe('https://wa.me');
  expect(href.searchParams.get('text')).toContain('Konten dan berkas: sudah siap.');
});

test('pilihan kurangi animasi tersimpan', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('checkbox', { name: 'Kurangi animasi' }).check();
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'reduced');
  await page.goto('/harga');
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'reduced');
  await expect(page.getByRole('checkbox', { name: 'Kurangi animasi' })).toBeChecked();
});
