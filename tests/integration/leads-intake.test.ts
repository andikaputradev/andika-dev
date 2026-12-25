import type { Pool } from 'pg';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { emptyPage } from '../../src/features/pages/schemas';
import type { DatabaseHandle } from '../../src/server/db/database';
import { runSeed } from '../../src/server/db/seed/run';
import { MAX_DELIVERY_ATTEMPTS, retryDelay } from '../../src/server/services/lead-outbox-service';
import { createTestApp, owner, type TestApp } from './app';
import { migratedDatabase } from './helpers';

const MINUTE = 60_000;
const ip = '203.0.113.7';

let handle: DatabaseHandle;
let pool: Pool;
let app: TestApp;
let policy: { id: string; version: number };
let tokens = 0;

beforeAll(async () => {
  handle = await migratedDatabase();
  pool = handle.pool;
  await runSeed(handle.db);
  await pool.query("update services set published_at = '2026-11-01T00:00:00Z'");
});

afterAll(async () => {
  await handle.close();
});

beforeEach(async () => {
  await pool.query('truncate table leads, rate_limits, job_runs cascade');
  await pool.query("delete from pages where slug = 'kebijakan-uji'");
  app = createTestApp(handle, { siteStage: 'live' });
  policy = await app.services.content.save(owner, {
    entity: 'page',
    id: null,
    version: null,
    input: { ...emptyPage, ...policyInput },
    intent: { kind: 'publish' },
  });
});

const policyInput = {
  slug: 'kebijakan-uji',
  kind: 'privacy' as const,
  title: 'Kebijakan uji',
  body: {
    type: 'doc' as const,
    content: [
      { type: 'paragraph' as const, content: [{ type: 'text' as const, text: 'Isi uji.' }] },
    ],
  },
  seoTitle: 'Kebijakan uji untuk formulir kontak',
  seoDescription:
    'Halaman kebijakan privasi khusus uji integrasi formulir kontak, tidak pernah dipakai pada situs yang terbit untuk pengunjung.',
};

const answers = (change: Record<string, string> = {}) => ({
  nama: 'Sari Dewi',
  saluran: 'whatsapp',
  whatsapp: '0812-3456-7890',
  kebutuhan: 'pembuatan-website',
  paket: '',
  pesan: 'Butuh situs untuk toko roti.',
  persetujuan: 'ya',
  turnstile: `lolos-${(tokens += 1)}`,
  ...change,
});

async function openForm(): Promise<string> {
  const form = await app.services.leadIntake.form();
  if (form === null) throw new Error('Formulir seharusnya terbuka');
  app.clock.advance(4000);
  return form.openedForm;
}

async function send(change: Record<string, string> = {}, from = ip) {
  const formulir = await openForm();
  return app.services.leadIntake.submit({ formulir, ...answers(change) }, from);
}

const rows = async (query: string) => (await pool.query<Record<string, unknown>>(query)).rows;

