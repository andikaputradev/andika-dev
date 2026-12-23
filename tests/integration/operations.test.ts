import type { Pool } from 'pg';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { emptyArticle } from '../../src/features/articles/schemas';
import type { DatabaseHandle } from '../../src/server/db/database';
import {
  ConflictError,
  ForbiddenError,
  RateLimitedError,
  ValidationError,
} from '../../src/server/errors';
import { createDatabaseJobLock } from '../../src/server/services/job-lock';
import { createUnitOfWork, MissingAuditError } from '../../src/server/unit-of-work';
import { publicRedirects } from '../../src/server/repositories/redirect-repository';
import { createTestApp, owner, type TestApp } from './app';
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
    'truncate table redirects, leads, lead_notes, site_settings, content_revisions, job_runs, rate_limits, articles, article_categories, article_tags restart identity cascade',
  );
  app = createTestApp(handle);
});

describe('redirect', () => {
  const rule = (from: string, to: string, code = 301, flatten = false) => ({
    from,
    to,
    code,
    flatten,
  });

  it('menormalkan asal, menolak halaman hidup, dan menginvalidasi tag', async () => {
    const { redirects } = app.services;
    const created = await redirects.create(owner, rule('https://lama.test/Layanan/', '/jasa'));
    expect(created).toMatchObject({ fromPath: '/layanan', toPath: '/jasa', source: 'manual' });
    expect(app.tags).toContain('redirects');
    for (const page of ['/harga', '/hwpos']) {
      await expect(redirects.create(owner, rule(page, '/jasa'))).rejects.toBeInstanceOf(
        ValidationError,
      );
    }
    await expect(redirects.create(owner, rule('/layanan', '/blog'))).rejects.toBeInstanceOf(
      ValidationError,
    );
    await expect(
      redirects.create(owner, rule('/x', 'https://jahat.example')),
    ).rejects.toBeInstanceOf(ValidationError);
  });

  it('menolak lingkaran dan menawarkan perataan rantai', async () => {
    const { redirects } = app.services;
    await redirects.create(owner, rule('/b', '/jasa'));
    await expect(redirects.create(owner, rule('/a', '/b'))).rejects.toMatchObject({
      fieldErrors: { to: [expect.stringContaining('ratakan')] },
    });
    expect(await redirects.create(owner, rule('/a', '/b', 301, true))).toMatchObject({
      toPath: '/jasa',
    });
    await redirects.create(owner, rule('/asal', '/tujuan'));
    const second = await redirects.find(
      (await pool.query<{ id: string }>("select id from redirects where from_path = '/b'")).rows[0]
        ?.id ?? '',
    );
    await expect(
      redirects.create(owner, rule('/tujuan', '/asal', 301, true)),
    ).rejects.toMatchObject({ fieldErrors: { to: [expect.stringContaining('lingkaran')] } });
    await expect(
      redirects.update(owner, { id: second.id, version: 9 }, rule('/b', '/blog')),
    ).rejects.toBeInstanceOf(ConflictError);
  });

  it('tidak membiarkan rantai terbentuk dari arah masuk', async () => {
    const { redirects } = app.services;
    await redirects.create(owner, rule('/pertama', '/kedua'));
    await expect(redirects.create(owner, rule('/kedua', '/jasa'))).rejects.toMatchObject({
      fieldErrors: { to: [expect.stringContaining('ratakan')] },
    });
    await redirects.create(owner, rule('/kedua', '/jasa', 301, true));
    await redirects.create(owner, rule('/lawas', '/usang', 302));
    await redirects.create(owner, rule('/usang', '', 410, true));
    expect(await publicRedirects(handle.db)).toEqual([
      { fromPath: '/kedua', toPath: '/jasa', statusCode: 301 },
      { fromPath: '/lawas', toPath: null, statusCode: 410 },
      { fromPath: '/pertama', toPath: '/jasa', statusCode: 301 },
      { fromPath: '/usang', toPath: null, statusCode: 410 },
    ]);
  });

  it('memberi hasil impor yang sama apa pun urutan barisnya', async () => {
    const { redirects } = app.services;
    await redirects.create(owner, rule('/lebih-lama', '/satu'));
    const csv = ['/satu,/dua,301', '/dua,/jasa,301'].join('\n');
    const preview = await redirects.previewImport(csv);
    expect(preview.rows.map((row) => row.to)).toEqual(['/jasa', '/jasa']);
    expect(await redirects.importCsv(owner, csv)).toBe(2);
    expect((await publicRedirects(handle.db)).map((item) => [item.fromPath, item.toPath])).toEqual([
      ['/dua', '/jasa'],
      ['/lebih-lama', '/jasa'],
      ['/satu', '/jasa'],
    ]);
  });

  it('mengimpor CSV yang sah dan melewati baris bermasalah', async () => {
    const csv = [
      'dari,ke,kode',
      '/layanan,/jasa,301',
      '/lama,,410',
      '/admin,/jasa,301',
      '/layanan,/blog,301',
      '/lompat,/layanan,302',
    ].join('\n');
    const { redirects } = app.services;
    const preview = await redirects.previewImport(csv);
    expect(preview.valid).toBe(3);
    expect(preview.rows.map((row) => row.problem === null)).toEqual([
      true,
      true,
      false,
      false,
      true,
    ]);
    expect(preview.rows.at(-1)).toMatchObject({ to: '/jasa' });
    expect((await pool.query('select 1 from redirects')).rowCount).toBe(0);
    expect(await redirects.importCsv(owner, csv)).toBe(3);
    expect(await publicRedirects(handle.db)).toEqual([
      { fromPath: '/lama', toPath: null, statusCode: 410 },
      { fromPath: '/layanan', toPath: '/jasa', statusCode: 301 },
      { fromPath: '/lompat', toPath: '/jasa', statusCode: 302 },
    ]);
    const audit = await pool.query<{ metadata: unknown }>(
      "select metadata from audit_logs where action = 'redirect.import' order by created_at desc limit 1",
    );
    expect(audit.rows[0]?.metadata).toEqual({ inserted: 3, skipped: 2, flattened: 0 });
  });
});

