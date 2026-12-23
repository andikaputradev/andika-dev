import type { Pool } from 'pg';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { emptyArticle, type ArticleInput } from '../../src/features/articles/schemas';
import { emptyFaq } from '../../src/features/faq/schemas';
import { emptyPage, type PageInput } from '../../src/features/pages/schemas';
import { emptyProject } from '../../src/features/projects/schemas';
import { emptyPackage } from '../../src/features/services/empty-package';
import { emptyService, type ServiceInput } from '../../src/features/services/schemas';
import { emptyTestimonial } from '../../src/features/testimonials/schemas';
import { docFromText } from '../../src/features/content/rich-text/transform';
import type { DatabaseHandle } from '../../src/server/db/database';
import { ConflictError, NotFoundError, ValidationError } from '../../src/server/errors';
import {
  findVisible,
  listVisible,
  sitemapEntries,
} from '../../src/server/repositories/content/public-reads';
import { createTestApp, owner, uploadImage, type TestApp } from './app';
import { migratedDatabase } from './helpers';

let handle: DatabaseHandle;
let pool: Pool;
let app: TestApp;
let categoryId: string;

beforeAll(async () => {
  handle = await migratedDatabase();
  pool = handle.pool;
});

afterAll(async () => {
  await handle.close();
});

beforeEach(async () => {
  await pool.query(
    'truncate table pages, media_usages, portfolio_gallery, article_tag_links, articles, article_categories, article_tags, testimonials, portfolio_projects, faqs, products, service_packages, services, media, media_upload_intents, redirects, content_revisions, site_settings restart identity cascade',
  );
  app = createTestApp(handle);
  const category = await app.services.taxonomy.saveCategory(owner, null, {
    name: 'Panduan',
    slug: 'panduan',
    description: null,
  });
  categoryId = category.id;
});

const seo = {
  seoTitle: 'Jasa Pembuatan Website Profesional di Jawa Tengah',
  seoDescription: 'Pembuatan website untuk usaha kecil dan menengah.',
};

function service(patch: Partial<ServiceInput> = {}): ServiceInput {
  return {
    ...emptyService,
    ...seo,
    name: 'Pembuatan Website',
    slug: 'pembuatan-website',
    summary: 'Website cepat dan mudah dikelola untuk usaha kecil.',
    packages: [
      {
        ...emptyPackage(),
        name: 'Landing page',
        slug: 'landing-page',
        audience: 'Usaha yang baru mulai',
        outcome: 'Satu halaman siap promosi',
        features: [
          { text: 'Desain responsif', included: true },
          { text: 'Integrasi pembayaran', included: false },
        ],
        priceMinIdr: 1_500_000,
        priceMaxIdr: 3_000_000,
      },
    ],
    ...patch,
  };
}

function article(coverMediaId: string | null, patch: Partial<ArticleInput> = {}): ArticleInput {
  return {
    ...emptyArticle,
    ...seo,
    title: 'Cara Memilih Domain',
    slug: 'cara-memilih-domain',
    excerpt: 'Panduan singkat memilih nama domain.',
    body: docFromText('Domain yang baik mudah diingat dan mudah diketik oleh calon pelanggan.'),
    coverMediaId,
    categoryId,
    ...patch,
  };
}

async function fieldErrors(promise: Promise<unknown>): Promise<Record<string, string[]>> {
  const error: unknown = await promise.then(
    () => undefined,
    (reason: unknown) => reason,
  );
  if (!(error instanceof ValidationError))
    throw new Error(`Bukan galat validasi: ${String(error)}`);
  return error.fieldErrors;
}

async function auditActions(): Promise<string[]> {
  const result = await pool.query<{ action: string }>(
    'select action from audit_logs order by created_at, id',
  );
  return result.rows.map((row) => row.action);
}