describe('formulir kontak', () => {
  it('menyimpan lead, antrean, dan audit dalam satu transaksi tanpa IP mentah', async () => {
    expect(await send()).toEqual({ ok: true });
    const [lead] = await rows('select * from leads');
    expect(lead).toMatchObject({
      name: 'Sari Dewi',
      whatsapp: '6281234567890',
      email: null,
      service_category: 'website',
      consent_version: `formulir-1/kebijakan-${policy.version}`,
      ip_hash: expect.stringMatching(/^[0-9a-f]{32}$/) as unknown,
      retain_until: new Date('2027-12-01T03:00:04.000Z'),
    });
    expect(
      await rows('select channel, status, attempts from lead_outbox order by channel'),
    ).toEqual([
      { channel: 'email', status: 'pending', attempts: 0 },
      { channel: 'telegram', status: 'pending', attempts: 0 },
    ]);
    const stored = JSON.stringify([
      await rows('select * from leads'),
      await rows('select * from rate_limits'),
      await rows('select * from audit_logs'),
    ]);
    expect(stored).not.toContain(ip);
    const audit = JSON.stringify(
      await rows("select * from audit_logs where action = 'lead.create'"),
    );
    expect(audit).toContain('website');
    for (const personal of ['Sari', '6281234567890', 'roti']) expect(audit).not.toContain(personal);
  });

  it('mencatat versi kebijakan yang benar-benar dilihat pengunjung', async () => {
    const formulir = await openForm();
    await app.services.content.save(owner, {
      entity: 'page',
      id: policy.id,
      version: policy.version,
      input: { ...emptyPage, ...policyInput, title: 'Kebijakan uji kedua' },
      intent: { kind: 'publish' },
    });
    await app.services.leadIntake.submit({ formulir, ...answers() }, ip);
    expect(await send()).toEqual({ ok: true });
    expect(await rows('select consent_version from leads order by created_at')).toEqual([
      { consent_version: `formulir-1/kebijakan-${policy.version}` },
      { consent_version: `formulir-1/kebijakan-${policy.version + 1}` },
    ]);
    const { revisions } = await app.services.content.detail('page', policy.id);
    expect(revisions).not.toHaveLength(0);
  });

  it('menutup formulir sebelum kebijakan privasi terbit atau kunci tersedia', async () => {
    await pool.query("update pages set status = 'draft' where id = $1", [policy.id]);
    expect(await app.services.leadIntake.form()).toBeNull();
    expect(await app.services.publicSite.privacyPolicy()).toBeNull();
  });

  it.each([
    [{ situs_web: 'https://spam.example' }, 'unavailable'],
    [{ turnstile: '' }, 'challenge'],
    [{ turnstile: 'gagal' }, 'challenge'],
    [{ pesan: '' }, 'invalid'],
    [{ formulir: 'palsu.token' }, 'stale'],
  ])('menolak %j sebagai %s tanpa menyimpan apa pun', async (change, reason) => {
    expect(await send(change)).toMatchObject({ ok: false, reason });
    expect(await rows('select id from leads')).toEqual([]);
    expect(await rows('select id from lead_outbox')).toEqual([]);
  });

  it('menolak token Turnstile yang dipakai ulang', async () => {
    expect(await send({ turnstile: 'lolos-ulang' })).toEqual({ ok: true });
    expect(await send({ turnstile: 'lolos-ulang' })).toMatchObject({ reason: 'challenge_expired' });
  });

  it('menolak kiriman yang terlalu cepat dan formulir yang terlalu lama terbuka', async () => {
    const form = await app.services.leadIntake.form();
    const formulir = form?.openedForm ?? '';
    app.clock.advance(2999);
    const submit = () => app.services.leadIntake.submit({ formulir, ...answers() }, ip);
    expect(await submit()).toMatchObject({ reason: 'too_fast' });
    app.clock.advance(24 * 60 * MINUTE);
    expect(await submit()).toMatchObject({ reason: 'stale' });
  });

  it('membatasi lima kiriman per jam untuk satu jaringan', async () => {
    for (let index = 0; index < 5; index += 1) {
      const whatsapp = `0812000000${index}0`;
      expect(await send({ whatsapp }, `2001:db8:1:2::${index + 1}`)).toEqual({ ok: true });
    }
    const blocked = { whatsapp: '081200000099' };
    expect(await send(blocked, '2001:db8:1:2::99')).toMatchObject({ reason: 'unavailable' });
    expect(await send(blocked, '2001:db8:1:3::1')).toEqual({ ok: true });
  });

  it('tidak menghabiskan jatah jaringan untuk kiriman tanpa token Turnstile', async () => {
    for (let index = 0; index < 6; index += 1) {
      expect(await send({ turnstile: '' })).toMatchObject({ reason: 'challenge' });
    }
    expect(await send()).toEqual({ ok: true });
  });

  it('membatasi tiga kiriman per hari untuk satu kontak dengan jawaban yang sama', async () => {
    for (let index = 0; index < 3; index += 1) {
      expect(await send({}, `203.0.113.${index + 10}`)).toEqual({ ok: true });
    }
    const limited = await send({}, '203.0.113.99');
    app.fakes.integrations.turnstile.verify = () =>
      Promise.resolve({ ok: false, reason: 'unavailable' });
    expect(limited).toEqual(await send({ whatsapp: '081299999999' }, '203.0.113.98'));
    expect(await rows('select count(*)::int as total from leads')).toEqual([{ total: 3 }]);
  });
});

