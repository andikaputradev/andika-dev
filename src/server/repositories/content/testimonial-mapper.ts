import { eq, sql } from 'drizzle-orm';
import type { TestimonialInput } from '@/features/testimonials/schemas';
import { testimonials } from '@/server/db/schema';
import { firstRow, fromDateOnly, toDateOnly, type ContentMapper } from './mapping';

function toValues(input: TestimonialInput, now: Date) {
  return {
    authorName: input.authorName,
    authorRole: input.authorRole,
    authorOrganization: input.authorOrganization,
    quote: input.quote,
    rating: input.rating,
    sourceKind: input.sourceKind,
    evidenceRef: input.evidenceRef,
    evidenceMediaId: input.evidenceMediaId,
    redactionConfirmedAt: input.redactionConfirmed
      ? sql`coalesce(${testimonials.redactionConfirmedAt}, ${now.toISOString()}::timestamptz)`
      : null,
    projectId: input.projectId,
    consentStatus: input.consentStatus,
    consentRecordedAt: fromDateOnly(input.consentDate),
    consentScope: input.consentScope,
    consentNote: input.consentNote,
    editNote: input.editNote,
    sortOrder: input.sortOrder,
  };
}

export const testimonialMapper: ContentMapper<TestimonialInput> = {
  load: async (db, id) => {
    const rows = await db.select().from(testimonials).where(eq(testimonials.id, id)).limit(1);
    const row = rows[0];
    return row === undefined
      ? undefined
      : {
          authorName: row.authorName,
          authorRole: row.authorRole,
          authorOrganization: row.authorOrganization,
          quote: row.quote,
          rating: row.rating,
          sourceKind: row.sourceKind,
          evidenceRef: row.evidenceRef,
          evidenceMediaId: row.evidenceMediaId,
          redactionConfirmed: row.redactionConfirmedAt !== null,
          projectId: row.projectId,
          consentStatus: row.consentStatus,
          consentDate: toDateOnly(row.consentRecordedAt),
          consentScope: row.consentScope,
          consentNote: row.consentNote,
          editNote: row.editNote,
          sortOrder: row.sortOrder,
        };
  },
  insert: async (tx, input, state, now) =>
    firstRow(
      await tx
        .insert(testimonials)
        .values({
          ...toValues(input, now),
          redactionConfirmedAt: input.redactionConfirmed ? now : null,
          ...state,
        })
        .returning({ id: testimonials.id }),
    ).id,
  update: async (tx, id, input, state, now) => {
    await tx
      .update(testimonials)
      .set({
        ...toValues(input, now),
        ...state,
        updatedAt: now,
        version: sql`${testimonials.version} + 1`,
      })
      .where(eq(testimonials.id, id));
  },
};
