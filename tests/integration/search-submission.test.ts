import type { Pool } from 'pg';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { DatabaseHandle } from '../../src/server/db/database';
import { createSearchSubmissionService } from '../../src/server/services/search-submission-service';
import { createTestApp, owner, type TestApp } from './app';
import { migratedDatabase } from './helpers';
import { articleInput, saveContent, serviceInput } from './public-content';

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
    'truncate table pages, media_usages, article_tag_links, articles, article_categories, article_tags, faqs, service_packages, services, media, media_upload_intents, redirects, content_revisions, site_settings, search_submissions, job_runs restart identity cascade',
  );
  app = createTestApp(handle, { siteStage: 'live' });
});

const site = (path: string) => `https://andikadev.test${path}`;
const run = () => app.services.jobs.run('search-notify');

async function sentNow(): Promise<string[]> {
  const before = app.fakes.submitted.length;
  expect((await run()).status).toBe('succeeded');
  return app.fakes.submitted.slice(before).flat().sort();
}

async function editArticle(id: string, patch: Record<string, unknown>) {
  const { meta, input } = await app.services.content.detail('article', id);
  app.clock.advance(60_000);
  await app.services.content.save(owner, {
    entity: 'article',
    id,
    version: meta.version,
    input: { ...input, ...patch },
    intent: { kind: 'save' },
  });
}

async function move(id: string, kind: 'withdraw' | 'trash') {
  const { meta } = await app.services.content.detail('article', id);
  app.clock.advance(60_000);
  await app.services.content.transition(
    owner,
    { entity: 'article', id, version: meta.version },
    { kind },
  );
}

describe('pemberitahuan mesin pencari', () => {
  it('mengirim setiap URL kanonik sekali, lalu hanya yang berubah', async () => {
    await saveContent(app, 'service', serviceInput());
    const article = await saveContent(app, 'article', await articleInput(app));
    await saveContent(
      app,
      'article',
      await articleInput(app, { slug: 'masih-draf', title: 'Masih draf' }),
      'save',
    );
    const first = await sentNow();
    expect(first).toEqual(
      expect.arrayContaining([
        site('/'),
        site('/jasa/pembuatan-website'),
        site('/blog/cara-memilih-domain'),
        site('/kontak'),
      ]),
    );
    expect(first).not.toContain(site('/blog/masih-draf'));
    expect(await sentNow()).toEqual([]);

    await editArticle(article.id, { title: 'Cara memilih nama domain usaha' });
    const second = await sentNow();
    expect(second).toContain(site('/blog/cara-memilih-domain'));
    expect(second).not.toContain(site('/jasa/pembuatan-website'));
    expect(await sentNow()).toEqual([]);
  });

  it('mengirim alamat lama dan baru saat slug berganti, dan alamat yang ditarik', async () => {
    const { id } = await saveContent(app, 'article', await articleInput(app));
    await run();
    await editArticle(id, { slug: 'memilih-domain' });
    expect(await sentNow()).toEqual(
      expect.arrayContaining([site('/blog/cara-memilih-domain'), site('/blog/memilih-domain')]),
    );
    await move(id, 'withdraw');
    expect(await sentNow()).toEqual([site('/blog/memilih-domain')]);
    expect(await sentNow()).toEqual([]);
  });

  it('tidak mengirim halaman noindex, dan mengirimnya lagi setelah dibuka', async () => {
    const { id } = await saveContent(app, 'article', await articleInput(app));
    await run();
    await editArticle(id, { noindex: true });
    expect(await sentNow()).not.toContain(site('/blog/cara-memilih-domain'));
    await editArticle(id, { noindex: false });
    expect(await sentNow()).toContain(site('/blog/cara-memilih-domain'));
  });

  it('mengulang seluruh perubahan pada jadwal berikut bila pengiriman gagal', async () => {
    await saveContent(app, 'article', await articleInput(app));
    app.fakes.outcome.delivery = { ok: false, retryable: true, reason: 'indexnow: http-429' };
    expect((await run()).status).toBe('failed');
    expect((await pool.query('select 1 from search_submissions')).rowCount).toBe(0);
    app.fakes.outcome.delivery = { ok: true };
    expect(await sentNow()).toContain(site('/blog/cara-memilih-domain'));
  });

  it('memecah kiriman besar menjadi paling banyak 10.000 URL per permintaan', async () => {
    const { submitChanges } = createSearchSubmissionService({
      db: handle.db,
      clock: app.clock,
      logger: app.container.logger,
      notifier: app.container.integrations.searchNotifier,
      siteUrl: 'https://andikadev.test',
      sitemap: () =>
        Promise.resolve(
          Array.from({ length: 10_001 }, (_, index) => ({ path: `/blog/uji-${String(index)}` })),
        ),
    });
    expect(await submitChanges()).toEqual({ active: true, updated: 10_001, removed: 0 });
    expect(app.fakes.submitted.map((urls) => urls.length)).toEqual([10_000, 1]);
    expect(await submitChanges()).toEqual({ active: true, updated: 0, removed: 0 });
  });

  it('tidak berbuat apa pun selama pengindeksan belum dibuka', async () => {
    app = createTestApp(handle, {
      siteStage: 'live',
      integrations: {
        searchNotifier: {
          active: false,
          notify: () => Promise.reject(new Error('tidak boleh dipanggil')),
        },
      },
    });
    await saveContent(app, 'article', await articleInput(app));
    expect(await run()).toEqual({ status: 'succeeded', counts: { active: false } });
  });
});
