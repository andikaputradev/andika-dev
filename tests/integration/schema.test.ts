import type { Pool } from 'pg';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { pageKinds } from '../../src/features/pages/model';
import { serviceCategories } from '../../src/features/content/entities';
import type { DatabaseHandle } from '../../src/server/db/database';
import { expectSqlState, migratedDatabase } from './helpers';

let handle: DatabaseHandle;
let pool: Pool;

beforeAll(async () => {
  handle = await migratedDatabase();
  pool = handle.pool;
});

afterAll(async () => {
  await handle.close();
});

beforeEach(async () => {
  await pool.query(
    'truncate table testimonials, portfolio_projects, faqs, service_packages, services, leads, evidence_records restart identity cascade',
  );
});

async function insertService(slug: string, category: string): Promise<string> {
  const result = await pool.query<{ id: string }>(
    `insert into services (slug, category, name, summary) values ($1, $2, 'Nama', 'Ringkasan') returning id`,
    [slug, category],
  );
  const row = result.rows[0];
  if (row === undefined) throw new Error('baris tidak dikembalikan');
  return row.id;
}

describe('log audit', () => {
  it('menolak perubahan dan penghapusan baris', async () => {
    await pool.query(`insert into audit_logs (action, entity) values ('uji.catat', 'uji')`);
    await expectSqlState(pool.query(`update audit_logs set action = 'uji.ubah'`), '42501');
    await expectSqlState(pool.query('delete from audit_logs'), '42501');
    await expectSqlState(pool.query('truncate audit_logs'), '42501');
  });
});

describe('akun pemilik', () => {
  it('hanya mengizinkan satu akun', async () => {
    const insert = (id: string, role = 'owner') =>
      pool.query(
        `insert into users (id, name, email, role) values ($1, 'Uji', $1 || '@contoh.test', $2)`,
        [id, role],
      );
    await expectSqlState(insert('a', 'editor'), '23514');
    await insert('b');
    await expectSqlState(insert('c'), '23505');
  });
});