describe('leads', () => {
  async function addLead(name: string, patch: { whatsapp?: string; retain?: string } = {}) {
    const result = await pool.query<{ id: string }>(
      `insert into leads (name, whatsapp, service_category, message, consent_recorded_at, retain_until, created_at)
       values ($1, $2, 'website', 'Pesan uji yang cukup', now(), $3, '2026-11-20T00:00:00Z') returning id`,
      [name, patch.whatsapp ?? '6281234567890', patch.retain ?? '2027-11-20T00:00:00Z'],
    );
    return result.rows[0]?.id ?? '';
  }

  const filter = { q: '', status: null, from: null, until: null, utm: '' };

  async function read(stream: AsyncGenerator<string>): Promise<string> {
    let output = '';
    for await (const chunk of stream) output += chunk;
    return output;
  }

  it('mengubah status dengan pembanding status lama dan tidak mencatat PII', async () => {
    const id = await addLead('Budi Rahasia');
    const { leads } = app.services;
    await leads.move(owner, { id, from: 'new', to: 'contacted' });
    await expect(leads.move(owner, { id, from: 'new', to: 'contacted' })).rejects.toBeInstanceOf(
      ConflictError,
    );
    await expect(leads.move(owner, { id, from: 'contacted', to: 'new' })).rejects.toBeInstanceOf(
      ConflictError,
    );
    await leads.addNote(owner, id, 'Sudah dihubungi, nomor 081234567890');
    const detail = await leads.detail(id, 'Andika Putra Dev');
    expect(detail.notes).toHaveLength(1);
    expect(detail.replyUrl).toMatch(/^https:\/\/wa\.me\/6281234567890\?text=Halo%20Budi/);
    await leads.remove(owner, id);
    const audit = await pool.query<{ dump: string }>(
      "select coalesce(string_agg(metadata::text, ' '), '') as dump from audit_logs where entity = 'lead'",
    );
    expect(audit.rows[0]?.dump).not.toMatch(/Budi|81234567890/);
  });

  it('mengekspor CSV aman formula dengan satu audit jumlah baris', async () => {
    await addLead('=HYPERLINK("http://jahat.example")');
    await addLead('+62 "kutip"');
    const { leads } = app.services;
    const ticket = await leads.prepareExport(owner, { filter, columns: ['name', 'status'] });
    expect(ticket.rows).toBe(2);
    await addLead('Datang belakangan');
    const csv = await read(leads.exportRows(ticket.token, 'sesi-uji'));
    expect(csv).toContain('"\'=HYPERLINK(""http://jahat.example"")","Baru"');
    expect(csv).toContain('"\'+62 ""kutip""","Baru"');
    expect(() => leads.exportRows(ticket.token, 'sesi-lain')).toThrow(ForbiddenError);
    expect(() => leads.exportRows(`${ticket.token}x`, 'sesi-uji')).toThrow(ForbiddenError);
    app.clock.advance(3 * 60_000);
    expect(() => leads.exportRows(ticket.token, 'sesi-uji')).toThrow(ForbiddenError);
    const audit = await pool.query<{ metadata: unknown }>(
      "select metadata from audit_logs where action = 'lead.export'",
    );
    expect(audit.rows).toEqual([{ metadata: { rows: 2, columns: ['name', 'status'] } }]);
  });

  it.each([
    ['berbeda detik', "interval '1 second'"],
    ['bersamaan', "interval '0'"],
  ])('mengekspor tiap lead tepat sekali saat cap waktu %s', async (_label, step) => {
    await pool.query(
      `insert into leads (name, whatsapp, service_category, message, consent_recorded_at, retain_until, created_at)
       select 'Lead ' || n, '6281234567890', 'website', 'Pesan uji yang cukup', now(), '2027-11-20T00:00:00Z',
              timestamptz '2026-11-20T00:00:00.000500Z' + n * ${step}
       from generate_series(1, 401) as n`,
    );
    const { leads } = app.services;
    const ticket = await leads.prepareExport(owner, { filter, columns: ['name'] });
    const rows: string[] = [];
    for await (const chunk of leads.exportRows(ticket.token, 'sesi-uji')) {
      rows.push(...chunk.split('\r\n').filter((line) => line.startsWith('"Lead ')));
      if (rows.length > 1000) break;
    }
    expect(rows).toHaveLength(401);
    expect(new Set(rows).size).toBe(401);
  });

  it('menghapus lead yang melewati masa simpan', async () => {
    await addLead('Lama', { retain: '2026-11-30T00:00:00Z' });
    await addLead('Baru');
    expect(await app.services.jobs.run('retention-leads')).toMatchObject({
      counts: { deleted: 1 },
    });
    expect((await app.services.leads.stats()).byStatus.new).toBe(1);
  });
});

