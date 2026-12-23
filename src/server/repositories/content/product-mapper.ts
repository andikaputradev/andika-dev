import { eq, sql } from 'drizzle-orm';
import type { ProductInput } from '@/features/products/schemas';
import { products } from '@/server/db/schema';
import { firstRow, pickSeo, readDoc, type ContentMapper } from './mapping';

function toValues(input: ProductInput) {
  return {
    name: input.name,
    slug: input.slug,
    summary: input.summary,
    bodyJson: input.body,
    priceIdr: input.priceIdr,
    deliveryNote: input.deliveryNote,
    sortOrder: input.sortOrder,
    ...pickSeo(input),
  };
}

export const productMapper: ContentMapper<ProductInput> = {
  load: async (db, id) => {
    const rows = await db.select().from(products).where(eq(products.id, id)).limit(1);
    const row = rows[0];
    return row === undefined
      ? undefined
      : {
          name: row.name,
          slug: row.slug,
          summary: row.summary,
          body: readDoc(row.bodyJson, 'full'),
          priceIdr: row.priceIdr,
          deliveryNote: row.deliveryNote,
          sortOrder: row.sortOrder,
          ...pickSeo(row),
        };
  },
  insert: async (tx, input, state) =>
    firstRow(
      await tx
        .insert(products)
        .values({ ...toValues(input), ...state })
        .returning({ id: products.id }),
    ).id,
  update: async (tx, id, input, state, now) => {
    await tx
      .update(products)
      .set({
        ...toValues(input),
        ...state,
        updatedAt: now,
        version: sql`${products.version} + 1`,
      })
      .where(eq(products.id, id));
  },
};
