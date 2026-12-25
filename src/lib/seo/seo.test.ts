import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import type { ArticleDetailDto, PackageDto, SeoDto, ServiceDto } from '@/features/content/dto';
import { settingDefaults } from '@/features/settings/registry';
import { graphProblems } from '../../../scripts/lib/json-ld-check';
import {
  articleNode,
  breadcrumbNode,
  itemListNode,
  pageGraph,
  serializeGraph,
  serviceNode,
  type GraphSite,
} from './json-ld';
import { buildMetadata, type SeoSite } from './metadata';
import { siteContext } from './site-context';

const seo: SeoDto = {
  title: 'Jasa Pembuatan Website | Andika Putra Dev',
  description: 'Deskripsi layanan.',
  canonicalUrl: null,
  noindex: false,
  image: null,
};

const settings = { ...settingDefaults, shareImage: null };
const site: SeoSite & GraphSite = siteContext(settings, 'https://andikadev.com', true);

const packageDto = (patch: Partial<PackageDto> = {}): PackageDto => ({
  serviceSlug: 'pembuatan-website',
  name: 'Landing',
  slug: 'landing',
  audience: 'Usaha yang baru mulai',
  outcome: 'Satu halaman siap promosi',
  features: [],
  durationText: null,
  revisionCount: 1,
  isFeatured: false,
  priceMinIdr: 750_000,
  priceMaxIdr: 1_500_000,
  priceUnit: 'per_project',
  priceOnRequest: false,
  ...patch,
});

const service: ServiceDto = {
  id: '1',
  slug: 'pembuatan-website',
  path: '/jasa/pembuatan-website',
  name: 'Pembuatan Website',
  headline: 'Jasa Pembuatan Website',
  category: 'website',
  summary: 'Landing page dan profil usaha.',
  publishedAt: '2026-12-01T03:00:00.000Z',
  updatedAt: '2026-12-02T03:00:00.000Z',
  seo,
  packages: [packageDto()],
};

const article: ArticleDetailDto = {
  id: '2',
  slug: 'cara-memilih-domain',
  path: '/blog/cara-memilih-domain',
  title: 'Cara Memilih Domain '.repeat(8).trim(),
  excerpt: 'Panduan singkat.',
  type: 'artikel',
  cover: {
    publicId: 'andikadev/local/artikel/sampul',
    cldVersion: 1,
    width: 1600,
    height: 900,
    altText: 'Sampul',
    isDecorative: false,
  },
  category: { name: 'Panduan', path: '/blog/kategori/panduan' },
  cluster: 'website',
  authorName: 'Wahyu Andika Putra',
  readingMinutes: 3,
  publishedAt: '2026-12-01T03:00:00.000Z',
  updatedAt: '2026-12-02T03:00:00.000Z',
  seo: { ...seo, image: null },
  body: { type: 'doc', content: [] },
  media: {},
  tags: [{ name: 'domain', path: '/blog/tag/domain' }],
  related: [],
  sources: [],
  wordCount: 600,
  headings: [],
};

const page = { path: service.path, title: service.headline, seo };

