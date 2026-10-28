import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { systemClock } from '../../src/server/clock';
import { createContainer } from '../../src/server/container';
import type { DatabaseHandle } from '../../src/server/db/database';
import { createLogger } from '../../src/server/logging/logger';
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
    const container = createContainer({
      db: handle.db,
      clock: systemClock,
      logger: createLogger({ level: 'silent' }),
    });
    const health = await container.services.health.check();
    expect(health).toMatchObject({ status: 'ok', database: 'up' });
    const created = await container.services.faq.create({
      slug: 'uji-container',
      question: 'Apakah container tersambung?',
      answer: 'Ya, service FAQ memakai database yang sama.',
      status: 'published',
    });
    const published = await container.services.faq.listPublic();
    expect(published.map((row) => row.id)).toEqual([created.id]);
  });
});