describe('siklus hidup layanan', () => {
  it('memeriksa isian kosong tanpa melempar dan menyebut setiap isian yang salah', async () => {
    const issues = await app.services.content.check('service', null, emptyService);
    expect(issues.every((issue) => issue.level === 'error')).toBe(true);
    expect(issues.map((issue) => issue.field)).toEqual(expect.arrayContaining(['name', 'slug']));
  });

  it('menyimpan layanan beserta paket dalam satu versi dan mencatat perubahan harga', async () => {
    const { content } = app.services;
    const created = await content.save(owner, {
      entity: 'service',
      id: null,
      version: null,
      input: service(),
      intent: { kind: 'save' },
    });
    expect(created).toMatchObject({ version: 1, status: 'draft', publishedAt: null });
    const detail = await content.detail('service', created.id);
    expect(detail.input.packages).toHaveLength(1);
    const [first] = detail.input.packages;
    if (first === undefined) throw new Error('paket tidak tersimpan');
    const updated = await content.save(owner, {
      entity: 'service',
      id: created.id,
      version: 1,
      input: { ...detail.input, packages: [{ ...first, priceMinIdr: 2_000_000 }] },
      intent: { kind: 'publish' },
    });
    expect(updated).toMatchObject({ version: 2, status: 'published' });
    const audit = await pool.query<{ metadata: Record<string, unknown> }>(
      "select metadata from audit_logs where entity_id = $1 and action = 'content.publish'",
      [created.id],
    );
    expect(audit.rows[0]?.metadata).toMatchObject({
      version: 2,
      packagePrices: [
        { package: 'landing-page', changes: { priceMinIdr: { from: 1_500_000, to: 2_000_000 } } },
      ],
    });
    const rows = await pool.query<{ includes: string[]; status: string }>(
      'select includes, status from service_packages where deleted_at is null',
    );
    expect(rows.rows).toEqual([{ includes: ['Desain responsif'], status: 'published' }]);
  });

  it('menghapus lunak paket yang hilang lalu menghidupkannya kembali dari versi lama', async () => {
    const { content } = app.services;
    const created = await content.save(owner, {
      entity: 'service',
      id: null,
      version: null,
      input: service(),
      intent: { kind: 'save' },
    });
    await content.save(owner, {
      entity: 'service',
      id: created.id,
      version: 1,
      input: service({ packages: [] }),
      intent: { kind: 'save' },
    });
    expect((await content.detail('service', created.id)).input.packages).toHaveLength(0);
    const { revisions } = await content.detail('service', created.id);
    expect(revisions.map((item) => item.version)).toEqual([2, 1]);
    const oldest = revisions.at(-1);
    if (oldest === undefined) throw new Error('riwayat kosong');
    const restored = await content.restoreRevision(owner, {
      entity: 'service',
      id: created.id,
      version: 2,
      revisionId: oldest.id,
    });
    expect(restored.version).toBe(3);
    const after = await content.detail('service', created.id);
    expect(after.input.packages.map((item) => item.slug)).toEqual(['landing-page']);
    expect(after.revisions.map((item) => item.version)).toEqual([3, 2, 1]);
  });

  it('menolak terbit ketika gerbang belum terpenuhi', async () => {
    const errors = await fieldErrors(
      app.services.content.save(owner, {
        entity: 'service',
        id: null,
        version: null,
        input: service({ packages: [], summary: '', seoTitle: null }),
        intent: { kind: 'publish' },
      }),
    );
    expect(Object.keys(errors).sort()).toEqual(['packages', 'seoTitle', 'summary']);
    const total = await pool.query('select 1 from services');
    expect(total.rowCount).toBe(0);
  });

  it('memangkas riwayat menjadi dua puluh versi', async () => {
    const { content } = app.services;
    const { id } = await content.save(owner, {
      entity: 'service',
      id: null,
      version: null,
      input: service(),
      intent: { kind: 'save' },
    });
    for (let version = 1; version <= 22; version += 1) {
      await content.save(owner, {
        entity: 'service',
        id,
        version,
        input: service({ name: `Pembuatan Website ${version}` }),
        intent: { kind: 'save' },
      });
    }
    const { revisions } = await content.detail('service', id);
    expect(revisions).toHaveLength(20);
    expect(revisions[0]?.version).toBe(23);
    expect(revisions.at(-1)?.version).toBe(4);
  });
});