describe('buildMetadata', () => {
  it('memberi kanonik absolut ke diri sendiri dan judul tanpa akhiran ganda', () => {
    const metadata = buildMetadata(site, page);
    expect(metadata.title).toEqual({ absolute: seo.title });
    expect(metadata.alternates?.canonical).toBe('https://andikadev.com/jasa/pembuatan-website');
    expect(metadata.robots).toMatchObject({ index: true, follow: true });
    expect(metadata.openGraph).toMatchObject({
      url: 'https://andikadev.com/jasa/pembuatan-website',
      locale: 'id_ID',
      images: [
        {
          url: 'https://andikadev.com/kartu/jasa/pembuatan-website.png',
          width: 1200,
          height: 630,
          alt: 'Jasa Pembuatan Website, Andika Putra Dev',
        },
      ],
    });
    expect(metadata.twitter).toMatchObject({ card: 'summary_large_image' });
  });

  it('memakai gambar bawaan pemilik sebelum kartu, dan tidak membocorkan judul draf', () => {
    const chosen = siteContext(
      { ...settings, shareImage: article.cover },
      'https://andikadev.com',
      true,
    );
    expect(buildMetadata(chosen, page).openGraph).toMatchObject({
      images: [{ width: 1600, height: 838 }],
    });
    expect(buildMetadata(site, { ...page, draft: true }).openGraph).toMatchObject({
      images: [{ url: 'https://andikadev.com/kartu/beranda.png', alt: 'Andika Putra Dev' }],
    });
  });

  it('memakai judul halaman dan deskripsi bawaan bila isian SEO kosong', () => {
    const metadata = buildMetadata(site, {
      path: '/',
      title: 'Beranda',
      seo: { ...seo, title: null, description: null },
    });
    expect(metadata.title).toEqual({ absolute: 'Beranda | Andika Putra Dev' });
    expect(metadata.description).toBe(site.description);
    expect(metadata.alternates?.canonical).toBe('https://andikadev.com/');
  });

  it('menutup indeks untuk draf, halaman noindex, dan situs yang belum dibuka', () => {
    expect(buildMetadata(site, { ...page, draft: true }).robots).toMatchObject({
      index: false,
      follow: false,
    });
    expect(buildMetadata(site, { ...page, seo: { ...seo, noindex: true } }).robots).toMatchObject({
      index: false,
      follow: true,
    });
    const closed = siteContext(settings, 'https://andikadev.com', false);
    expect(buildMetadata(closed, page).robots).toMatchObject({ index: false, follow: false });
  });

  it('menghormati kanonik ke tempat lain dan membawa waktu terbit artikel', () => {
    const metadata = buildMetadata(site, {
      path: article.path,
      title: article.title,
      seo: { ...seo, canonicalUrl: 'https://andikadev.com/blog/asli', image: article.cover },
      article,
    });
    expect(metadata.alternates?.canonical).toBe('https://andikadev.com/blog/asli');
    expect(metadata.openGraph).toMatchObject({
      type: 'article',
      publishedTime: article.publishedAt,
      modifiedTime: article.updatedAt,
      images: [{ width: 1600, height: 838, alt: 'Sampul' }],
    });
    expect(metadata.twitter).toMatchObject({ card: 'summary_large_image' });
  });
});