describe('skema database', () => {
  it('membuat seluruh tabel domain', async () => {
    const result = await pool.query<{ table_name: string }>(
      `select table_name from information_schema.tables where table_schema = 'public' order by table_name`,
    );
    expect(result.rows.map((row) => row.table_name)).toEqual([
      'accounts',
      'analytics_events_daily',
      'article_categories',
      'article_tag_links',
      'article_tags',
      'articles',
      'audit_logs',
      'content_revisions',
      'evidence_records',
      'faqs',
      'job_runs',
      'lead_notes',
      'lead_outbox',
      'leads',
      'media',
      'media_upload_intents',
      'media_usages',
      'pages',
      'portfolio_gallery',
      'portfolio_projects',
      'products',
      'rate_limits',
      'redirects',
      'search_submissions',
      'service_packages',
      'services',
      'sessions',
      'site_settings',
      'testimonials',
      'two_factors',
      'users',
      'verifications',
      'web_vitals_daily',
    ]);
  });

  it('menolak slug yang melanggar format', async () => {
    await expectSqlState(insertService('Slug Salah', 'website'), '23514');
  });

  it('menjaga slug aktif tetap unik dan mengizinkan pemakaian ulang setelah soft delete', async () => {
    await insertService('pembuatan-website', 'website');
    await expectSqlState(insertService('pembuatan-website', 'aplikasi_android'), '23505');
    await pool.query(`update services set deleted_at = now() where slug = 'pembuatan-website'`);
    await expect(insertService('pembuatan-website', 'website')).resolves.toBeTypeOf('string');
  });

  it('mencegah menghapus layanan yang masih memiliki paket', async () => {
    const serviceId = await insertService('pembuatan-website', 'website');
    await pool.query(
      `insert into service_packages (service_id, slug, name, audience, outcome) values ($1, 'landing', 'Landing', 'a', 'b')`,
      [serviceId],
    );
    await expectSqlState(pool.query('delete from services where id = $1', [serviceId]), '23503');
  });

  it('memvalidasi rentang harga dan harga atas permintaan', async () => {
    const serviceId = await insertService('pembuatan-website', 'website');
    const insertPackage = (min: number | null, max: number | null, onRequest: boolean) =>
      pool.query(
        `insert into service_packages (service_id, slug, name, audience, outcome, price_min_idr, price_max_idr, price_on_request)
         values ($1, $2, 'N', 'a', 'b', $3, $4, $5)`,
        [serviceId, `paket-${String(Math.random()).slice(2, 8)}`, min, max, onRequest],
      );
    await expectSqlState(insertPackage(2_000_000, 1_000_000, false), '23514');
    await expectSqlState(insertPackage(null, 1_000_000, false), '23514');
    await expectSqlState(insertPackage(1_000_000, null, true), '23514');
    await expect(insertPackage(750_000, 2_500_000, false)).resolves.toBeDefined();
    await expect(insertPackage(null, null, true)).resolves.toBeDefined();
  });

  it('membatasi baris isi paket maksimal enam', async () => {
    const serviceId = await insertService('pembuatan-website', 'website');
    await expectSqlState(
      pool.query(
        `insert into service_packages (service_id, slug, name, audience, outcome, includes)
         values ($1, 'tujuh', 'N', 'a', 'b', array['1','2','3','4','5','6','7'])`,
        [serviceId],
      ),
      '23514',
    );
  });

  it('melarang testimoni terbit tanpa persetujuan dan bukti, dan menarik terbit saat persetujuan dicabut', async () => {
    const publishWithoutConsent = pool.query(
      `insert into testimonials (author_name, quote, source_kind, status, published_at)
       values ('Pengguna Uji', 'Teks uji untuk pengujian skema, bukan testimoni nyata.', 'form', 'published', now())`,
    );
    await expectSqlState(publishWithoutConsent, '23514');
    await pool.query(
      `insert into testimonials (author_name, quote, source_kind, status, published_at, consent_status, consent_recorded_at, evidence_ref)
       values ('Pengguna Uji', 'Teks uji untuk pengujian skema, bukan testimoni nyata.', 'form', 'published', now(), 'granted', now(), 'arsip-uji-1')`,
    );
    await expectSqlState(
      pool.query(
        `update testimonials set consent_status = 'withdrawn' where author_name = 'Pengguna Uji'`,
      ),
      '23514',
    );
    await expect(
      pool.query(
        `update testimonials set consent_status = 'withdrawn', status = 'archived' where author_name = 'Pengguna Uji'`,
      ),
    ).resolves.toBeDefined();
  });

  it('melarang testimoni dan proyek dijadwalkan tanpa izin', async () => {
    await expectSqlState(
      pool.query(
        `insert into testimonials (author_name, quote, source_kind, status, published_at)
         values ('Pengguna Uji', 'Teks uji untuk pengujian skema, bukan testimoni nyata.', 'form', 'scheduled', now())`,
      ),
      '23514',
    );
    await expectSqlState(
      pool.query(
        `insert into portfolio_projects (slug, title, category_label, service_category, summary, status, published_at)
         values ('proyek-uji', 'Proyek Uji', 'Website', 'website', 'Ringkasan uji', 'scheduled', now())`,
      ),
      '23514',
    );
  });

  it('menyamakan jenis layanan pada basis data dan aplikasi', async () => {
    const result = await pool.query<{ name: string }>(
      `select unnest(enum_range(null::service_category))::text as name`,
    );
    expect(result.rows.map((row) => row.name)).toEqual([...serviceCategories]);
    expect(serviceCategories).toContain('keamanan_siber');
    expect(serviceCategories).toContain('web3_blockchain');
    const kinds = await pool.query<{ name: string }>(
      `select unnest(enum_range(null::page_kind))::text as name`,
    );
    expect(kinds.rows.map((row) => row.name)).toEqual([...pageKinds]);
  });

  it('melarang proyek portofolio terbit tanpa izin tercatat', async () => {
    await expectSqlState(
      pool.query(
        `insert into portfolio_projects (slug, title, category_label, service_category, summary, status, published_at)
         values ('proyek-uji', 'Proyek Uji', 'Website', 'website', 'Ringkasan uji', 'published', now())`,
      ),
      '23514',
    );
    await expect(
      pool.query(
        `insert into portfolio_projects (slug, title, category_label, service_category, summary, status, published_at, publication_permission, permission_recorded_at)
         values ('proyek-uji', 'Proyek Uji', 'Website', 'website', 'Ringkasan uji', 'published', now(), 'owner_confirmed', now())`,
      ),
    ).resolves.toBeDefined();
  });

  it('mewajibkan pernyataan tujuan untuk lead koding dan memvalidasi format WhatsApp', async () => {
    const insertLead = (category: string, purpose: string | null, whatsapp = '6281234567890') =>
      pool.query(
        `insert into leads (name, whatsapp, service_category, message, purpose_statement, consent_recorded_at, retain_until)
         values ('Calon Klien', $1, $2, 'Pesan uji yang cukup', $3, now(), now() + interval '12 months')`,
        [whatsapp, category, purpose],
      );
    await expectSqlState(insertLead('joki_koding', null), '23514');
    await expect(
      insertLead('joki_koding', 'Perbaikan bug pada aplikasi toko milik saya'),
    ).resolves.toBeDefined();
    await expect(insertLead('website', null)).resolves.toBeDefined();
    await expectSqlState(insertLead('website', null, '081234567890'), '23514');
  });

  it('menjaga antrean pemberitahuan tetap satu per saluran dan ikut terhapus bersama leads', async () => {
    const lead = await pool.query<{ id: string }>(
      `insert into leads (name, whatsapp, message, consent_recorded_at, retain_until)
       values ('Calon Klien', '6281234567890', 'Pesan uji', now(), now() + interval '12 months') returning id`,
    );
    const leadId = lead.rows[0]?.id;
    const enqueue = (columns = '', values = '') =>
      pool.query(
        `insert into lead_outbox (lead_id, channel${columns}) values ($1, 'email'${values})`,
        [leadId],
      );
    await expectSqlState(enqueue(', status', `, 'sent'`), '23514');
    await enqueue();
    await expectSqlState(enqueue(), '23505');
    await pool.query('delete from leads where id = $1', [leadId]);
    expect((await pool.query('select 1 from lead_outbox')).rowCount).toBe(0);
  });

  it('menjumlahkan pengukuran harian pada satu baris walau kolom opsionalnya kosong', async () => {
    const upsert = () =>
      pool.query(
        `insert into analytics_events_daily (day, event, path, device, count)
         values ('2026-12-01', 'lihat', '/', 'mobile', 1)
         on conflict on constraint analytics_events_daily_key
         do update set count = analytics_events_daily.count + 1`,
      );
    await upsert();
    await upsert();
    const events = await pool.query<{ count: number }>('select count from analytics_events_daily');
    expect(events.rows).toEqual([{ count: 2 }]);
    await expectSqlState(
      pool.query(
        `insert into web_vitals_daily (day, metric, template, rating, count) values ('2026-12-01', 'LCP', 'beranda', 'good', -1)`,
      ),
      '23514',
    );
  });
});
