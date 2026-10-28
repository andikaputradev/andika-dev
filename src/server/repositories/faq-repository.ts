import { and, asc, eq, isNull } from 'drizzle-orm';
import type { FaqInput } from '@/features/faq/schemas';
import type { Database } from '@/server/db/database';
import { faqs } from '@/server/db/schema';

export type FaqRecord = typeof faqs.$inferSelect;

export interface FaqRepository {
  listPublished: () => Promise<FaqRecord[]>;
  listAll: () => Promise<FaqRecord[]>;
  findById: (id: string) => Promise<FaqRecord | undefined>;
  insert: (values: FaqInput) => Promise<FaqRecord>;
  update: (id: string, values: FaqInput, now: Date) => Promise<FaqRecord | undefined>;
  softDelete: (id: string, now: Date) => Promise<boolean>;
}

export function createFaqRepository(db: Database): FaqRepository {
  const active = isNull(faqs.deletedAt);
  const ordering = [asc(faqs.sortOrder), asc(faqs.createdAt)] as const;

  return {
    listPublished: () =>
      db
        .select()
        .from(faqs)
        .where(and(active, eq(faqs.status, 'published')))
        .orderBy(...ordering),

    listAll: () =>
      db
        .select()
        .from(faqs)
        .where(active)
        .orderBy(...ordering),

    findById: async (id) => {
      const rows = await db
        .select()
        .from(faqs)
        .where(and(active, eq(faqs.id, id)))
        .limit(1);
      return rows[0];
    },

    insert: async (values) => {
      const rows = await db.insert(faqs).values(values).returning();
      const row = rows[0];
      if (row === undefined) {
        throw new Error('Penyisipan FAQ tidak mengembalikan baris');
      }
      return row;
    },

    update: async (id, values, now) => {
      const rows = await db
        .update(faqs)
        .set({ ...values, updatedAt: now })
        .where(and(active, eq(faqs.id, id)))
        .returning();
      return rows[0];
    },

    softDelete: async (id, now) => {
      const rows = await db
        .update(faqs)
        .set({ deletedAt: now, updatedAt: now })
        .where(and(active, eq(faqs.id, id)))
        .returning({ id: faqs.id });
      return rows.length > 0;
    },
  };
}