describe('pengaturan', () => {
  it('membaca bentuk lama, menyimpan berversi, dan memulihkan', async () => {
    await pool.query(
      `insert into site_settings (key, value) values ('contact', '{"whatsapp":"+6287730139582","email":"a@contoh.test","domicile":"Wonosobo","serviceArea":"Indonesia"}')`,
    );
    const { settings } = app.services;
    const before = await settings.entries();
    expect(before.contact).toMatchObject({
      version: 1,
      value: { whatsapp: '6287730139582', address: null },
    });
    expect(before.brand.version).toBe(0);
    const value = { ...before.contact.value, address: 'Jalan Contoh 1' };
    expect(await settings.save(owner, { key: 'contact', version: 1, value })).toEqual({
      version: 2,
    });
    await expect(
      settings.save(owner, { key: 'contact', version: 1, value }),
    ).rejects.toBeInstanceOf(ConflictError);
    const oldest = (await settings.revisions('contact')).at(-1);
    await settings.restore(owner, { key: 'contact', version: 2, revisionId: oldest?.id ?? '' });
    expect((await settings.values()).contact.address).toBeNull();
    const audit = await pool.query<{ dump: string }>(
      "select string_agg(metadata::text, ' ') as dump from audit_logs where entity = 'setting'",
    );
    expect(audit.rows[0]?.dump).not.toContain('Jalan Contoh');
  });

  it('menolak tautan sosial di luar daftar izin', async () => {
    await expect(
      app.services.settings.save(owner, {
        key: 'social',
        version: 0,
        value: { links: [{ label: 'Lain', url: 'https://contoh.example/a' }] },
      }),
    ).rejects.toMatchObject({ fieldErrors: { 'links.0.url': [expect.any(String)] } });
  });
});

