import { sql } from 'drizzle-orm';
import {
  check,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';
import { createdAt, deletedAt, primaryId, publishedAt, updatedAt, version } from './columns';
import { contentStatus } from './enums';
import { services } from './services';

export const faqs = pgTable(
  'faqs',
  {
    id: primaryId(),
    slug: text().notNull(),
    question: text().notNull(),
    answer: text().notNull(),
    answerJson: jsonb(),
    groupLabel: text().notNull().default('Umum'),
    serviceId: uuid().references(() => services.id, { onDelete: 'set null' }),
    sortOrder: integer().notNull().default(0),
    status: contentStatus().notNull().default('draft'),
    publishedAt: publishedAt(),
    version: version(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
    deletedAt: deletedAt(),
  },
  (t) => [
    uniqueIndex('faqs_slug_active_uidx')
      .on(t.slug)
      .where(sql`${t.deletedAt} is null`),
    check('faqs_slug_format', sql`${t.slug} ~ '^[a-z0-9]+(-[a-z0-9]+)*$'`),
    check('faqs_question_length', sql`char_length(${t.question}) between 5 and 300`),
    check('faqs_answer_length', sql`char_length(${t.answer}) between 10 and 4000`),
    check(
      'faqs_public_has_date',
      sql`${t.status} in ('draft', 'archived') or ${t.publishedAt} is not null`,
    ),
    index('faqs_status_sort_idx').on(t.status, t.sortOrder),
  ],
);
