import { eq, sql } from 'drizzle-orm';
import { deriveContent } from '@/features/content/rich-text/derive';
import type { FaqInput } from '@/features/faq/schemas';
import { faqs } from '@/server/db/schema';
import { firstRow, readDoc, type ContentMapper } from './mapping';

function toValues(input: FaqInput) {
  return {
    slug: input.slug,
    question: input.question,
    answer: deriveContent(input.answer).plainText,
    answerJson: input.answer,
    groupLabel: input.groupLabel,
    serviceId: input.serviceId,
    sortOrder: input.sortOrder,
  };
}

export const faqMapper: ContentMapper<FaqInput> = {
  load: async (db, id) => {
    const rows = await db.select().from(faqs).where(eq(faqs.id, id)).limit(1);
    const row = rows[0];
    return row === undefined
      ? undefined
      : {
          question: row.question,
          slug: row.slug,
          answer: readDoc(row.answerJson, 'limited', row.answer),
          groupLabel: row.groupLabel,
          serviceId: row.serviceId,
          sortOrder: row.sortOrder,
        };
  },
  insert: async (tx, input, state) =>
    firstRow(
      await tx
        .insert(faqs)
        .values({ ...toValues(input), ...state })
        .returning({ id: faqs.id }),
    ).id,
  update: async (tx, id, input, state, now) => {
    await tx
      .update(faqs)
      .set({ ...toValues(input), ...state, updatedAt: now, version: sql`${faqs.version} + 1` })
      .where(eq(faqs.id, id));
  },
};
