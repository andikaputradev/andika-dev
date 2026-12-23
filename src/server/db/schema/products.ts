import { sql } from 'drizzle-orm';
import { check, index, integer, jsonb, pgTable, text, uniqueIndex } from 'drizzle-orm/pg-core';
import { createdAt, deletedAt, primaryId, publishedAt, updatedAt, version } from './columns';
import { contentStatus } from './enums';
import { seoColumns } from './seo-columns';

export const products = pgTable(
  'products',
  {
    id: primaryId(),
    slug: text().notNull(),
    name: text().notNull(),
    summary: text().notNull().default(''),
    bodyJson: jsonb(),
    priceIdr: integer(),
    deliveryNote: text(),
    sortOrder: integer().notNull().default(0),
    ...seoColumns(),
    status: contentStatus().notNull().default('draft'),
    publishedAt: publishedAt(),
    version: version(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
    deletedAt: deletedAt(),
  },
  (t) => [
    uniqueIndex('products_slug_active_uidx')
      .on(t.slug)
      .where(sql`${t.deletedAt} is null`),
    check('products_slug_format', sql`${t.slug} ~ '^[a-z0-9]+(-[a-z0-9]+)*$'`),
    check('products_price_nonnegative', sql`${t.priceIdr} is null or ${t.priceIdr} >= 0`),
    check(
      'products_public_has_date',
      sql`${t.status} in ('draft', 'archived') or ${t.publishedAt} is not null`,
    ),
    index('products_status_idx').on(t.status, t.publishedAt),
  ],
);