describe('kunci optimistis', () => {
  it('menolak versi basi dan membiarkan tepat satu dari dua simpan serentak', async () => {
    const { content } = app.services;
    const { id } = await content.save(owner, {
      entity: 'service',
      id: null,
      version: null,
      input: service(),
      intent: { kind: 'save' },
    });
    const attempt = (name: string) =>
      content.save(owner, {
        entity: 'service',
        id,
        version: 1,
        input: service({ name }),
        intent: { kind: 'save' },
      });
    const results = await Promise.allSettled([attempt('Nama Pertama'), attempt('Nama Kedua')]);
    expect(results.filter((result) => result.status === 'fulfilled')).toHaveLength(1);
    const rejected = results.find((result) => result.status === 'rejected');
    expect(rejected?.reason).toBeInstanceOf(ConflictError);
    expect((await content.meta('service', id)).version).toBe(2);
  });

  it('tidak meninggalkan audit atau invalidasi ketika transaksi gagal', async () => {
    const before = await auditActions();
    app.tags.length = 0;
    await expect(
      app.services.content.save(owner, {
        entity: 'service',
        id: crypto.randomUUID(),
        version: 1,
        input: service(),
        intent: { kind: 'save' },
      }),
    ).rejects.toBeInstanceOf(NotFoundError);
    expect(await auditActions()).toEqual(before);
    expect(app.tags).toEqual([]);
  });
});

describe('artikel', () => {
  it('menjadwalkan, menyembunyikan sampai waktunya, lalu menerbitkan lewat job', async () => {
    const { content, jobs } = app.services;
    const cover = await uploadImage(app);
    const scheduled = await content.save(owner, {
      entity: 'article',
      id: null,
      version: null,
      input: article(cover.id, { tags: ['Domain', ' domain ', 'Pemula'] }),
      intent: { kind: 'schedule', at: new Date('2026-12-02T03:00:00.000Z') },
    });
    expect(scheduled.status).toBe('scheduled');
    expect((await content.detail('article', scheduled.id)).input.tags).toEqual([
      'domain',
      'pemula',
    ]);
    expect(await jobs.run('publish-due')).toMatchObject({ counts: { article: 0 } });
    app.clock.set('2026-12-02T03:00:01.000Z');
    app.tags.length = 0;
    expect(await jobs.run('publish-due')).toMatchObject({ counts: { article: 1 } });
    expect(app.tags).toContain('content:article');
    expect(await content.meta('article', scheduled.id)).toMatchObject({
      status: 'published',
      version: 2,
    });
    expect(await jobs.run('publish-due')).toMatchObject({ counts: { article: 0 } });
  });

  it('menolak jadwal yang sudah lewat', async () => {
    const cover = await uploadImage(app);
    const errors = await fieldErrors(
      app.services.content.save(owner, {
        entity: 'article',
        id: null,
        version: null,
        input: article(cover.id),
        intent: { kind: 'schedule', at: new Date('2026-11-30T03:00:00.000Z') },
      }),
    );
    expect(errors['scheduleAt']).toBeDefined();
  });

  it('membuat redirect dan memperbarui tautan internal saat slug artikel terbit berubah', async () => {
    const { content } = app.services;
    const cover = await uploadImage(app);
    const target = await content.save(owner, {
      entity: 'article',
      id: null,
      version: null,
      input: article(cover.id),
      intent: { kind: 'publish' },
    });
    const linking = await content.save(owner, {
      entity: 'article',
      id: null,
      version: null,
      input: article(cover.id, {
        title: 'Panduan Hosting',
        slug: 'panduan-hosting',
        seoTitle: 'Panduan Hosting untuk Usaha Kecil dan Menengah',
        body: {
          type: 'doc',
          content: [
            {
              type: 'paragraph',
              content: [
                {
                  type: 'text',
                  text: 'panduan domain',
                  marks: [{ type: 'link', attrs: { href: '/blog/cara-memilih-domain#tips' } }],
                },
              ],
            },
          ],
        },
      }),
      intent: { kind: 'publish' },
    });
    const moved = await content.save(owner, {
      entity: 'article',
      id: target.id,
      version: 1,
      input: article(cover.id, { slug: 'memilih-domain' }),
      intent: { kind: 'save' },
    });
    expect(moved.notices).toHaveLength(2);
    const again = await content.save(owner, {
      entity: 'article',
      id: target.id,
      version: moved.version,
      input: article(cover.id, { slug: 'pilih-domain' }),
      intent: { kind: 'save' },
    });
    const redirects = await pool.query(
      'select from_path, to_path, status_code, source from redirects order by from_path',
    );
    expect(redirects.rows).toEqual([
      {
        from_path: '/blog/cara-memilih-domain',
        to_path: '/blog/pilih-domain',
        status_code: 301,
        source: 'slug_change',
      },
      {
        from_path: '/blog/memilih-domain',
        to_path: '/blog/pilih-domain',
        status_code: 301,
        source: 'slug_change',
      },
    ]);
    const linked = await content.detail('article', linking.id);
    expect(JSON.stringify(linked.input.body)).toContain('/blog/pilih-domain#tips');
    expect(linked.meta.version).toBe(3);
    await content.save(owner, {
      entity: 'article',
      id: target.id,
      version: again.version,
      input: article(cover.id),
      intent: { kind: 'save' },
    });
    const back = await pool.query<{ from_path: string; to_path: string }>(
      'select from_path, to_path from redirects order by from_path',
    );
    expect(back.rows).toEqual([
      { from_path: '/blog/memilih-domain', to_path: '/blog/cara-memilih-domain' },
      { from_path: '/blog/pilih-domain', to_path: '/blog/cara-memilih-domain' },
    ]);
  });

  it('tidak membuat redirect untuk draf yang belum pernah terbit', async () => {
    const { content } = app.services;
    const draft = await content.save(owner, {
      entity: 'article',
      id: null,
      version: null,
      input: article(null),
      intent: { kind: 'save' },
    });
    const moved = await content.save(owner, {
      entity: 'article',
      id: draft.id,
      version: 1,
      input: article(null, { slug: 'slug-baru' }),
      intent: { kind: 'save' },
    });
    expect(moved.notices).toEqual([]);
    expect((await pool.query('select 1 from redirects')).rowCount).toBe(0);
  });

  it('menolak terbit dengan tautan internal rusak', async () => {
    const cover = await uploadImage(app);
    const errors = await fieldErrors(
      app.services.content.save(owner, {
        entity: 'article',
        id: null,
        version: null,
        input: article(cover.id, {
          body: {
            type: 'doc',
            content: [
              {
                type: 'paragraph',
                content: [
                  {
                    type: 'text',
                    text: 'layanan kami',
                    marks: [{ type: 'link', attrs: { href: '/jasa/tidak-ada' } }],
                  },
                ],
              },
            ],
          },
        }),
        intent: { kind: 'publish' },
      }),
    );
    expect(errors['body']?.join(' ')).toContain('/jasa/tidak-ada');
  });
});

