import { sql } from 'drizzle-orm';
import { check, index, jsonb, pgTable, text, uniqueIndex } from 'drizzle-orm/pg-core';
import { createdAt, deletedAt, primaryId, publishedAt, updatedAt, version } from './columns';
import { contentStatus, pageKind } from './enums';
import { seoColumns } from './seo-columns';

export const pages = pgTable(
  'pages',
  {
    id: primaryId(),
    slug: text().notNull(),
    kind: pageKind().notNull().default('other'),
    title: text().notNull(),
    bodyJson: jsonb(),
    ...seoColumns(),
    status: contentStatus().notNull().default('draft'),
    publishedAt: publishedAt(),
    version: version(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
    deletedAt: deletedAt(),
  },
  (t) => [
    uniqueIndex('pages_slug_active_uidx')
      .on(t.slug)
      .where(sql`${t.deletedAt} is null`),
    check('pages_slug_format', sql`${t.slug} ~ '^[a-z0-9]+(-[a-z0-9]+)*$'`),
    check(
      'pages_published_has_date',
      sql`${t.status} in ('draft', 'archived') or ${t.publishedAt} is not null`,
    ),
    index('pages_status_published_idx').on(t.status, t.publishedAt),
  ],
);