describe('graf JSON-LD', () => {
  const crumbs = [
    { name: 'Beranda', path: '/' },
    { name: 'Jasa', path: '/jasa' },
    { name: 'Pembuatan Website', path: service.path },
  ];

  it('menyatukan simpul dengan rujukan yang semuanya terpenuhi', () => {
    const graph = pageGraph(site, {
      path: service.path,
      name: service.headline,
      description: 'Deskripsi layanan.',
      publishedAt: service.publishedAt,
      updatedAt: service.updatedAt,
      crumbs,
      nodes: [serviceNode(site, service)],
      about: `${site.origin}${service.path}#service`,
    });
    expect(graphProblems(graph, site.origin)).toEqual([]);
    const text = JSON.stringify(graph);
    expect(text).not.toMatch(/FAQPage|HowTo|SearchAction|Review|AggregateRating|LocalBusiness/);
    expect(text).toContain('"minPrice":750000');
    expect(text).toContain('"telephone":"+6287730139582"');
  });

  it('menulis penawaran persis seperti harga yang tampil', () => {
    const offers = (patch: Partial<PackageDto>) => {
      const node = serviceNode(site, { ...service, packages: [packageDto(patch)] });
      return JSON.parse(JSON.stringify(node)) as { offers?: Record<string, unknown>[] };
    };
    expect(offers({ priceOnRequest: true, priceMinIdr: null, priceMaxIdr: null }).offers).toBe(
      undefined,
    );
    expect(offers({ priceMinIdr: 200_000, priceMaxIdr: 200_000 }).offers?.[0]).toMatchObject({
      price: 200_000,
      priceCurrency: 'IDR',
    });
    const open = offers({ priceMaxIdr: null, priceUnit: 'per_hour' }).offers?.[0];
    expect(open).toMatchObject({
      priceSpecification: {
        '@type': 'UnitPriceSpecification',
        minPrice: 750_000,
        unitText: 'per jam',
      },
    });
    expect(open?.priceSpecification).not.toHaveProperty('maxPrice');
  });

  it('membatasi judul artikel dan menghubungkan penulis serta penerbit', () => {
    const graph = pageGraph(site, {
      path: article.path,
      name: article.title,
      description: article.excerpt,
      publishedAt: article.publishedAt,
      updatedAt: article.updatedAt,
      crumbs: [
        { name: 'Beranda', path: '/' },
        { name: 'Blog', path: '/blog' },
        { name: article.title, path: article.path },
      ],
      nodes: articleNode(site, article),
      about: `${site.origin}${article.path}#article`,
    });
    expect(graphProblems(graph, site.origin)).toEqual([]);
    const post = graph['@graph'].find((node) => JSON.stringify(node).includes('"BlogPosting"'));
    const parsed = JSON.parse(JSON.stringify(post)) as { headline: string; image: unknown };
    expect(parsed.headline.length).toBeLessThanOrEqual(110);
    expect(parsed.image).toEqual({ '@id': `${site.origin}${article.path}#primaryimage` });
  });

  it('memberi daftar dan breadcrumb urutan mulai dari satu', () => {
    expect(JSON.parse(JSON.stringify(breadcrumbNode(site, crumbs)))).toMatchObject({
      '@id': 'https://andikadev.com/jasa/pembuatan-website#breadcrumb',
      itemListElement: [{ position: 1, item: 'https://andikadev.com/' }, {}, { position: 3 }],
    });
    expect(
      JSON.parse(JSON.stringify(itemListNode(site, '/jasa', [{ name: 'A', path: '/jasa/a' }]))),
    ).toMatchObject({ itemListElement: [{ position: 1, url: 'https://andikadev.com/jasa/a' }] });
  });

  it('menampilkan alamat hanya bila pemilik mengizinkannya', () => {
    const contact = { ...settings.contact, address: 'Jalan Contoh 1, Wonosobo' };
    const org = (publicAddressVisible: boolean) =>
      JSON.stringify(
        pageGraph(
          siteContext(
            {
              ...settings,
              contact,
              publication: {
                ...settings.publication,
                publicAddressVisible,
                businessSchemaType: publicAddressVisible ? 'ProfessionalService' : 'Organization',
              },
            },
            'https://andikadev.com',
            true,
          ),
          { path: '/', name: 'Beranda', description: 'Deskripsi', crumbs: [], nodes: [] },
        ),
      );
    expect(org(false)).not.toContain('Jalan Contoh');
    expect(org(true)).toContain('Jalan Contoh');
    expect(org(true)).toContain('ProfessionalService');
  });

  it('tidak pernah menghasilkan teks yang dapat menutup elemen script', () => {
    fc.assert(
      fc.property(fc.string(), (value) => {
        const name = `${value}</script><!--\u2028`;
        const text = serializeGraph(
          pageGraph(site, { path: '/', name, description: name, crumbs: [], nodes: [] }),
        );
        expect(text).not.toMatch(/[<>\u2028\u2029]/);
        expect(JSON.stringify(JSON.parse(text))).toContain(JSON.stringify(name).slice(1, -1));
      }),
    );
  });
});

describe('graphProblems', () => {
  it.each([
    [
      'id ganda',
      [
        { '@type': 'A', '@id': 'https://a.test/#x' },
        { '@type': 'B', '@id': 'https://a.test/#x' },
      ],
    ],
    [
      'rujukan putus',
      [{ '@type': 'A', '@id': 'https://a.test/#x', b: { '@id': 'https://a.test/#y' } }],
    ],
    ['teks kosong', [{ '@type': 'A', '@id': 'https://a.test/#x', name: '' }]],
    ['HTML', [{ '@type': 'A', '@id': 'https://a.test/#x', name: '<b>a</b>' }]],
    ['URL http', [{ '@type': 'A', '@id': 'https://a.test/#x', url: 'http://b.test/' }]],
    ['URL relatif', [{ '@type': 'A', '@id': 'https://a.test/#x', url: '/a' }]],
    ['tanggal', [{ '@type': 'A', '@id': 'https://a.test/#x', datePublished: '1 Desember' }]],
    ['jenis terlarang', [{ '@type': 'FAQPage', '@id': 'https://a.test/#x' }]],
  ])('menemukan %s', (_name, nodes) => {
    expect(
      graphProblems({ '@context': 'https://schema.org', '@graph': nodes }, 'https://a.test'),
    ).toHaveLength(1);
  });
});