describe('sampah', () => {
  it('memindahkan, memulihkan dengan sufiks slug, lalu menghapus permanen hanya dari Sampah', async () => {
    const { content } = app.services;
    const save = (name: string) =>
      content.save(owner, {
        entity: 'service',
        id: null,
        version: null,
        input: service({ name }),
        intent: { kind: 'save' },
      });
    const first = await save('Layanan Pertama');
    await expect(
      content.purge(owner, { entity: 'service', id: first.id, version: 1 }),
    ).rejects.toBeInstanceOf(ConflictError);
    await content.transition(
      owner,
      { entity: 'service', id: first.id, version: 1 },
      { kind: 'trash' },
    );
    await save('Layanan Kedua');
    const restored = await content.transition(
      owner,
      { entity: 'service', id: first.id, version: 2 },
      { kind: 'restore' },
    );
    expect(restored.notices[0]).toContain('pembuatan-website-2');
    expect(await content.meta('service', first.id)).toMatchObject({
      slug: 'pembuatan-website-2',
      status: 'draft',
      deletedAt: null,
    });
    await content.transition(
      owner,
      { entity: 'service', id: first.id, version: 3 },
      { kind: 'trash' },
    );
    await content.purge(owner, { entity: 'service', id: first.id, version: 4 });
    await expect(content.meta('service', first.id)).rejects.toBeInstanceOf(NotFoundError);
    const leftovers = await pool.query('select 1 from content_revisions where entity_id = $1', [
      first.id,
    ]);
    expect(leftovers.rowCount).toBe(0);
  });

  it('mengosongkan Sampah yang lebih tua dari 30 hari lewat job', async () => {
    const { content, jobs } = app.services;
    const { id } = await content.save(owner, {
      entity: 'service',
      id: null,
      version: null,
      input: service(),
      intent: { kind: 'save' },
    });
    await content.transition(owner, { entity: 'service', id, version: 1 }, { kind: 'trash' });
    app.clock.advance(29 * 86_400_000);
    expect(await jobs.run('purge-media')).toMatchObject({ counts: { content: 0 } });
    app.clock.advance(2 * 86_400_000);
    expect(await jobs.run('purge-media')).toMatchObject({ counts: { content: 1 } });
  });
});

