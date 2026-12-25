import { describe, expect, it } from 'vitest';
import { imageProblems } from '../../scripts/lib/seo-audit/card-checks';
import { inspectPage, type FetchedPage } from '../../scripts/lib/seo-audit/page-checks';
import { readSitemap, robotsProblems, siteProblems } from '../../scripts/lib/seo-audit/site-checks';

const origin = 'https://andikadev.com';
const url = `${origin}/jasa/pembuatan-website`;
const description =
  'Lihat paket, kisaran harga, dan hal yang tidak termasuk sebelum memesan pembuatan website.';

const graph = {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'Organization', '@id': `${origin}/#organisasi`, name: 'Andika Putra Dev' },
    {
      '@type': 'Service',
      '@id': `${url}#service`,
      provider: { '@id': `${origin}/#organisasi` },
      offers: [{ '@type': 'Offer', priceSpecification: { minPrice: 750000, maxPrice: 2500000 } }],
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${url}#jejak`,
      itemListElement: [{ name: 'Beranda' }, { name: 'Pembuatan Website' }],
    },
  ],
};

const html = `<!DOCTYPE html><html lang="id"><head>
<title>Jasa Pembuatan Website | Andika Putra Dev</title>
<meta name="description" content="${description}">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="index, follow">
<link rel="canonical" href="${url}">
<meta property="og:title" content="Jasa"><meta property="og:description" content="Jasa">
<meta property="og:type" content="website"><meta property="og:site_name" content="Andika Putra Dev">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${origin}/brand/icon-512.png">
<script type="application/ld+json">${JSON.stringify(graph)}</script>
</head><body>
<ol class="crumbs"><li>Beranda</li><li>Pembuatan Website</li></ol>
<h1>Jasa Pembuatan Website</h1><h2 id="paket">Paket</h2>
<p>Rp\u00a0750.000 sampai Rp\u00a02.500.000</p>
<img src="/a.png" alt="" width="10" height="10"><a href="/harga#tabel">Harga</a>
</body></html>`;

const headers = {
  'content-security-policy': "default-src 'self'",
  'strict-transport-security': 'max-age=63072000',
};

function page(body: string, extra: Record<string, string> = {}): FetchedPage {
  return { url, status: 200, headers: new Map(Object.entries({ ...headers, ...extra })), body };
}

describe('pemeriksaan halaman', () => {
  it('menerima halaman yang benar', () => {
    const report = inspectPage(page(html), 'enabled');
    expect(report.problems).toEqual([]);
    expect(report.links).toEqual([`${origin}/harga#tabel`]);
  });

  it.each([
    [
      'canonical lain',
      `rel="canonical" href="${url}"`,
      `rel="canonical" href="${origin}/"`,
      'canonical menunjuk',
    ],
    ['noindex', 'content="index, follow"', 'content="noindex"', 'halaman memuat noindex'],
    ['H1 ganda', '<h2 id="paket">Paket</h2>', '<h1>Paket</h1>', 'H1 berjumlah 2'],
    ['judul melompat', '<h2 id="paket">Paket</h2>', '<h3>Paket</h3>', 'melompat dari H1 ke H3'],
    ['tanpa alt', 'alt="" ', '', 'gambar tanpa alt'],
    ['tanpa dimensi', ' width="10" height="10"', '', 'gambar tanpa dimensi'],
    ['harga tersembunyi', 'Rp\u00a0750.000', 'Rp\u00a0700.000', 'harga 750000 tidak terlihat'],
    [
      'breadcrumb berbeda',
      '<li>Pembuatan Website</li>',
      '<li>Website</li>',
      'berbeda dari JSON-LD',
    ],
    [
      'rujukan putus',
      '"provider":{"@id":"https://andikadev.com/#organisasi"}',
      '"provider":{"@id":"https://andikadev.com/#lain"}',
      'rujukan tidak ditemukan',
    ],
    ['bahasa', 'lang="id"', 'lang="en"', 'lang bukan id'],
    [
      'konten campuran',
      'src="/a.png"',
      'src="http://contoh.invalid/a.png"',
      'sumber daya tidak aman',
    ],
    ['tanda pisah', '<h1>Jasa Pembuatan', '<h1>Jasa \u2014 Pembuatan', 'tanda pisah'],
    ['JSON-LD rusak', '"@context"', '@context', 'bukan JSON yang sah'],
  ])('menemukan %s', (_name, from, to, problem) => {
    expect(html).toContain(from);
    const report = inspectPage(page(html.replace(from, to)), 'enabled');
    expect(report.problems.join('\n')).toContain(problem);
  });

  it('menerima tautan prapilih kontak hanya bila canonical menunjuk halaman aslinya', () => {
    const contact = (address: string, canonical: string) =>
      inspectPage(
        { ...page(html.replaceAll(`"${url}"`, `"${origin}${canonical}"`)), url: origin + address },
        'enabled',
      );
    const variant = contact('/kontak?layanan=joki-koding', '/kontak');
    expect(variant.problems.filter((problem) => /canonical|og:url/.test(problem))).toEqual([]);
    expect(variant).toMatchObject({ indexable: true, indexTarget: false });
    const wrong = contact('/kontak?layanan=joki-koding', '/kontak?layanan=joki-koding');
    expect(wrong.problems.join()).toContain('canonical menunjuk');
    expect(contact('/kontak', '/kontak').indexTarget).toBe(true);
  });

  it('menolak dua CSP dan HSTS yang hilang', () => {
    const report = inspectPage(
      page(html, {
        'content-security-policy': "default-src 'self', default-src 'none'",
        'strict-transport-security': '',
      }),
      'enabled',
    );
    expect(report.problems).toEqual(['CSP berjumlah 2', 'HSTS tidak ada']);
  });

  it('mewajibkan noindex pada meta dan header saat pengindeksan mati', () => {
    expect(inspectPage(page(html), 'disabled').problems).toEqual([
      'meta robots tidak memuat noindex',
      'X-Robots-Tag tidak memuat noindex',
    ]);
    const closed = html.replace('content="index, follow"', 'content="noindex, nofollow"');
    expect(inspectPage(page(closed, { 'x-robots-tag': 'noindex' }), 'disabled').problems).toEqual(
      [],
    );
  });
});

