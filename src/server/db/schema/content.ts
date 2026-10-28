import { sql } from 'drizzle-orm';
import { check, index, jsonb, pgTable, text, timestamp, uniqueIndex } from 'drizzle-orm/pg-core';
import { createdAt, deletedAt, primaryId, updatedAt } from './columns';
import { articleType, contentStatus, serviceCategory } from './enums';

export const siteSettings = pgTable(
  'site_settings',
  {
    key: text().primaryKey(),
    value: jsonb().notNull(),
    updatedBy: text(),
    updatedAt: updatedAt(),
  },
  (t) => [check('site_settings_key_format', sql`${t.key} ~ '^[a-z0-9_.]+$'`)],
);

export const articles = pgTable(
  'articles',
  {
    id: primaryId(),
    slug: text().notNull(),
    type: articleType().notNull().default('artikel'),
    title: text().notNull(),
    excerpt: text().notNull(),
    bodyMarkdown: text().notNull(),
    primaryKeyword: text().notNull(),
    cluster: serviceCategory().notNull(),
    authorName: text().notNull().default('Wahyu Andika Putra'),
    status: contentStatus().notNull().default('draft'),
    publishedAt: timestamp({ withTimezone: true }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
    deletedAt: deletedAt(),
  },
  (t) => [
    uniqueIndex('articles_slug_active_uidx')
      .on(t.slug)
      .where(sql`${t.deletedAt} is null`),
    check('articles_slug_format', sql`${t.slug} ~ '^[a-z0-9]+(-[a-z0-9]+)*$'`),
    check(
      'articles_published_has_date',
      sql`${t.status} <> 'published' or ${t.publishedAt} is not null`,
    ),
    index('articles_status_published_idx').on(t.status, t.publishedAt),
  ],
);

export const auditLogs = pgTable(
  'audit_logs',
  {
    id: primaryId(),
    actorId: text(),
    action: text().notNull(),
    entity: text().notNull(),
    entityId: text(),
    metadata: jsonb()
      .notNull()
      .default(sql`'{}'::jsonb`),
    ipHash: text(),
    createdAt: createdAt(),
  },
  (t) => [
    index('audit_logs_entity_idx').on(t.entity, t.entityId),
    index('audit_logs_created_idx').on(t.createdAt),
  ],
);
