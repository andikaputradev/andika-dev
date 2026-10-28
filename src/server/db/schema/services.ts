import { sql } from 'drizzle-orm';
import {
  boolean,
  check,
  index,
  integer,
  pgTable,
  text,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';
import { createdAt, deletedAt, primaryId, updatedAt } from './columns';
import { contentStatus, priceUnit, serviceCategory } from './enums';

export const services = pgTable(
  'services',
  {
    id: primaryId(),
    slug: text().notNull(),
    category: serviceCategory().notNull(),
    name: text().notNull(),
    summary: text().notNull(),
    sortOrder: integer().notNull().default(0),
    status: contentStatus().notNull().default('draft'),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
    deletedAt: deletedAt(),
  },
  (t) => [
    uniqueIndex('services_slug_active_uidx')
      .on(t.slug)
      .where(sql`${t.deletedAt} is null`),
    uniqueIndex('services_category_active_uidx')
      .on(t.category)
      .where(sql`${t.deletedAt} is null`),
    check('services_slug_format', sql`${t.slug} ~ '^[a-z0-9]+(-[a-z0-9]+)*$'`),
    index('services_status_sort_idx').on(t.status, t.sortOrder),
  ],
);

export const servicePackages = pgTable(
  'service_packages',
  {
    id: primaryId(),
    serviceId: uuid()
      .notNull()
      .references(() => services.id, { onDelete: 'restrict' }),
    slug: text().notNull(),
    name: text().notNull(),
    audience: text().notNull(),
    outcome: text().notNull(),
    includes: text()
      .array()
      .notNull()
      .default(sql`'{}'::text[]`),
    durationText: text(),
    priceMinIdr: integer(),
    priceMaxIdr: integer(),
    priceUnit: priceUnit().notNull().default('per_project'),
    priceOnRequest: boolean().notNull().default(false),
    sortOrder: integer().notNull().default(0),
    status: contentStatus().notNull().default('draft'),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
    deletedAt: deletedAt(),
  },
  (t) => [
    uniqueIndex('service_packages_slug_active_uidx')
      .on(t.serviceId, t.slug)
      .where(sql`${t.deletedAt} is null`),
    check('service_packages_slug_format', sql`${t.slug} ~ '^[a-z0-9]+(-[a-z0-9]+)*$'`),
    check(
      'service_packages_price_range',
      sql`(${t.priceMinIdr} is null or ${t.priceMinIdr} >= 0) and (${t.priceMaxIdr} is null or ${t.priceMinIdr} is not null) and (${t.priceMaxIdr} is null or ${t.priceMaxIdr} >= ${t.priceMinIdr})`,
    ),
    check(
      'service_packages_on_request_no_price',
      sql`${t.priceOnRequest} = false or (${t.priceMinIdr} is null and ${t.priceMaxIdr} is null)`,
    ),
    check('service_packages_includes_max_six', sql`cardinality(${t.includes}) <= 6`),
    index('service_packages_service_idx').on(t.serviceId, t.sortOrder),
  ],
);