describe('pemeriksaan situs', () => {
  const now = new Date('2026-12-23T00:00:00Z');
  const sitemap = (entries: string) =>
    `<?xml version="1.0"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${entries}</urlset>`;
  const entry = (loc: string, lastmod = '2026-12-01T00:00:00.000Z') =>
    `<url><loc>${loc}</loc><lastmod>${lastmod}</lastmod></url>`;

  it('membaca sitemap dan menemukan URL ganda, asing, dan bertanggal mendatang', () => {
    expect(readSitemap(sitemap(entry(url)), origin, now)).toEqual({ urls: [url], problems: [] });
    const { problems } = readSitemap(
      sitemap(entry(url) + entry(url) + entry('https://lain.invalid/', '2027-01-01T00:00:00.000Z')),
      origin,
      now,
    );
    expect(problems).toEqual([
      `URL ganda pada sitemap: ${url}`,
      'URL sitemap di luar domain: https://lain.invalid/',
      'lastmod di masa depan: https://lain.invalid/',
    ]);
    expect(readSitemap('<urlset>', origin, now).problems).toHaveLength(1);
    expect(readSitemap(sitemap(''), origin, now).problems).toHaveLength(1);
  });

  it('hanya mengizinkan lastmod kosong pada halaman tanpa tanggal isi', () => {
    const undated = (path: string) => `<url><loc>${origin}${path}</loc></url>`;
    const { problems } = readSitemap(sitemap(undated('/kontak') + undated('/harga')), origin, now);
    expect(problems).toEqual([`lastmod tidak ada: ${origin}/harga`]);
  });

  it('mencocokkan robots.txt dengan mode', () => {
    const open = `User-Agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api\nSitemap: ${origin}/sitemap.xml`;
    expect(robotsProblems(open, origin, [url], 'enabled')).toEqual([]);
    expect(robotsProblems(open, origin, [url], 'disabled')).toHaveLength(2);
    const closed = 'User-Agent: *\nDisallow: /';
    expect(robotsProblems(closed, origin, [url], 'disabled')).toEqual([]);
    expect(robotsProblems(closed, origin, [url], 'enabled')).toHaveLength(2);
  });

  it('menemukan halaman yatim, jangkar putus, judul ganda, dan halaman di luar sitemap', () => {
    const report = (path: string, links: string[]) => ({
      url: `${origin}${path}`,
      title: 'Sama',
      description: `Deskripsi ${path}`,
      indexable: true,
      indexTarget: true,
      links: links.map((link) => `${origin}${link}`),
      images: [],
      ids: new Set(['ada']),
      problems: [],
    });
    const problems = siteProblems(
      [report('/', ['/lain#ada', '/lain#hilang']), report('/lain', [])],
      [`${origin}/`],
      'enabled',
    );
    expect(problems).toEqual([
      `jangkar tidak ada: ${origin}/lain#hilang pada ${origin}/`,
      `halaman yatim: ${origin}/`,
      `dapat diindeks tetapi tidak ada di sitemap: ${origin}/lain`,
      `title sama pada ${origin}/ dan ${origin}/lain`,
    ]);
  });
});

describe('gambar berbagi', () => {
  const png = (width: number, height: number, size = 64) => {
    const body = Buffer.alloc(size);
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]).copy(body);
    body.writeUInt32BE(width, 16);
    body.writeUInt32BE(height, 20);
    return body;
  };
  const card = {
    url: 'http://127.0.0.1:3103/kartu/harga.png',
    status: 200,
    type: 'image/png',
    body: png(1200, 630),
  };

  it('menerima kartu yang benar dan gambar biasa', () => {
    expect(imageProblems(card)).toEqual([]);
    const icon = { ...card, url: 'http://127.0.0.1:3103/brand/icon-512.png', body: png(512, 512) };
    expect(imageProblems(icon)).toEqual([]);
  });

  it.each([
    ['status', { status: 404 }, 'memberi 404'],
    ['tipe', { type: 'text/html' }, 'bukan PNG'],
    ['isi', { body: Buffer.alloc(64) }, 'bukan PNG'],
    ['ukuran', { body: png(600, 315) }, '600x315'],
    ['berat', { body: png(1200, 630, 600_000) }, '600000 byte'],
  ])('menandai %s yang salah', (_, patch, message) => {
    expect(imageProblems({ ...card, ...patch }).join()).toContain(message);
  });
});