describe('aksi massal', () => {
  it('melaporkan konten yang gagal dan mencatat satu audit per entitas', async () => {
    const { content } = app.services;
    const good = await content.save(owner, {
      entity: 'service',
      id: null,
      version: null,
      input: service(),
      intent: { kind: 'save' },
    });
    const bad = await content.save(owner, {
      entity: 'service',
      id: null,
      version: null,
      input: service({ name: 'Tanpa paket', slug: 'tanpa-paket', packages: [] }),
      intent: { kind: 'save' },
    });
    const outcome = await content.bulk(
      owner,
      'service',
      [good, bad].map(({ id, version }) => ({ id, version })),
      { kind: 'publish' },
    );
    expect(outcome.done).toBe(1);
    expect(outcome.failed).toMatchObject([{ id: bad.id, title: 'Tanpa paket' }]);
    const audit = await pool.query(
      "select 1 from audit_logs where action = 'content.publish' and entity_id = $1",
      [good.id],
    );
    expect(audit.rowCount).toBe(1);
  });

  it('membatasi lima puluh konten', async () => {
    const items = Array.from({ length: 51 }, () => ({ id: crypto.randomUUID(), version: 1 }));
    await expect(
      app.services.content.bulk(owner, 'service', items, { kind: 'trash' }),
    ).rejects.toBeInstanceOf(ValidationError);
  });
});

describe('daftar', () => {
  it('memakai dua kueri tetap berapa pun jumlah barisnya', async () => {
    const { content } = app.services;
    for (let index = 0; index < 25; index += 1) {
      await content.save(owner, {
        entity: 'faq',
        id: null,
        version: null,
        input: {
          ...emptyFaq,
          question: `Pertanyaan ke ${index}?`,
          slug: `pertanyaan-ke-${index}`,
          answer: docFromText('Jawaban singkat untuk pertanyaan ini.'),
          sortOrder: index,
        },
        intent: { kind: 'save' },
      });
    }
    let queries = 0;
    const client = pool as unknown as { query: (...args: unknown[]) => unknown };
    const original = client.query.bind(pool);
    client.query = (...args) => {
      queries += 1;
      return original(...args);
    };
    const page = await content.list('faq', {
      page: 2,
      pageSize: 20,
      q: '',
      status: null,
      trash: false,
      sort: 'order',
      direction: 'asc',
    });
    client.query = original;
    expect(page).toMatchObject({ total: 25, pageCount: 2, page: 2 });
    expect(page.items.map((item) => item.sortOrder)).toEqual([20, 21, 22, 23, 24]);
    expect(queries).toBe(2);
    const search = await content.list('faq', {
      page: 1,
      pageSize: 500,
      q: 'ke 1%',
      status: null,
      trash: false,
      sort: 'title',
      direction: 'asc',
    });
    expect(search).toMatchObject({ total: 0, pageSize: 100 });
  });

  const saveFaqs = async (labels: readonly string[]) => {
    const items: { id: string; version: number }[] = [];
    for (const label of labels) {
      const { id, version } = await app.services.content.save(owner, {
        entity: 'faq',
        id: null,
        version: null,
        input: {
          ...emptyFaq,
          question: `Pertanyaan ${label}?`,
          slug: `pertanyaan-${label}`,
          answer: docFromText('Jawaban singkat untuk pertanyaan ini.'),
        },
        intent: { kind: 'save' },
      });
      items.push({ id, version });
    }
    return items;
  };
  const faqOrder = async () => {
    const list = await app.services.content.list('faq', {
      q: '',
      status: null,
      trash: false,
      sort: 'order',
      direction: 'asc',
      page: 1,
      pageSize: 100,
    });
    return list.items.map(({ id, version }) => ({ id, version }));
  };
  const idsOf = (items: readonly { id: string }[]) => items.map((item) => item.id);

  it('mengurutkan ulang dan mencatat satu audit', async () => {
    const { content } = app.services;
    const reversed = (await saveFaqs(['a', 'b', 'c'])).reverse();
    expect(await content.reorder(owner, 'faq', reversed)).toBe(3);
    const current = await faqOrder();
    expect(idsOf(current)).toEqual(idsOf(reversed));
    expect(await content.reorder(owner, 'faq', current)).toBe(0);
  });

  it('menolak urutan dari daftar yang sudah usang', async () => {
    const { content } = app.services;
    const [a, b, c] = await saveFaqs(['a', 'b', 'c']);
    if (a === undefined || b === undefined || c === undefined) throw new Error('FAQ uji kurang');
    await content.reorder(owner, 'faq', [c, b, a]);
    await expect(content.reorder(owner, 'faq', [b, a, c])).rejects.toBeInstanceOf(ConflictError);
    const current = await faqOrder();
    expect(idsOf(current)).toEqual([c.id, b.id, a.id]);

    const [first] = current;
    if (first === undefined) throw new Error('FAQ uji kurang');
    await content.transition(owner, { entity: 'faq', ...first }, { kind: 'trash' });
    await expect(content.reorder(owner, 'faq', [...current].reverse())).rejects.toBeInstanceOf(
      ConflictError,
    );
  });

  it('hanya menerima satu dari dua urutan yang disimpan bersamaan', async () => {
    const { content } = app.services;
    const items = await saveFaqs(['a', 'b', 'c', 'd']);
    const rotated = [...items.slice(1), ...items.slice(0, 1)];
    const reversed = [...items].reverse();
    const results = await Promise.allSettled([
      content.reorder(owner, 'faq', rotated),
      content.reorder(owner, 'faq', reversed),
    ]);
    expect(results.map((result) => result.status).sort()).toEqual(['fulfilled', 'rejected']);
    const refused = results.find((result) => result.status === 'rejected');
    expect(refused?.reason).toBeInstanceOf(ConflictError);
    const winner = results[0].status === 'fulfilled' ? rotated : reversed;
    expect(idsOf(await faqOrder())).toEqual(idsOf(winner));
  });
});

