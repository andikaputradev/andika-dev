import { readFileSync } from 'node:fs';
import { eq, inArray } from 'drizzle-orm';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import type { DatabaseHandle } from '../../src/server/db/database';
import {
  faqs,
  pages,
  portfolioProjects,
  products,
  servicePackages,
  services,
  testimonials,
} from '../../src/server/db/schema';
import { seedPreviewFromEnv } from '../../scripts/lib/seed-preview-from-env';
import { runSeed } from '../../src/server/db/seed/run';
import { createTestApp, owner } from './app';
import { migratedDatabase, requireTestDatabaseUrl } from './helpers';

let handle: DatabaseHandle;

beforeAll(async () => {
  handle = await migratedDatabase();
});

afterAll(async () => {
  await handle.close();
});

describe('seed saat build preview', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  function deployTo(environment: string): void {
    vi.stubEnv('VERCEL_ENV', environment);
    vi.stubEnv('DATABASE_URL_UNPOOLED', requireTestDatabaseUrl());
  }

  it.each(['production', 'development'])('menolak lingkungan %s tanpa menulis', async (name) => {
    deployTo(name);
    await expect(seedPreviewFromEnv()).rejects.toThrow('hanya untuk preview');
    expect(await handle.db.select().from(services)).toHaveLength(0);
  });

  it('mengisi basis data kosong, lalu tidak menyentuhnya lagi meskipun barisnya dihapus', async () => {
    deployTo('preview');
    expect(await seedPreviewFromEnv()).toMatchObject({ services: 6, packages: 21, pages: 4 });

    await handle.db.delete(faqs);
    await handle.db.update(services).set({ deletedAt: new Date() });
    expect(await seedPreviewFromEnv()).toBeUndefined();
    expect(await handle.db.select().from(faqs)).toHaveLength(0);
    expect(await handle.db.select().from(services)).toHaveLength(6);

    await handle.close();
    handle = await migratedDatabase();
  });
});