describe('kategori dan tag', () => {
  it('mencegah penghapusan selama masih dipakai', async () => {
    const { content, taxonomy } = app.services;
    const category = await taxonomy.saveCategory(owner, null, {
      name: 'Panduan',
      slug: 'panduan',
      description: null,
    });
    await expect(
      taxonomy.saveCategory(owner, null, { name: 'panduan', slug: 'lain', description: null }),
    ).rejects.toBeInstanceOf(ValidationError);
    await content.save(owner, {
      entity: 'article',
      id: null,
      version: null,
      input: {
        ...emptyArticle,
        title: 'Judul Uji',
        slug: 'judul-uji',
        categoryId: category.id,
        tags: ['web'],
      },
      intent: { kind: 'save' },
    });
    const [tag] = await taxonomy.tags();
    expect(tag).toMatchObject({ slug: 'web', articleCount: 1 });
    await expect(
      taxonomy.remove(owner, 'category', { id: category.id, version: 1 }),
    ).rejects.toBeInstanceOf(ConflictError);
    await expect(
      taxonomy.remove(owner, 'tag', { id: tag?.id ?? '', version: 1 }),
    ).rejects.toBeInstanceOf(ConflictError);
  });
});

describe('infrastruktur mutasi', () => {
  it.each(['reconcile-media', 'publish-due'] as const)(
    'mencatat pemilik yang menjalankan %s secara manual',
    async (job) => {
      expect((await app.services.jobs.runManually(owner, job)).status).toBe('succeeded');
      const audit = await pool.query(
        "select actor_id, entity, entity_id, metadata from audit_logs where action = 'job.manual_run' and entity_id = $1 order by created_at desc limit 1",
        [job],
      );
      expect(audit.rows).toEqual([
        { actor_id: owner.id, entity: 'job', entity_id: job, metadata: { status: 'succeeded' } },
      ]);
    },
  );

  it('membatalkan transaksi tanpa entri audit', async () => {
    const uow = createUnitOfWork(handle.db, { invalidate: () => undefined });
    await expect(uow.mutate(owner, () => Promise.resolve(1))).rejects.toBeInstanceOf(
      MissingAuditError,
    );
  });

  it('membatasi laju per jendela dan pulih pada jendela berikutnya', async () => {
    const consume = () =>
      app.container.rateLimiter.consume('uji:pemilik', [{ limit: 2, windowSeconds: 60 }]);
    await consume();
    await consume();
    await expect(consume()).rejects.toBeInstanceOf(RateLimitedError);
    app.clock.advance(60_000);
    await expect(consume()).resolves.toBeUndefined();
  });

  it('mengizinkan satu job berjalan dan merebut sewa yang habis', async () => {
    const lock = createDatabaseJobLock(handle.db, app.clock);
    const results = await Promise.all([
      lock.acquire('publish-due', 60),
      lock.acquire('publish-due', 60),
    ]);
    expect(results.filter((lease) => lease !== undefined)).toHaveLength(1);
    expect(await app.services.jobs.run('publish-due')).toEqual({ status: 'skipped' });
    app.clock.advance(61_000);
    expect((await app.services.jobs.run('publish-due')).status).toBe('succeeded');
    const runs = await pool.query<{ status: string }>(
      'select status from job_runs order by started_at',
    );
    expect(runs.rows.map((row) => row.status)).toEqual(['failed', 'succeeded']);
  });
});
