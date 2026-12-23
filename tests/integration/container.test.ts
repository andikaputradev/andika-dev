import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { DatabaseHandle } from '../../src/server/db/database';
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
});
