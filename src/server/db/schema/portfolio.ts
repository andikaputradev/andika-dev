import { sql } from 'drizzle-orm';
import {
  check,
  index,
  integer,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';
import { createdAt, deletedAt, primaryId, updatedAt } from './columns';
import {
  consentStatus,
  contentStatus,
  ownershipType,
  publicationPermission,
  serviceCategory,
  testimonialSource,
} from './enums';

export const portfolioProjects = pgTable(
  'portfolio_projects',
  {
    id: primaryId(),
    slug: text().notNull(),
    title: text().notNull(),
    categoryLabel: text().notNull(),
    serviceCategory: serviceCategory().notNull(),
    summary: text().notNull(),
    techStack: text()
      .array()
      .notNull()
      .default(sql`'{}'::text[]`),
    sourceUrl: text(),
    ownershipType: ownershipType().notNull().default('unknown'),
    publicationPermission: publicationPermission().notNull().default('none'),
    permissionRecordedAt: timestamp({ withTimezone: true }),
    permissionNote: text(),
    status: contentStatus().notNull().default('draft'),
    publishedAt: timestamp({ withTimezone: true }),
    sortOrder: integer().notNull().default(0),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
    deletedAt: deletedAt(),
  },
  (t) => [
    uniqueIndex('portfolio_projects_slug_active_uidx')
      .on(t.slug)
      .where(sql`${t.deletedAt} is null`),
    check('portfolio_projects_slug_format', sql`${t.slug} ~ '^[a-z0-9]+(-[a-z0-9]+)*$'`),
    check(
      'portfolio_projects_source_https',
      sql`${t.sourceUrl} is null or ${t.sourceUrl} ~ '^https://'`,
    ),
    check(
      'portfolio_projects_published_needs_permission',
      sql`${t.status} <> 'published' or (${t.publicationPermission} <> 'none' and ${t.permissionRecordedAt} is not null and ${t.publishedAt} is not null)`,
    ),
    index('portfolio_projects_status_idx').on(t.status, t.sortOrder),
  ],
);

export const testimonials = pgTable(
  'testimonials',
  {
    id: primaryId(),
    authorName: text().notNull(),
    authorRole: text(),
    quote: text().notNull(),
    projectId: uuid().references(() => portfolioProjects.id, { onDelete: 'set null' }),
    sourceKind: testimonialSource().notNull(),
    evidenceRef: text(),
    consentStatus: consentStatus().notNull().default('none'),
    consentRecordedAt: timestamp({ withTimezone: true }),
    consentScope: text(),
    status: contentStatus().notNull().default('draft'),
    publishedAt: timestamp({ withTimezone: true }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
    deletedAt: deletedAt(),
  },
  (t) => [
    check(
      'testimonials_published_needs_consent',
      sql`${t.status} <> 'published' or (${t.consentStatus} = 'granted' and ${t.consentRecordedAt} is not null and ${t.evidenceRef} is not null and ${t.publishedAt} is not null)`,
    ),
    check('testimonials_quote_length', sql`char_length(${t.quote}) between 10 and 1200`),
    index('testimonials_status_idx').on(t.status),
  ],
);
