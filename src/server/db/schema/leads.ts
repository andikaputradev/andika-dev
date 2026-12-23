import { sql } from 'drizzle-orm';
import { check, date, index, pgTable, text, timestamp } from 'drizzle-orm/pg-core';
import { createdAt, deletedAt, primaryId, updatedAt } from './columns';
import { evidenceKind, leadStatus, serviceCategory } from './enums';

export const leads = pgTable(
  'leads',
  {
    id: primaryId(),
    name: text().notNull(),
    whatsapp: text(),
    email: text(),
    serviceCategory: serviceCategory(),
    packageSlug: text(),
    message: text().notNull(),
    budgetRange: text(),
    purposeStatement: text(),
    consentRecordedAt: timestamp({ withTimezone: true }).notNull(),
    consentVersion: text(),
    status: leadStatus().notNull().default('new'),
    utmSource: text(),
    utmMedium: text(),
    utmCampaign: text(),
    ipHash: text(),
    retainUntil: timestamp({ withTimezone: true }).notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    check('leads_has_contact', sql`${t.whatsapp} is not null or ${t.email} is not null`),
    check('leads_whatsapp_format', sql`${t.whatsapp} ~ '^62[0-9]{8,13}$'`),
    check(
      'leads_coding_needs_purpose',
      sql`${t.serviceCategory} is distinct from 'joki_koding' or (${t.purposeStatement} is not null and char_length(${t.purposeStatement}) >= 10)`,
    ),
    check('leads_message_length', sql`char_length(${t.message}) between 5 and 4000`),
    index('leads_status_created_idx').on(t.status, t.createdAt),
    index('leads_retain_until_idx').on(t.retainUntil),
  ],
);

export const evidenceRecords = pgTable(
  'evidence_records',
  {
    id: primaryId(),
    category: serviceCategory().notNull(),
    kind: evidenceKind().notNull(),
    title: text().notNull(),
    clientRef: text(),
    occurredOn: date().notNull(),
    storageRef: text(),
    verifiedAt: timestamp({ withTimezone: true }),
    verifiedBy: text(),
    notes: text(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
    deletedAt: deletedAt(),
  },
  (t) => [
    check(
      'evidence_records_verified_needs_actor',
      sql`${t.verifiedAt} is null or ${t.verifiedBy} is not null`,
    ),
    index('evidence_records_category_idx').on(t.category, t.verifiedAt),
  ],
);
