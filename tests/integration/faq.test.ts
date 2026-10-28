import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { systemClock } from '../../src/server/clock';
import type { DatabaseHandle } from '../../src/server/db/database';
import { ConflictError, NotFoundError, ValidationError } from '../../src/server/errors';
import { createLogger } from '../../src/server/logging/logger';
import { createFaqRepository } from '../../src/server/repositories/faq-repository';
import { createFaqService, type FaqService } from '../../src/server/services/faq-service';
import { migratedDatabase } from './helpers';

let handle: DatabaseHandle;
let service: FaqService;

beforeAll(async () => {
  handle = await migratedDatabase();
  service = createFaqService({
    repository: createFaqRepository(handle.db),
    clock: systemClock,
    logger: createLogger({ level: 'silent' }),
  });
});

afterAll(async () => {
  await handle.close();
});

beforeEach(async () => {
  await handle.pool.query('truncate table faqs restart identity cascade');
});

const base = {
  slug: 'biaya-website',
  question: 'Berapa biayanya?',
  answer: 'Jawaban yang cukup panjang.',
};

describe('FAQ pada database nyata', () => {
  it('membuat, menerbitkan, dan mengurutkan FAQ', async () => {
    const second = await service.create({
      ...base,
      slug: 'kedua',
      sortOrder: 2,
      status: 'published',
    });
    const first = await service.create({
      ...base,
      slug: 'pertama',
      sortOrder: 1,
      status: 'published',
    });
    await service.create({ ...base, slug: 'draf-saja' });
    const publicList = await service.listPublic();
    expect(publicList.map((row) => row.id)).toEqual([first.id, second.id]);
    expect(await service.listAdmin()).toHaveLength(3);
  });

  it('memetakan slug ganda menjadi ConflictError', async () => {
    await service.create(base);
    await expect(service.create(base)).rejects.toBeInstanceOf(ConflictError);
  });

  it('menolak input tidak valid dengan ValidationError', async () => {
    await expect(service.create({ ...base, slug: 'X' })).rejects.toBeInstanceOf(ValidationError);
  });

  it('memperbarui isi dan mengisi updated_at dari Clock', async () => {
    const created = await service.create(base);
    const updated = await service.update(created.id, {
      ...base,
      answer: 'Jawaban baru yang cukup panjang.',
      status: 'published',
    });
    expect(updated.answer).toBe('Jawaban baru yang cukup panjang.');
    expect(updated.updatedAt.getTime()).toBeGreaterThanOrEqual(created.updatedAt.getTime());
  });

  it('soft delete menyembunyikan baris dan membebaskan slug', async () => {
    const created = await service.create(base);
    await service.remove(created.id);
    expect(await service.listAdmin()).toHaveLength(0);
    await expect(service.remove(created.id)).rejects.toBeInstanceOf(NotFoundError);
    await expect(service.create(base)).resolves.toBeDefined();
  });
});