describe('seed', () => {
  it('idempoten: menjalankan dua kali menghasilkan jumlah yang sama', async () => {
    const first = await runSeed(handle.db);
    const second = await runSeed(handle.db);
    expect(first).toEqual({
      services: 6,
      packages: 21,
      faqs: 19,
      portfolioProjects: 3,
      products: 1,
      pages: 4,
      settings: 2,
    });
    expect(second).toEqual(first);
  });

  it('tidak membuat testimoni dan menyimpan proyek portofolio sebagai draft dengan izin tercatat', async () => {
    const rows = await handle.db.select().from(testimonials);
    expect(rows).toHaveLength(0);
    const projects = await handle.db.select().from(portfolioProjects);
    expect(projects.map((p) => p.status)).toEqual(['draft', 'draft', 'draft']);
    expect(projects.every((p) => p.publicationPermission === 'owner_confirmed')).toBe(true);
  });

  it('menerbitkan layanan dengan isi halaman yang lolos syarat terbit dari panel admin', async () => {
    const app = createTestApp(handle, { siteStage: 'preview' });
    app.clock.set(new Date(Date.now() + 60_000).toISOString());
    const { content, publicSite } = app.services;
    const visible = await publicSite.services();
    expect(visible.map((service) => service.slug)).toEqual([
      'pembuatan-website',
      'pembuatan-aplikasi-android',
      'upload-play-store',
      'joki-koding',
    ]);
    for (const service of visible) {
      const { meta, input } = await content.detail('service', service.id);
      const saved = await content.save(owner, {
        entity: 'service',
        id: service.id,
        version: meta.version,
        input,
        intent: { kind: 'publish' },
      });
      expect(saved.status).toBe('published');
      const detail = await publicSite.service(service.slug);
      expect(detail?.seo.title).toContain('Andika Putra Dev');
      expect(detail?.faqs.length).toBeGreaterThanOrEqual(2);
    }
    expect((await publicSite.faqGroups()).map(({ label, items }) => [label, items.length])).toEqual(
      [
        ['Biaya', 3],
        ['Pengerjaan', 2],
        ['Kepemilikan dan batasan', 3],
      ],
    );
  });

  it('menyimpan layanan tanpa harga yang disetujui sebagai draf tanpa paket', async () => {
    const rows = await handle.db
      .select()
      .from(services)
      .where(inArray(services.slug, ['keamanan-siber', 'web3-blockchain']))
      .orderBy(services.sortOrder);
    expect(rows.map((row) => [row.category, row.status, row.publishedAt])).toEqual([
      ['keamanan_siber', 'draft', null],
      ['web3_blockchain', 'draft', null],
    ]);
    const packages = await handle.db
      .select()
      .from(servicePackages)
      .where(
        inArray(
          servicePackages.serviceId,
          rows.map((row) => row.id),
        ),
      );
    expect(packages).toHaveLength(0);
  });

  it('menyimpan halaman kebijakan dan Tentang sebagai draf yang siap ditinjau pemilik', async () => {
    const app = createTestApp(handle, { siteStage: 'preview' });
    const { content, publicSite } = app.services;
    expect(await publicSite.pages()).toEqual([]);
    const rows = await handle.db.select().from(pages).orderBy(pages.slug);
    expect(rows.map(({ slug, kind, status }) => [slug, kind, status])).toEqual([
      ['kebijakan-privasi', 'privacy', 'draft'],
      ['pernyataan-aksesibilitas', 'accessibility', 'draft'],
      ['syarat-layanan', 'terms', 'draft'],
      ['tentang', 'about', 'draft'],
    ]);
    for (const { id } of rows) {
      const { issues } = await content.detail('page', id);
      expect(issues.filter(({ level }) => level === 'error')).toEqual([]);
    }
  });

  it('menyimpan HW POS sebagai produk draf yang harganya belum diisi', async () => {
    const rows = await handle.db.select().from(products);
    expect(rows.map((row) => [row.slug, row.status, row.publishedAt, row.priceIdr])).toEqual([
      ['hwpos', 'draft', null, null],
    ]);
  });

  it('membuat HW POS siap terbit begitu harganya diisi', async () => {
    const { content } = createTestApp(handle).services;
    const [row] = await handle.db.select().from(products);
    if (row === undefined) throw new Error('Produk seed tidak ada');
    const { meta, input } = await content.detail('product', row.id);
    const saved = await content.save(owner, {
      entity: 'product',
      id: row.id,
      version: meta.version,
      input: { ...input, priceIdr: 1_000 },
      intent: { kind: 'publish' },
    });
    expect(saved.status).toBe('published');
    await runSeed(handle.db);
    const [after] = await handle.db.select().from(products);
    expect(after?.priceIdr).toBe(1_000);
  });

  it('tidak memunculkan kembali produk yang dibuang ke sampah', async () => {
    await handle.db
      .update(products)
      .set({ deletedAt: new Date() })
      .where(eq(products.slug, 'hwpos'));
    await runSeed(handle.db);
    expect(await handle.db.select().from(products)).toHaveLength(1);
  });

  it('menyediakan layanan untuk setiap tujuan redirect situs lama', async () => {
    const targets = readFileSync('docs/phase3/redirect-situs-lama.csv', 'utf8')
      .trim()
      .split('\n')
      .slice(1)
      .map((line) => line.split(',')[1] ?? '')
      .filter((path) => path.startsWith('/jasa/'))
      .map((path) => path.slice('/jasa/'.length));
    const rows = await handle.db.select({ slug: services.slug }).from(services);
    expect(targets).toEqual(expect.arrayContaining(['keamanan-siber', 'web3-blockchain']));
    expect(rows.map((row) => row.slug)).toEqual(expect.arrayContaining(targets));
  });

  it('tidak menimpa perubahan yang dibuat admin setelah seed', async () => {
    await handle.db
      .update(faqs)
      .set({ answer: 'Jawaban hasil suntingan admin.' })
      .where(eq(faqs.slug, 'revisi'));
    await runSeed(handle.db);
    const row = (await handle.db.select().from(faqs).where(eq(faqs.slug, 'revisi')))[0];
    expect(row?.answer).toBe('Jawaban hasil suntingan admin.');
  });
});
