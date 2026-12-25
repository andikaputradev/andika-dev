import type { Pool } from 'pg';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { DatabaseHandle } from '../../src/server/db/database';
import { createFirstPartyEventSink } from '../../src/server/integrations/first-party-events';
import { unconfiguredIntegrations } from '../../src/server/integrations/unconfigured';
import { createTestApp, type TestApp } from './app';
import { migratedDatabase } from './helpers';

const ip = '203.0.113.7';
const site = {
  paths: new Set(['/', '/harga', '/jasa/pembuatan-website']),
  services: new Set(['pembuatan-website', 'joki-koding']),
};
const event = {
  event: 'wa_click',
  path: '/jasa/pembuatan-website',
  service: null,
  source: null,
  device: 'mobile',
};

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
  await pool.query('truncate table analytics_events_daily, web_vitals_daily, rate_limits');
  app = createTestApp(handle, {
    siteStage: 'live',
    integrations: { events: createFirstPartyEventSink(handle.db) },
  });
});

const rows = async (query: string) => (await pool.query<Record<string, unknown>>(query)).rows;
const record = (change: object = {}, from = ip) =>
  app.services.measurement.recordEvent({ ...event, ...change }, site, from);

describe('pencatatan kejadian', () => {
  it('menambah hitungan harian yang sama, juga bila layanan dan sumber kosong', async () => {
    expect(await record({ path: '/harga' })).toBe('recorded');
    expect(await record({ path: '/harga' })).toBe('recorded');
    expect(await record({ source: 'l.instagram.com' })).toBe('recorded');
    expect(
      await rows(
        'select day::text, event, path, service, source, device, count from analytics_events_daily order by path',
      ),
    ).toEqual([
      {
        day: '2026-12-01',
        event: 'wa_click',
        path: '/harga',
        service: null,
        source: null,
        device: 'mobile',
        count: 2,
      },
      {
        day: '2026-12-01',
        event: 'wa_click',
        path: '/jasa/pembuatan-website',
        service: 'pembuatan-website',
        source: 'instagram',
        device: 'mobile',
        count: 1,
      },
    ]);
    const stored = JSON.stringify([
      await rows('select * from analytics_events_daily'),
      await rows('select * from rate_limits'),
    ]);
    expect(stored).not.toContain(ip);
  });

  it('memakai hari WIB', async () => {
    app.clock.set('2026-12-01T18:30:00.000Z');
    await record();
    expect(await rows('select day::text from analytics_events_daily')).toEqual([
      { day: '2026-12-02' },
    ]);
  });

  it.each([
    [{ path: '/jasa/karangan' }, 'unlisted'],
    [{ path: '/harga', service: 'layanan-karangan' }, 'invalid'],
    [{ path: '/harga', event: 'service_view' }, 'invalid'],
    [{ event: 'beli' }, 'invalid'],
    [{ nama: 'Sari' }, 'invalid'],
  ])('menolak %j sebagai %s tanpa menulis apa pun', async (change, outcome) => {
    expect(await record(change)).toBe(outcome);
    expect(await rows('select id from analytics_events_daily')).toEqual([]);
  });

  it('membatasi 60 kejadian per menit untuk satu jaringan', async () => {
    const results = await Promise.all(Array.from({ length: 61 }, () => record()));
    expect(results.filter((result) => result === 'limited')).toHaveLength(1);
    expect(await record({}, '203.0.113.8')).toBe('recorded');
    expect(await rows('select sum(count)::int as total from analytics_events_daily')).toEqual([
      { total: 61 },
    ]);
  });

  it('tidak mencatat bila mode first-party tidak aktif', async () => {
    const closed = createTestApp(handle, {
      siteStage: 'live',
      integrations: { events: unconfiguredIntegrations.events },
    });
    expect(closed.services.measurement.active).toBe(false);
    expect(await closed.services.measurement.recordEvent(event, site, ip)).toBe('inactive');
  });
});

describe('vitals dan ikhtisar', () => {
  it('meringkas kejadian, rasio layanan, sumber, dan sebaran vitals per templat', async () => {
    const { measurement } = app.services;
    for (const device of ['mobile', 'desktop']) await record({ event: 'service_view', device });
    await record({ source: 'ig' });
    await record({ path: '/harga', service: 'pembuatan-website' });
    await record({ path: '/harga', event: 'price_view', service: 'joki-koding' });
    app.clock.advance(-8 * 86_400_000);
    await record({ event: 'service_view' });
    app.clock.advance(8 * 86_400_000);
    const vitals = (samples: object[]) =>
      measurement.recordVitals({ path: '/jasa/pembuatan-website', samples }, site, ip);
    expect(
      await vitals([
        { metric: 'LCP', value: 1000 },
        { metric: 'CLS', value: 0.3 },
      ]),
    ).toBe('recorded');
    expect(await vitals([{ metric: 'LCP', value: 3000 }])).toBe('recorded');
    expect(await vitals([{ metric: 'LCP', value: 2000 }])).toBe('recorded');
    expect(await vitals([{ metric: 'TTFB', value: 1 }])).toBe('invalid');

    const week = await measurement.overview(7);
    expect(week.days).toHaveLength(7);
    expect([week.days[0]?.day, week.days.at(-1)?.day]).toEqual(['2026-11-25', '2026-12-01']);
    expect(week.totals).toMatchObject({ service_view: 2, wa_click: 2, price_view: 1 });
    expect(week.services).toEqual([
      { service: 'pembuatan-website', visits: 2, priceViews: 0, whatsappClicks: 1 },
      { service: 'joki-koding', visits: 0, priceViews: 1, whatsappClicks: 0 },
    ]);
    expect(week.sources).toHaveLength(2);
    expect(week.sources).toContainEqual({ source: 'instagram', total: 1 });
    expect(week.sources).toContainEqual({ source: null, total: 1 });
    expect(week.vitals).toEqual([
      {
        template: '/jasa/[slug]',
        metric: 'LCP',
        ratings: { good: 2, needs_improvement: 1, poor: 0 },
        samples: 3,
        average: 2000,
      },
      {
        template: '/jasa/[slug]',
        metric: 'CLS',
        ratings: { good: 0, needs_improvement: 0, poor: 1 },
        samples: 1,
        average: 0.3,
      },
    ]);
    expect((await measurement.overview(30)).totals.service_view).toBe(3);
  });

  it('menghapus angka harian yang lebih tua dari 25 bulan', async () => {
    await pool.query(
      `insert into analytics_events_daily (day, event, path, device, count)
       values ('2024-10-31', 'wa_click', '/', 'mobile', 1), ('2024-11-01', 'wa_click', '/', 'mobile', 1)`,
    );
    await pool.query(
      `insert into web_vitals_daily (day, metric, template, rating, count, sum_value)
       values ('2024-10-31', 'LCP', '/', 'good', 1, 900), ('2024-11-01', 'LCP', '/', 'good', 1, 900)`,
    );
    expect(await app.services.jobs.run('retention-leads')).toMatchObject({
      counts: { measurementsForgotten: 2 },
    });
    const days = 'select day::text from';
    expect(await rows(`${days} analytics_events_daily`)).toEqual([{ day: '2024-11-01' }]);
    expect(await rows(`${days} web_vitals_daily`)).toEqual([{ day: '2024-11-01' }]);
  });
});