describe('suntingan terbaru', () => {
  it('mengikuti log audit, bukan pengurutan ulang atau isi Sampah', async () => {
    const { content, dashboard } = app.services;
    const saveFaq = (index: number, saved: { id: string; version: number } | null, note: string) =>
      content.save(owner, {
        entity: 'faq',
        id: saved?.id ?? null,
        version: saved?.version ?? null,
        input: {
          ...emptyFaq,
          question: `Suntingan ke ${index}?`,
          slug: `suntingan-ke-${index}`,
          answer: docFromText(note),
        },
        intent: { kind: 'save' },
      });
    const first = await saveFaq(1, null, 'Jawaban pertama.');
    const second = await saveFaq(2, null, 'Jawaban kedua.');
    const third = await saveFaq(3, null, 'Jawaban ketiga.');
    const edited = await saveFaq(1, first, 'Jawaban pertama yang disunting.');
    const recent = async () => (await dashboard.overview()).recent.map((item) => item.id);
    expect(await recent()).toEqual([first.id, third.id, second.id]);

    app.clock.advance(60_000);
    await content.reorder(owner, 'faq', [
      { id: second.id, version: second.version },
      { id: third.id, version: third.version },
      { id: edited.id, version: edited.version },
    ]);
    expect(await recent()).toEqual([first.id, third.id, second.id]);
    const moved = await content.detail('faq', third.id);
    await content.transition(
      owner,
      { entity: 'faq', id: third.id, version: moved.meta.version },
      { kind: 'trash' },
    );
    expect(await recent()).toEqual([first.id, second.id]);
  });
});

