import type { Pool } from 'pg';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { docFromText } from '../../src/features/content/rich-text/transform';
import { emptyFaq } from '../../src/features/faq/schemas';
import { emptyPage } from '../../src/features/pages/schemas';
import type { ContentEntity } from '../../src/lib/routes';
import type { DatabaseHandle } from '../../src/server/db/database';
import { createTestApp, owner, type TestApp } from './app';
import { migratedDatabase } from './helpers';
import {
  articleInput,
  projectInput,
  saveContent,
  seo,
  serviceInput,
  testimonialInput,
} from './public-content';

let handle: DatabaseHandle;
let pool: Pool;
let app: TestApp;

beforeAll(async () => {
  handle = await migratedDatabase();
  pool = handle.pool;
});

afterAll(async () => {
  await handle.close();
});

beforeEach(async () => {
  await pool.query(
    'truncate table pages, testimonials, portfolio_gallery, portfolio_projects, media_usages, article_tag_links, articles, article_categories, article_tags, faqs, service_packages, services, media, media_upload_intents, redirects, content_revisions, site_settings restart identity cascade',
  );
  app = createTestApp(handle, { siteStage: 'preview' });
});

const save = (entity: ContentEntity, input: unknown, kind: 'save' | 'publish' = 'publish') =>
  saveContent(app, entity, input, kind);

const setThresholds = (portfolioMinProjects: number, testimonialsMinItems: number) =>
  pool.query(`insert into site_settings (key, value) values ('publication', $1)`, [
    JSON.stringify({ portfolioMinProjects, testimonialsMinItems }),
  ]);

