import { eq, sql } from 'drizzle-orm';
import type { PageInput } from '@/features/pages/schemas';
import { pages } from '@/server/db/schema';
import { firstRow, pickSeo, readDoc, type ContentMapper } from './mapping';

function toValues(input: PageInput) {
  return {
    title: input.title,
    slug: input.slug,
    kind: input.kind,
    bodyJson: input.body,
    ...pickSeo(input),
  };
}

export const pageMapper: ContentMapper<PageInput> = {
  load: async (db, id) => {
    const rows = await db.select().from(pages).where(eq(pages.id, id)).limit(1);
    const row = rows[0];
    if (row === undefined) return undefined;
    return {
      title: row.title,
      slug: row.slug,
      kind: row.kind,
      body: readDoc(row.bodyJson, 'full'),
      ...pickSeo(row),
    };
  },
  insert: async (tx, input, state) =>
    firstRow(
      await tx
        .insert(pages)
        .values({ ...toValues(input), ...state })
        .returning({ id: pages.id }),
    ).id,
  update: async (tx, id, input, state, now) => {
    await tx
      .update(pages)
      .set({ ...toValues(input), ...state, updatedAt: now, version: sql`${pages.version} + 1` })
      .where(eq(pages.id, id));
  },
};