describe('gerbang khusus entitas', () => {
  it('menahan testimoni tanpa persetujuan tertulis', async () => {
    const errors = await fieldErrors(
      app.services.content.save(owner, {
        entity: 'testimonial',
        id: null,
        version: null,
        input: {
          ...emptyTestimonial,
          authorName: 'Pengguna Uji',
          quote: 'Teks uji untuk pengujian gerbang, bukan testimoni nyata.',
        },
        intent: { kind: 'publish' },
      }),
    );
    expect(errors['consentStatus']).toBeDefined();
    expect(errors['consentNote']).toBeDefined();
  });

  it('mewajibkan catatan baru saat kutipan yang sudah disetujui disunting', async () => {
    const { content } = app.services;
    const draft = {
      ...emptyTestimonial,
      authorName: 'Pengguna Uji',
      quote: 'Teks uji untuk pengujian, bkan testimoni nyata.',
    };
    const save = (saved: { id: string; version: number } | null, patch: object) =>
      content.save(owner, {
        entity: 'testimonial',
        id: saved?.id ?? null,
        version: saved?.version ?? null,
        input: { ...draft, ...patch },
        intent: { kind: 'save' },
      });
    const consent = { consentStatus: 'granted' as const };
    const fixed = 'Teks uji untuk pengujian, bukan testimoni nyata.';

    let saved = await save(null, {});
    saved = await save(saved, { quote: `${draft.quote} Tambahan.` });
    saved = await save(saved, consent);
    const errors = await fieldErrors(save(saved, { ...consent, quote: fixed }));
    expect(Object.keys(errors)).toEqual(['editNote']);
    saved = await save(saved, { ...consent, quote: fixed, editNote: 'Memperbaiki salah ketik.' });
    const stale = await fieldErrors(
      save(saved, { ...consent, quote: `${fixed} Lagi.`, editNote: 'Memperbaiki salah ketik.' }),
    );
    expect(Object.keys(stale)).toEqual(['editNote']);
    await save(saved, { ...consent, quote: fixed, editNote: 'Memperbaiki salah ketik.' });
  });

  it('menahan proyek tanpa izin, galeri, dan sumber angka', async () => {
    const errors = await fieldErrors(
      app.services.content.save(owner, {
        entity: 'project',
        id: null,
        version: null,
        input: {
          ...emptyProject,
          title: 'Proyek Uji',
          slug: 'proyek-uji',
          categoryLabel: 'Website',
          results: [{ label: 'Kecepatan', value: '2 detik', sourceNote: '' }],
        },
        intent: { kind: 'publish' },
      }),
    );
    expect(Object.keys(errors)).toEqual(
      expect.arrayContaining([
        'coverMediaId',
        'gallery',
        'summary',
        'results.0.sourceNote',
        'publicationPermission',
      ]),
    );
  });
});

describe('kontrak baca publik', () => {
  const at = (value: string) => new Date(value);
  const page = { page: 1, pageSize: 10 };

  it('hanya memperlihatkan konten yang sudah waktunya, tepat pada batas detik', async () => {
    const { content } = app.services;
    const cover = await uploadImage(app);
    const scheduled = await content.save(owner, {
      entity: 'article',
      id: null,
      version: null,
      input: article(cover.id),
      intent: { kind: 'schedule', at: at('2026-12-02T03:00:00.000Z') },
    });
    await content.save(owner, {
      entity: 'article',
      id: null,
      version: null,
      input: article(cover.id, { title: 'Masih Draf Saja', slug: 'masih-draf' }),
      intent: { kind: 'save' },
    });
    const before = at('2026-12-02T02:59:59.999Z');
    const due = at('2026-12-02T03:00:00.000Z');
    expect((await listVisible(handle.db, 'article', { ...page, now: before })).total).toBe(0);
    expect(await findVisible(handle.db, 'article', 'cara-memilih-domain', before)).toBeUndefined();
    const visible = await listVisible(handle.db, 'article', { ...page, now: due });
    expect(visible.items).toMatchObject([
      { id: scheduled.id, publishedAt: due, content: { title: 'Cara Memilih Domain' } },
    ]);
    expect(await findVisible(handle.db, 'article', 'cara-memilih-domain', due)).toMatchObject({
      slug: 'cara-memilih-domain',
    });
    expect(await findVisible(handle.db, 'article', 'masih-draf', due)).toBeUndefined();
    await content.transition(
      owner,
      { entity: 'article', id: scheduled.id, version: 1 },
      { kind: 'trash' },
    );
    expect((await listVisible(handle.db, 'article', { ...page, now: due })).total).toBe(0);
  });

  it('membuang bukti persetujuan dan data internal dari testimoni', async () => {
    await app.services.content.save(owner, {
      entity: 'testimonial',
      id: null,
      version: null,
      input: {
        ...emptyTestimonial,
        authorName: 'Contoh Pemberi',
        quote: 'Kalimat contoh khusus untuk pengujian.',
        consentStatus: 'granted',
        consentDate: '2026-11-30',
        consentNote: 'Catatan izin internal',
        evidenceRef: 'arsip/uji-001',
      },
      intent: { kind: 'publish' },
    });
    const now = app.clock.now();
    const { items } = await listVisible(handle.db, 'testimonial', { ...page, now });
    expect(items).toHaveLength(1);
    expect(JSON.stringify(items)).not.toMatch(/arsip|izin internal|consent|evidence/);
    expect(await findVisible(handle.db, 'testimonial', 'apa-saja', now)).toBeUndefined();
  });

  it('menyusun sitemap tanpa noindex, canonical ke halaman lain, dan produk', async () => {
    const { content } = app.services;
    const cover = await uploadImage(app);
    const publish = (slug: string, patch: Partial<ArticleInput>) =>
      content.save(owner, {
        entity: 'article',
        id: null,
        version: null,
        input: article(cover.id, { title: `Artikel ${slug}`, slug, seoTitle: slug, ...patch }),
        intent: { kind: 'publish' },
      });
    await publish('biasa', {});
    await publish('canonical-sendiri', {
      canonicalUrl: 'https://andikadev.test/blog/canonical-sendiri',
    });
    await publish('canonical-lain', { canonicalUrl: 'https://andikadev.test/blog/biasa' });
    await publish('tanpa-indeks', { noindex: true });
    const entries = await sitemapEntries(handle.db, 'https://andikadev.test', app.clock.now());
    expect(entries.map((entry) => entry.path)).toEqual(['/blog/biasa', '/blog/canonical-sendiri']);
  });
});

