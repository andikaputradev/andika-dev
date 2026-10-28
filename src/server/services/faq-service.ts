import { z } from 'zod';
import { faqInputSchema } from '@/features/faq/schemas';
import type { Clock } from '@/server/clock';
import { isUniqueViolation } from '@/server/db/pg-errors';
import { ConflictError, NotFoundError, validationErrorFromZod } from '@/server/errors';
import type { AppLogger } from '@/server/logging/logger';
import type { FaqRecord, FaqRepository } from '@/server/repositories/faq-repository';

export interface FaqService {
  listPublic: () => Promise<FaqRecord[]>;
  listAdmin: () => Promise<FaqRecord[]>;
  create: (input: unknown) => Promise<FaqRecord>;
  update: (id: string, input: unknown) => Promise<FaqRecord>;
  remove: (id: string) => Promise<void>;
}

interface FaqServiceDeps {
  repository: FaqRepository;
  clock: Clock;
  logger: AppLogger;
}

const idSchema = z.uuid();
const SLUG_CONFLICT_MESSAGE = 'Slug sudah dipakai FAQ lain. Gunakan slug yang berbeda.';

export function createFaqService({ repository, clock, logger }: FaqServiceDeps): FaqService {
  function parseId(id: string): string {
    const parsed = idSchema.safeParse(id);
    if (!parsed.success) {
      throw new NotFoundError('FAQ');
    }
    return parsed.data;
  }

  function parseInput(input: unknown) {
    const parsed = faqInputSchema.safeParse(input);
    if (!parsed.success) {
      throw validationErrorFromZod(parsed.error);
    }
    return parsed.data;
  }

  return {
    listPublic: () => repository.listPublished(),
    listAdmin: () => repository.listAll(),

    create: async (input) => {
      const values = parseInput(input);
      try {
        const record = await repository.insert(values);
        logger.info({ action: 'faq.create', faqId: record.id }, 'FAQ dibuat');
        return record;
      } catch (error) {
        if (isUniqueViolation(error)) {
          throw new ConflictError(SLUG_CONFLICT_MESSAGE, { cause: error });
        }
        throw error;
      }
    },

    update: async (id, input) => {
      const faqId = parseId(id);
      const values = parseInput(input);
      try {
        const record = await repository.update(faqId, values, clock.now());
        if (record === undefined) {
          throw new NotFoundError('FAQ');
        }
        logger.info({ action: 'faq.update', faqId }, 'FAQ diperbarui');
        return record;
      } catch (error) {
        if (isUniqueViolation(error)) {
          throw new ConflictError(SLUG_CONFLICT_MESSAGE, { cause: error });
        }
        throw error;
      }
    },

    remove: async (id) => {
      const faqId = parseId(id);
      const removed = await repository.softDelete(faqId, clock.now());
      if (!removed) {
        throw new NotFoundError('FAQ');
      }
      logger.info({ action: 'faq.remove', faqId }, 'FAQ dihapus (soft delete)');
    },
  };
}
