import { sql } from 'drizzle-orm';
import {
  check,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';
import { createdAt, deletedAt, primaryId, updatedAt, version } from './columns';
import { articleType, contentStatus, serviceCategory } from './enums';
import { media } from './media';
import { seoColumns } from './seo-columns';

export const siteSettings = pgTable(
  'site_settings',
  {
    key: text().primaryKey(),
    value: jsonb().notNull(),
    updatedBy: text(),
    version: version(),
    updatedAt: updatedAt(),
  },
  (t) => [check('site_settings_key_format', sql`${t.key} ~ '^[a-z0-9_.]+$'`)],
);

export const articleCategories = pgTable(
  'article_categories',
  {
    id: primaryId(),
    slug: text().notNull(),
    name: text().notNull(),
    description: text(),
    version: version(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    uniqueIndex('article_categories_slug_uidx').on(t.slug),
    uniqueIndex('article_categories_name_uidx').on(sql`lower(${t.name})`),
    check('article_categories_slug_format', sql`${t.slug} ~ '^[a-z0-9]+(-[a-z0-9]+)*$'`),
  ],
);

export const articleTags = pgTable(
  'article_tags',
  {
    id: primaryId(),
    slug: text().notNull(),
    name: text().notNull(),
    version: version(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    uniqueIndex('article_tags_slug_uidx').on(t.slug),
    check('article_tags_slug_format', sql`${t.slug} ~ '^[a-z0-9]+(-[a-z0-9]+)*$'`),
  ],
);

export const articles = pgTable(
  'articles',
  {
    id: primaryId(),
    slug: text().notNull(),
    type: articleType().notNull().default('artikel'),
    title: text().notNull(),
    excerpt: text().notNull().default(''),
    bodyMarkdown: text(),
    bodyJson: jsonb(),
    wordCount: integer().notNull().default(0),
    readingMinutes: integer().notNull().default(1),
    coverMediaId: uuid().references(() => media.id, { onDelete: 'restrict' }),
    categoryId: uuid().references(() => articleCategories.id, { onDelete: 'restrict' }),
    primaryKeyword: text().notNull().default(''),
    cluster: serviceCategory().notNull(),
    authorName: text().notNull().default('Wahyu Andika Putra'),
    ...seoColumns(),
    status: contentStatus().notNull().default('draft'),
    publishedAt: timestamp({ withTimezone: true }),
    version: version(),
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
      sql`${t.status} in ('draft', 'archived') or ${t.publishedAt} is not null`,
    ),
    index('articles_status_published_idx').on(t.status, t.publishedAt),
    index('articles_category_idx').on(t.categoryId),
  ],
);

export const articleTagLinks = pgTable(
  'article_tag_links',
  {
    articleId: uuid()
      .notNull()
      .references(() => articles.id, { onDelete: 'cascade' }),
    tagId: uuid()
      .notNull()
      .references(() => articleTags.id, { onDelete: 'restrict' }),
  },
  (t) => [
    primaryKey({ columns: [t.articleId, t.tagId] }),
    index('article_tag_links_tag_idx').on(t.tagId),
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