describe('halaman statis', () => {
  const page = (patch: Partial<PageInput> = {}): PageInput => ({
    ...emptyPage,
    ...seo,
    title: 'Tentang Andika Putra Dev',
    slug: 'tentang',
    kind: 'about',
    body: docFromText('Andika Putra Dev melayani seluruh Indonesia secara daring.'),
    ...patch,
  });
  const create = (input: PageInput, kind: 'save' | 'publish') =>
    app.services.content.save(owner, {
      entity: 'page',
      id: null,
      version: null,
      input,
      intent: { kind },
    });

  it('terbit di akar situs, masuk sitemap, dan menyimpan riwayat versi', async () => {
    const { id, version } = await create(page(), 'publish');
    const now = app.clock.now();
    expect((await findVisible(handle.db, 'page', 'tentang', now))?.content).toMatchObject({
      kind: 'about',
      title: 'Tentang Andika Putra Dev',
    });
    expect(
      (await sitemapEntries(handle.db, 'https://andikadev.test', now)).map(({ path }) => path),
    ).toEqual(['/tentang']);
    await app.services.content.save(owner, {
      entity: 'page',
      id,
      version,
      input: page({ slug: 'tentang-kami' }),
      intent: { kind: 'save' },
    });
    const detail = await app.services.content.detail('page', id);
    expect(detail.revisions.length).toBeGreaterThan(0);
    const redirects = await pool.query<{ from_path: string; to_path: string }>(
      'select from_path, to_path from redirects',
    );
    expect(redirects.rows).toEqual([{ from_path: '/tentang', to_path: '/tentang-kami' }]);
  });

  it('menahan halaman tanpa isi dan alamat yang dipakai rute bawaan', async () => {
    expect(
      Object.keys(await fieldErrors(create(page({ body: emptyPage.body }), 'publish'))),
    ).toEqual(['body']);
    expect(await fieldErrors(create(page({ slug: 'harga' }), 'save'))).toEqual({
      slug: ['alamat ini dipakai halaman bawaan'],
    });
  });

  it('memeriksa tautan internal ke halaman statis terhadap basis data', async () => {
    const linked = (href: string) =>
      page({
        slug: 'cara-kerja',
        body: {
          type: 'doc',
          content: [
            {
              type: 'paragraph',
              content: [
                { type: 'text', text: 'kebijakan', marks: [{ type: 'link', attrs: { href } }] },
              ],
            },
          ],
        },
      });
    const broken = await app.services.content.check('page', null, linked('/kebijakan-privasi'));
    expect(broken.map((issue) => issue.id)).toContain('tautan-rusak');
    await create(page({ slug: 'kebijakan-privasi', kind: 'privacy' }), 'publish');
    const fixed = await app.services.content.check('page', null, linked('/kebijakan-privasi'));
    expect(fixed.map((issue) => issue.id)).not.toContain('tautan-rusak');
  });

  it('tidak menerima urutan manual', async () => {
    const { id, version } = await create(page(), 'save');
    expect(
      await fieldErrors(app.services.content.reorder(owner, 'page', [{ id, version }])),
    ).toHaveProperty('items');
  });
});
