import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { DatabaseHandle } from '../../src/server/db/database';
import { unconfiguredIntegrations } from '../../src/server/integrations/unconfigured';
import { createTestApp } from './app';
import { migratedDatabase } from './helpers';

let handle: DatabaseHandle;

beforeAll(async () => {
  handle = await migratedDatabase();
});

afterAll(async () => {
  await handle.close();
});

describe('composition root', () => {
  it('menyambungkan repository dan service ke database yang sama', async () => {
    const { services } = createTestApp(handle);
    expect(await services.health.check()).toMatchObject({ status: 'ok', database: 'up' });
    expect(await services.dashboard.overview()).toMatchObject({
      totals: { draft: 0, scheduled: 0, published: 0 },
    });
  });

  it('menyalurkan port integrasi yang dipasang dan menolak token yang dipakai ulang', async () => {
    const { container, fakes } = createTestApp(handle);
    const attempt = { token: 'lolos-1', idempotencyKey: 'a' };
    expect(await container.integrations.turnstile.verify(attempt)).toEqual({ ok: true });
    expect(await container.integrations.turnstile.verify(attempt)).toEqual({
      ok: false,
      reason: 'expired',
    });
    fakes.outcome.delivery = { ok: false, retryable: true, reason: 'layanan mati' };
    const [email] = container.integrations.leadNotifiers;
    expect(
      await email?.notify({
        deliveryId: 'antrean-uji',
        leadId: 'uji',
        serviceLabel: 'Website',
        receivedAt: new Date(0),
        adminUrl: 'https://andikadev.test/admin/leads/uji',
      }),
    ).toMatchObject({ ok: false, retryable: true });
    expect(fakes.notices).toEqual([]);
  });

  it('menutup integrasi yang belum dikonfigurasi', async () => {
    const { turnstile, searchNotifier, events, leadNotifiers } = unconfiguredIntegrations;
    expect(await turnstile.verify({ token: 'apa saja', idempotencyKey: 'a' })).toEqual({
      ok: false,
      reason: 'unavailable',
    });
    expect(await searchNotifier.notify(['https://andikadev.test/'])).toMatchObject({ ok: false });
    expect(
      await events.record({
        event: 'uji',
        path: '/',
        service: null,
        source: null,
        device: 'mobile',
      }),
    ).toEqual({ recorded: false });
    expect(leadNotifiers).toEqual([]);
  });
});