describe('layanan baca publik', () => {
  it('mengirim DTO layanan yang aman diserialkan, tanpa paket nonaktif', async () => {
    const { id } = await save(
      'service',
      serviceInput({ headline: 'Jasa Pembuatan Website Usaha' }),
    );
    await save('faq', {
      ...emptyFaq,
      question: 'Berapa lama pengerjaannya?',
      slug: 'berapa-lama',
      answer: docFromText('Sekitar dua minggu.'),
      serviceId: id,
    });
    const { publicSite } = app.services;
    const detail = await publicSite.service('pembuatan-website');
    expect(detail).toMatchObject({
      path: '/jasa/pembuatan-website',
      name: 'Pembuatan Website',
      headline: 'Jasa Pembuatan Website Usaha',
      packages: [{ slug: 'landing', serviceSlug: 'pembuatan-website', priceMinIdr: 750_000 }],
      faqs: [{ question: 'Berapa lama pengerjaannya?' }],
      seo: { title: seo.seoTitle, noindex: false, image: null },
    });
    expect(JSON.parse(JSON.stringify(detail))).toEqual(detail);
    expect(await publicSite.faqGroups()).toEqual([]);
  });

  it('memakai nama layanan sebagai judul bila judul halaman kosong', async () => {
    await save('service', serviceInput());
    expect((await app.services.publicSite.services())[0]?.headline).toBe('Pembuatan Website');
  });

  it('menyembunyikan draf dari pembaca umum dan membukanya hanya lewat jalur pratinjau', async () => {
    await save('service', serviceInput(), 'save');
    const { publicSite } = app.services;
    expect(await publicSite.service('pembuatan-website')).toBeNull();
    expect(await publicSite.services()).toEqual([]);
    expect(await publicSite.service('pembuatan-website', { draft: true })).toMatchObject({
      name: 'Pembuatan Website',
    });
    expect(await publicSite.service('tidak-ada', { draft: true })).toBeNull();
  });

  it('memuat artikel dengan sampul, kategori, daftar isi, dan media isi', async () => {
    const input = await articleInput(app);
    await save('article', input);
    const { publicSite } = app.services;
    const article = await publicSite.article('cara-memilih-domain');
    expect(article).toMatchObject({
      path: '/blog/cara-memilih-domain',
      category: { path: expect.stringMatching(/^\/blog\/kategori\/panduan-/) as string },
      cover: { width: 1600, height: 900 },
      headings: [{ id: 'awal', text: 'Awal', level: 2 }],
      seo: { image: { width: 1600 } },
    });
    expect(Object.keys(article?.media ?? {})).toEqual([input.coverMediaId]);
    const list = await publicSite.articles({ page: 1, pageSize: 10 });
    expect(list).toMatchObject({ total: 1, pageCount: 1 });
    expect(list.items[0]).not.toHaveProperty('body');
  });

  it('memakai waktu terbit sebagai tanggal ubah bila konten dijadwalkan', async () => {
    await app.services.content.save(owner, {
      entity: 'service',
      id: null,
      version: null,
      input: serviceInput(),
      intent: { kind: 'schedule', at: new Date('2026-12-02T03:00:00.000Z') },
    });
    await pool.query(`update services set updated_at = '2026-12-01T03:00:00.000Z'`);
    const { publicSite } = app.services;
    expect(await publicSite.services()).toEqual([]);
    app.clock.set('2026-12-02T03:00:01.000Z');
    expect((await publicSite.services())[0]).toMatchObject({
      publishedAt: '2026-12-02T03:00:00.000Z',
      updatedAt: '2026-12-02T03:00:00.000Z',
    });
    expect(await publicSite.sitemap()).toContainEqual({
      path: '/jasa/pembuatan-website',
      lastModified: '2026-12-02T03:00:00.000Z',
    });
  });

  it('menyertakan gambar yang tampil pada artikel dan proyek di sitemap', async () => {
    const { publicSite } = app.services;
    await setThresholds(1, 5);
    await save('article', await articleInput(app));
    await save('project', await projectInput(app, 'satu'));
    const imagesOf = async (path: string) =>
      (await publicSite.sitemap()).find((entry) => entry.path === path)?.images;
    expect(await imagesOf('/blog/cara-memilih-domain')).toMatchObject([{ shape: '191x100' }]);
    const project = await imagesOf('/portofolio/satu');
    expect(project?.[0]).toMatchObject({ shape: '16x9', asset: { width: 1600 } });
    expect(await imagesOf('/blog')).toBeUndefined();
  });

  it('menyusun sitemap hanya dari halaman yang ada, dapat diindeks, dan kanonik', async () => {
    const paths = async () => (await app.services.publicSite.sitemap()).map(({ path }) => path);
    expect(await paths()).toEqual(['/kontak']);
    await save('service', serviceInput());
    await save('page', {
      ...emptyPage,
      ...seo,
      seoTitle: 'Tentang',
      title: 'Tentang',
      slug: 'tentang',
      kind: 'about',
      body: docFromText('Isi.'),
    });
    await save('page', {
      ...emptyPage,
      ...seo,
      seoTitle: 'Lain',
      title: 'Tersembunyi',
      slug: 'tersembunyi',
      noindex: true,
      body: docFromText('Isi.'),
    });
    expect(await paths()).toEqual([
      '/',
      '/jasa',
      '/harga',
      '/kontak',
      '/jasa/pembuatan-website',
      '/tentang',
    ]);
    await save('article', await articleInput(app));
    expect(await paths()).toEqual([
      '/',
      '/jasa',
      '/harga',
      '/blog',
      '/kontak',
      expect.stringMatching(/^\/blog\/kategori\/panduan-/),
      '/jasa/pembuatan-website',
      '/blog/cara-memilih-domain',
      '/tentang',
    ]);
  });

  it('menyusun navigasi dari halaman yang benar-benar berisi', async () => {
    const { publicSite } = app.services;
    const contact = { label: 'Kontak', href: '/kontak' };
    expect(await publicSite.navigation()).toEqual({ header: [], footer: [contact] });
    await save('service', serviceInput());
    await save('page', {
      ...emptyPage,
      ...seo,
      title: 'Kebijakan Privasi',
      slug: 'kebijakan-privasi',
      kind: 'privacy',
      body: docFromText('Isi.'),
    });
    expect(await publicSite.navigation()).toEqual({
      header: [
        { label: 'Jasa', href: '/jasa' },
        { label: 'Harga', href: '/harga' },
      ],
      footer: [contact, { label: 'Kebijakan Privasi', href: '/kebijakan-privasi' }],
    });
  });

  it('menutup seluruh isi pada tahap segera hadir tanpa menyentuh basis data', async () => {
    await save('service', serviceInput());
    const { publicSite } = createTestApp(handle).services;
    const before = handle.pool.totalCount;
    expect(await publicSite.services()).toEqual([]);
    expect(await publicSite.service('pembuatan-website')).toBeNull();
    expect(await publicSite.service('pembuatan-website', { draft: true })).toBeNull();
    expect(await publicSite.sitemap()).toEqual([]);
    expect(await publicSite.navigation()).toEqual({ header: [], footer: [] });
    expect(handle.pool.totalCount).toBe(before);
  });

  it('menahan portofolio sampai jumlah proyek terbit memenuhi ambang', async () => {
    const { publicSite } = app.services;
    await setThresholds(2, 5);
    const service = await save('service', serviceInput());
    await save('project', await projectInput(app, 'satu', { serviceId: service.id, sortOrder: 1 }));
    expect(await publicSite.projects()).toEqual([]);
    expect(await publicSite.project('satu')).toBeNull();
    expect(await publicSite.project('satu', { draft: true })).toMatchObject({ slug: 'satu' });
    const paths = async () => (await publicSite.sitemap()).map(({ path }) => path);
    expect(await paths()).not.toContain('/portofolio');

    await save(
      'project',
      await projectInput(app, 'dua', {
        sortOrder: 2,
        clientName: 'PT Uji',
        clientDisplayConsent: true,
        clientConsentDate: '2026-11-01',
        clientConsentNote: 'Surel',
      }),
    );
    expect(await publicSite.projects()).toMatchObject([
      { path: '/portofolio/satu', clientLabel: 'Klien tidak disebutkan', cover: { width: 1600 } },
      { path: '/portofolio/dua', clientLabel: 'PT Uji' },
    ]);
    expect(await paths()).toEqual(
      expect.arrayContaining(['/portofolio', '/portofolio/satu', '/portofolio/dua']),
    );
    expect((await publicSite.navigation()).header).toContainEqual({
      label: 'Contoh',
      href: '/portofolio',
    });
    const detail = await publicSite.project('satu');
    expect(detail).toMatchObject({
      results: [
        { label: 'Waktu muat', value: '2 detik', sourceNote: 'Lighthouse 1 Desember 2026' },
      ],
      gallery: [{ width: 1600 }],
      service: { path: '/jasa/pembuatan-website', name: 'Pembuatan Website' },
    });
    expect(JSON.stringify(detail)).not.toContain('Surel 1 November');
  });

  it('menampilkan testimoni hanya setelah ambang, tanpa penilaian dan catatan izin', async () => {
    const { publicSite } = app.services;
    await setThresholds(1, 2);
    const project = await save('project', await projectInput(app, 'satu'));
    await save('testimonial', testimonialInput('Budi', { rating: 5, projectId: project.id }));
    expect(await publicSite.testimonials()).toEqual([]);
    await save('testimonial', testimonialInput('Sari', { sortOrder: 2 }));
    const items = await publicSite.testimonials();
    expect(items).toHaveLength(2);
    expect(items.find(({ authorName }) => authorName === 'Budi')).toEqual({
      id: expect.any(String) as string,
      authorName: 'Budi',
      authorRole: null,
      authorOrganization: null,
      quote: 'Halaman kami selesai sesuai jadwal.',
      sourceKind: 'form',
      project: { path: '/portofolio/satu', name: 'Proyek satu' },
    });
    expect((await publicSite.navigation()).footer).toContainEqual({
      label: 'Testimoni',
      href: '/testimoni',
    });
    expect((await publicSite.sitemap()).map(({ path }) => path)).toContain('/testimoni');
  });

  it('mengelompokkan tanya jawab umum dan memuat halamannya pada navigasi', async () => {
    const { publicSite } = app.services;
    for (const [slug, groupLabel, sortOrder] of [
      ['harga', 'Biaya', 1],
      ['revisi', 'Pengerjaan', 2],
      ['uang-muka', 'Biaya', 3],
    ] as const) {
      await save('faq', {
        ...emptyFaq,
        question: `Bagaimana soal ${slug}?`,
        slug,
        groupLabel,
        sortOrder,
        answer: docFromText('Dijelaskan pada estimasi.'),
      });
    }
    const groups = await publicSite.faqGroups();
    expect(groups.map(({ label, items }) => [label, items.map(({ slug }) => slug)])).toEqual([
      ['Biaya', ['harga', 'uang-muka']],
      ['Pengerjaan', ['revisi']],
    ]);
    expect((await publicSite.navigation()).footer).toEqual([
      { label: 'FAQ', href: '/faq' },
      { label: 'Kontak', href: '/kontak' },
    ]);
    expect((await publicSite.sitemap()).map(({ path }) => path)).toEqual(['/faq', '/kontak']);
  });

  it('memecah arsip blog menurut halaman, kategori, dan tag', async () => {
    const { publicSite, taxonomy } = app.services;
    const category = await taxonomy.saveCategory(owner, null, {
      name: 'Biaya',
      slug: 'biaya',
      description: 'Menyusun anggaran website.',
    });
    await taxonomy.saveCategory(owner, null, { name: 'Kosong', slug: 'kosong', description: null });
    for (let index = 1; index <= 14; index += 1) {
      const number = String(index).padStart(2, '0');
      await save(
        'article',
        await articleInput(app, {
          title: `Artikel ${number}`,
          slug: `artikel-${number}`,
          categoryId: category.id,
          tags: index <= 5 ? ['anggaran', 'domain'] : index === 6 ? ['langka'] : [],
          cluster: index <= 7 ? 'website' : 'aplikasi_android',
        }),
      );
      app.clock.advance(60_000);
    }
    expect(await publicSite.archive('category', 'kosong', 1)).toBeNull();
    expect(await publicSite.archive('tag', 'tidak-ada', 1)).toBeNull();
    const second = await publicSite.archive('category', 'biaya', 2);
    expect(second).toMatchObject({
      total: 14,
      page: 2,
      pageCount: 2,
      term: {
        path: '/blog/kategori/biaya',
        name: 'Biaya',
        description: 'Menyusun anggaran website.',
        indexable: true,
      },
    });
    expect(second?.items.map(({ slug }) => slug)).toEqual(['artikel-02', 'artikel-01']);
    expect(await publicSite.archive('category', 'biaya', 3)).toBeNull();
    expect(await publicSite.archive('tag', 'anggaran', 1)).toMatchObject({
      total: 5,
      term: { indexable: true },
    });
    expect(await publicSite.archive('tag', 'langka', 1)).toMatchObject({
      total: 1,
      term: { indexable: false },
    });
    const paths = (await publicSite.sitemap()).map(({ path }) => path);
    expect(paths).toEqual(
      expect.arrayContaining([
        '/blog',
        '/blog/halaman/2',
        '/blog/kategori/biaya',
        '/blog/kategori/biaya/halaman/2',
        '/blog/tag/anggaran',
      ]),
    );
    expect(paths).not.toContain('/blog/tag/langka');
    expect(paths).not.toContain('/blog/kategori/kosong');

    const article = await publicSite.article('artikel-01');
    expect(article?.tags).toEqual([
      { name: 'anggaran', path: '/blog/tag/anggaran' },
      { name: 'domain', path: '/blog/tag/domain' },
    ]);
    expect(article?.related.map(({ path }) => path)).toEqual([
      '/blog/artikel-05',
      '/blog/artikel-04',
      '/blog/artikel-03',
    ]);
  });
});
