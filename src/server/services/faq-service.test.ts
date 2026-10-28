import { describe, expect, it } from 'vitest';
import type { FaqInput } from '@/features/faq/schemas';
import type { Clock } from '@/server/clock';
import { ConflictError, NotFoundError, ValidationError } from '@/server/errors';
import { createLogger } from '@/server/logging/logger';
import type { FaqRecord, FaqRepository } from '@/server/repositories/faq-repository';
import { createFaqService } from './faq-service';

const FIXED_NOW = new Date('2026-10-26T03:00:00.000Z');
const clock: Clock = { now: () => FIXED_NOW };
const logger = createLogger({ level: 'silent' });
const UUID = '0b1f3f0e-2a6e-4d53-9c3b-3f3b8a1c2d4e';

function makeRecord(values: FaqInput, id = UUID): FaqRecord {
  return { id, ...values, createdAt: FIXED_NOW, updatedAt: FIXED_NOW, deletedAt: null };
}

function fakeRepository(overrides: Partial<FaqRepository> = {}): FaqRepository {
  const store = new Map<string, FaqRecord>();
  return {
    listPublished: () =>
      Promise.resolve([...store.values()].filter((r) => r.status === 'published')),
    listAll: () => Promise.resolve([...store.values()]),
    findById: (id) => Promise.resolve(store.get(id)),
    insert: (values) => {
      const record = makeRecord(values);
      store.set(record.id, record);
      return Promise.resolve(record);
    },
    update: (id, values, now) => {
      const current = store.get(id);
      if (current === undefined) return Promise.resolve(undefined);
      const next = { ...current, ...values, updatedAt: now };
      store.set(id, next);
      return Promise.resolve(next);
    },
    softDelete: (id) => Promise.resolve(store.delete(id)),
    ...overrides,
  };
}

const input = {
  slug: 'biaya-website',
  question: 'Berapa biayanya?',
  answer: 'Jawaban yang cukup panjang.',
};

describe('faqService', () => {
  it('membuat FAQ dari input valid dengan bawaan draft', async () => {
    const service = createFaqService({ repository: fakeRepository(), clock, logger });
    const record = await service.create(input);
    expect(record.status).toBe('draft');
    expect(await service.listPublic()).toHaveLength(0);
    expect(await service.listAdmin()).toHaveLength(1);
  });

  it('melempar ValidationError dengan galat per kolom', async () => {
    const service = createFaqService({ repository: fakeRepository(), clock, logger });
    const error = await service.create({ ...input, slug: 'Slug Salah' }).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ValidationError);
    expect((error as ValidationError).fieldErrors['slug']).toBeDefined();
  });

  it('memetakan pelanggaran unik basis data menjadi ConflictError', async () => {
    const duplicate = Object.assign(new Error('duplikat'), { code: '23505' });
    const repository = fakeRepository({
      insert: () => Promise.reject(new Error('gagal', { cause: duplicate })),
    });
    const service = createFaqService({ repository, clock, logger });
    await expect(service.create(input)).rejects.toBeInstanceOf(ConflictError);
  });

  it('meneruskan galat tak terduga tanpa mengubahnya', async () => {
    const boom = new Error('koneksi putus');
    const service = createFaqService({
      repository: fakeRepository({ insert: () => Promise.reject(boom) }),
      clock,
      logger,
    });
    await expect(service.create(input)).rejects.toBe(boom);
  });

  it('memperbarui dengan jam dari Clock dan menolak id yang tidak ada', async () => {
    const service = createFaqService({ repository: fakeRepository(), clock, logger });
    const created = await service.create(input);
    const updated = await service.update(created.id, { ...input, status: 'published' });
    expect(updated.status).toBe('published');
    expect(updated.updatedAt).toEqual(FIXED_NOW);
    await expect(service.update('bukan-uuid', input)).rejects.toBeInstanceOf(NotFoundError);
    await expect(
      service.update('7d0c3f4a-6f0b-4c1e-8f4d-1a2b3c4d5e6f', input),
    ).rejects.toBeInstanceOf(NotFoundError);
  });

  it('menghapus FAQ dan melempar NotFoundError bila sudah tidak ada', async () => {
    const service = createFaqService({ repository: fakeRepository(), clock, logger });
    const created = await service.create(input);
    await service.remove(created.id);
    await expect(service.remove(created.id)).rejects.toBeInstanceOf(NotFoundError);
  });
});
