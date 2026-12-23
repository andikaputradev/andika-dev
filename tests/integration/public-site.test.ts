import type { Pool } from 'pg';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { emptyArticle } from '../../src/features/articles/schemas';
import { docFromText } from '../../src/features/content/rich-text/transform';
import { emptyFaq } from '../../src/features/faq/schemas';
import { emptyPage } from '../../src/features/pages/schemas';
import { emptyPackage } from '../../src/features/services/empty-package';
import { emptyService } from '../../src/features/services/schemas';
import type { ContentEntity } from '../../src/lib/routes';
import type { DatabaseHandle } from '../../src/server/db/database';
import { createTestApp, owner, uploadImage, type TestApp } from './app';
import { migratedDatabase } from './helpers';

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
    'truncate table pages, media_usages, article_tag_links, articles, article_categories, article_tags, faqs, service_packages, services, media, media_upload_intents, redirects, content_revisions, site_settings restart identity cascade',
  );
  app = createTestApp(handle, { siteStage: 'preview' });
});

const seo = {
  seoTitle: 'Jasa Pembuatan Website Profesional di Jawa Tengah',
  seoDescription: 'Pembuatan website untuk usaha kecil dan menengah.',
};

async function save(
  entity: ContentEntity,
  input: unknown,
  kind: 'save' | 'publish' = 'publish',
): Promise<{ id: string; version: number }> {
  return app.services.content.save(owner, {
    entity,
    id: null,
    version: null,
    input,
    intent: { kind },
  });
}

const packageInput = (name: string, patch: object = {}) => ({
  ...emptyPackage(),
  name,
  slug: name.toLowerCase().replaceAll(' ', '-'),
  audience: 'Usaha yang baru mulai',
  outcome: 'Satu halaman siap promosi',
  priceMinIdr: 750_000,
  ...patch,
});

const serviceInput = (patch: object = {}) => ({
  ...emptyService,
  ...seo,
  name: 'Pembuatan Website',
  slug: 'pembuatan-website',
  summary: 'Website cepat dan mudah dikelola untuk usaha kecil.',
  body: docFromText('Isi layanan.'),
  packages: [packageInput('Landing'), packageInput('Lama', { active: false })],
  ...patch,
});

async function articleInput(patch: object = {}) {
  const cover = await uploadImage(app);
  const category = await app.services.taxonomy.saveCategory(owner, null, {
    name: 'Panduan',
    slug: `panduan-${cover.id.slice(0, 8)}`,
    description: null,
  });
  return {
    ...emptyArticle,
    ...seo,
    seoTitle: `Judul ${cover.id.slice(0, 8)}`,
    title: 'Cara Memilih Domain',
    slug: 'cara-memilih-domain',
    excerpt: 'Panduan singkat memilih nama domain.',
    body: {
      type: 'doc',
      content: [
        { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: 'Awal' }] },
        { type: 'paragraph', content: [{ type: 'text', text: 'Domain mudah diingat.' }] },
        { type: 'image', attrs: { mediaId: cover.id, alt: 'Contoh', caption: null } },
      ],
    },
    coverMediaId: cover.id,
    categoryId: category.id,
    ...patch,
  };
}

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
    expect(await publicSite.generalFaqs()).toEqual([]);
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
    const input = await articleInput();
    await save('article', input);
    const { publicSite } = app.services;
    const article = await publicSite.article('cara-memilih-domain');
    expect(article).toMatchObject({
      path: '/blog/cara-memilih-domain',
      category: { name: 'Panduan' },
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

  it('menyusun sitemap hanya dari halaman yang ada, dapat diindeks, dan kanonik', async () => {
    const paths = async () => (await app.services.publicSite.sitemap()).map(({ path }) => path);
    expect(await paths()).toEqual([]);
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
    expect(await paths()).toEqual(['/', '/jasa', '/harga', '/jasa/pembuatan-website', '/tentang']);
    await save('article', await articleInput());
    expect(await paths()).toEqual([
      '/',
      '/jasa',
      '/harga',
      '/blog',
      '/jasa/pembuatan-website',
      '/blog/cara-memilih-domain',
      '/tentang',
    ]);
  });

  it('menyusun navigasi dari halaman yang benar-benar berisi', async () => {
    const { publicSite } = app.services;
    expect(await publicSite.navigation()).toEqual({ header: [], footer: [] });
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
      footer: [{ label: 'Kebijakan Privasi', href: '/kebijakan-privasi' }],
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
});