describe('antrean notifikasi lead', () => {
  const state = () =>
    rows('select status, attempts, last_error, sent_at from lead_outbox order by channel');

  it('menandai terkirim hanya setelah penyedia mengakui, dan tidak mengirim dua kali', async () => {
    await send();
    const [lead] = await rows('select id from leads');
    expect(await app.services.leadOutbox.deliverDue()).toEqual({ pending: 0, sent: 2, failed: 0 });
    expect(app.fakes.notices).toHaveLength(2);
    expect(app.fakes.notices[0]?.notice).toMatchObject({
      serviceLabel: 'Pembuatan Website',
      adminUrl: `http://localhost:3000/admin/leads/${String(lead?.id)}`,
    });
    expect(JSON.stringify(app.fakes.notices)).not.toMatch(/Sari|6281234567890|roti/);
    expect(await app.services.leadOutbox.deliverDue()).toEqual({ pending: 0, sent: 0, failed: 0 });
    expect(app.fakes.notices).toHaveLength(2);
  });

  it('menunda percobaan dengan jeda yang berlipat lalu berhasil', async () => {
    await send();
    app.fakes.outcome.delivery = { ok: false, retryable: true, reason: 'email: 500' };
    expect(await app.services.leadOutbox.deliverDue()).toMatchObject({ pending: 2 });
    app.clock.advance(5 * MINUTE - 1000);
    expect(await app.services.leadOutbox.deliverDue()).toMatchObject({ pending: 0 });
    app.clock.advance(1000);
    expect(await app.services.leadOutbox.deliverDue()).toMatchObject({ pending: 2 });
    app.fakes.outcome.delivery = { ok: true };
    app.clock.advance(10 * MINUTE);
    expect(await app.services.leadOutbox.deliverDue()).toMatchObject({ sent: 2 });
    expect(await state()).toMatchObject([
      { status: 'sent', attempts: 3, last_error: null },
      { status: 'sent', attempts: 3, last_error: null },
    ]);
  });

  it('berhenti setelah batas percobaan dan dapat diulang pemilik dengan kunci baru', async () => {
    await send();
    app.fakes.outcome.delivery = { ok: false, retryable: true, reason: 'email: 500' };
    for (let attempt = 1; attempt <= MAX_DELIVERY_ATTEMPTS; attempt += 1) {
      await app.services.leadOutbox.deliverDue();
      app.clock.advance(retryDelay(attempt));
    }
    const before = await app.services.leadOutbox.overview();
    expect(before).toMatchObject({
      channels: ['email', 'telegram'],
      totals: { pending: 0, sent: 0, failed: 2 },
    });
    expect(before.failed.map(({ lastError }) => lastError)).toEqual(['email: 500', 'email: 500']);
    expect(await app.services.leadOutbox.retryFailed(owner)).toBe(2);
    app.fakes.outcome.delivery = { ok: true };
    expect(await app.services.leadOutbox.deliverDue()).toMatchObject({ sent: 2 });
    const used = app.fakes.notices.map(({ notice }) => notice.deliveryId);
    expect(before.failed.some(({ id }) => used.includes(id))).toBe(false);
  });

  it('langsung gagal untuk penolakan tetap dan untuk adaptor yang melempar galat tetap diulang', async () => {
    await send();
    app.fakes.outcome.delivery = { ok: false, retryable: false, reason: 'email: 403' };
    expect(await app.services.leadOutbox.deliverDue()).toMatchObject({ failed: 2 });
    await app.services.leadOutbox.retryFailed(owner);
    for (const notifier of app.fakes.integrations.leadNotifiers) {
      notifier.notify = () => Promise.reject(new Error('rusak'));
    }
    expect(await app.services.leadOutbox.deliverDue()).toMatchObject({ pending: 2 });
    expect((await state()).map(({ last_error }) => last_error)).toEqual([
      'email: galat adaptor',
      'telegram: galat adaptor',
    ]);
  });

  it('tidak mengirim ganda saat cron dan percobaan langsung berjalan bersamaan', async () => {
    await send();
    const results = await Promise.all([
      app.services.leadOutbox.deliverDue(),
      app.services.jobs.run('lead-outbox'),
      app.services.leadOutbox.deliverDue(),
    ]);
    expect(results).toHaveLength(3);
    expect(app.fakes.notices).toHaveLength(2);
  });

  it('melepaskan sewa baris bila proses mati di tengah pengiriman', async () => {
    await send();
    await pool.query('update lead_outbox set attempts = 1, next_attempt_at = $1', [
      new Date(app.clock.now().getTime() + 2 * MINUTE),
    ]);
    expect(await app.services.leadOutbox.deliverDue()).toMatchObject({ sent: 0 });
    app.clock.advance(2 * MINUTE);
    expect(await app.services.leadOutbox.deliverDue()).toMatchObject({ sent: 2 });
  });
});

describe('kontak email dan retensi', () => {
  it('menyediakan balasan lewat email dan menghapus digest jaringan setelah 30 hari', async () => {
    expect(await send({ saluran: 'email', email: 'sari@contoh.test' })).toEqual({ ok: true });
    const { items } = await app.services.leads.list(
      { q: '', status: null, from: null, until: null, utm: '' },
      { page: 1, pageSize: 10 },
    );
    const { replyUrl } = await app.services.leads.detail(items[0]?.id ?? '', 'Andika Putra Dev');
    expect(replyUrl).toMatch(/^mailto:sari%40contoh\.test\?subject=Balasan%20dari/);
    app.clock.advance(31 * 24 * 60 * MINUTE);
    expect(await app.services.jobs.run('retention-leads')).toMatchObject({
      counts: { deleted: 0, networksForgotten: 1 },
    });
    expect(await rows('select ip_hash from leads')).toEqual([{ ip_hash: null }]);
  });

  it('memangkas antrean terkirim setelah 30 hari dan menyisakan yang gagal', async () => {
    await send();
    await app.services.leadOutbox.deliverDue();
    await pool.query(
      "update lead_outbox set status = 'failed', sent_at = null where channel = 'email'",
    );
    app.clock.advance(30 * 24 * 60 * MINUTE);
    expect(await app.services.jobs.run('retention-leads')).toMatchObject({
      counts: { deliveriesForgotten: 0 },
    });
    app.clock.advance(MINUTE);
    expect(await app.services.jobs.run('retention-leads')).toMatchObject({
      counts: { deliveriesForgotten: 1 },
    });
    expect(await rows('select channel, status from lead_outbox')).toEqual([
      { channel: 'email', status: 'failed' },
    ]);
  });
});
