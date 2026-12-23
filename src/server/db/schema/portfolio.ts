import { sql } from 'drizzle-orm';
import {
  boolean,
  check,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  smallint,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';
import { createdAt, deletedAt, primaryId, updatedAt, version } from './columns';
import {
  consentStatus,
  contentStatus,
  ownershipType,
  publicationPermission,
  serviceCategory,
  testimonialSource,
} from './enums';
import { media } from './media';
import { seoColumns } from './seo-columns';
import { services } from './services';

export interface ProjectResult {
  label: string;
  value: string;
  sourceNote: string;
}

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
    problem: text().notNull().default(''),
    solution: text().notNull().default(''),
    results: jsonb()
      .$type<ProjectResult[]>()
      .notNull()
      .default(sql`'[]'::jsonb`),
    sourceUrl: text(),
    liveUrl: text(),
    serviceId: uuid().references(() => services.id, { onDelete: 'set null' }),
    coverMediaId: uuid().references(() => media.id, { onDelete: 'restrict' }),
    clientName: text(),
    clientDisplayConsent: boolean().notNull().default(false),
    clientConsentAt: timestamp({ withTimezone: true }),
    clientConsentNote: text(),
    ...seoColumns(),
    ownershipType: ownershipType().notNull().default('unknown'),
    publicationPermission: publicationPermission().notNull().default('none'),
    permissionRecordedAt: timestamp({ withTimezone: true }),
    permissionNote: text(),
    status: contentStatus().notNull().default('draft'),
    publishedAt: timestamp({ withTimezone: true }),
    sortOrder: integer().notNull().default(0),
    version: version(),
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
      sql`${t.status} in ('draft', 'archived') or (${t.publicationPermission} <> 'none' and ${t.permissionRecordedAt} is not null and ${t.publishedAt} is not null)`,
    ),
    check('portfolio_projects_live_https', sql`${t.liveUrl} is null or ${t.liveUrl} ~ '^https://'`),
    check(
      'portfolio_projects_client_name_consent',
      sql`not ${t.clientDisplayConsent} or (${t.clientName} is not null and ${t.clientConsentAt} is not null and ${t.clientConsentNote} is not null)`,
    ),
    index('portfolio_projects_status_idx').on(t.status, t.sortOrder),
  ],
);

export const portfolioGallery = pgTable(
  'portfolio_gallery',
  {
    projectId: uuid()
      .notNull()
      .references(() => portfolioProjects.id, { onDelete: 'cascade' }),
    mediaId: uuid()
      .notNull()
      .references(() => media.id, { onDelete: 'restrict' }),
    sortOrder: integer().notNull().default(0),
  },
  (t) => [
    primaryKey({ columns: [t.projectId, t.mediaId] }),
    index('portfolio_gallery_order_idx').on(t.projectId, t.sortOrder),
  ],
);

export const testimonials = pgTable(
  'testimonials',
  {
    id: primaryId(),
    authorName: text().notNull(),
    authorRole: text(),
    authorOrganization: text(),
    quote: text().notNull(),
    projectId: uuid().references(() => portfolioProjects.id, { onDelete: 'set null' }),
    sourceKind: testimonialSource().notNull(),
    evidenceRef: text(),
    evidenceMediaId: uuid().references(() => media.id, { onDelete: 'restrict' }),
    redactionConfirmedAt: timestamp({ withTimezone: true }),
    rating: smallint(),
    editNote: text(),
    sortOrder: integer().notNull().default(0),
    consentStatus: consentStatus().notNull().default('none'),
    consentRecordedAt: timestamp({ withTimezone: true }),
    consentScope: text(),
    consentNote: text(),
    status: contentStatus().notNull().default('draft'),
    publishedAt: timestamp({ withTimezone: true }),
    version: version(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
    deletedAt: deletedAt(),
  },
  (t) => [
    check(
      'testimonials_published_needs_consent',
      sql`${t.status} in ('draft', 'archived') or (${t.consentStatus} = 'granted' and ${t.consentRecordedAt} is not null and ${t.evidenceRef} is not null and ${t.publishedAt} is not null)`,
    ),
    check('testimonials_quote_length', sql`char_length(${t.quote}) between 10 and 1200`),
    check('testimonials_rating_range', sql`${t.rating} is null or ${t.rating} between 1 and 5`),
    check(
      'testimonials_evidence_needs_redaction',
      sql`${t.evidenceMediaId} is null or ${t.redactionConfirmedAt} is not null`,
    ),
    index('testimonials_status_idx').on(t.status),
  ],
);
