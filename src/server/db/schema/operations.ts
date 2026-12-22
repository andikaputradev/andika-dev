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
import { createdAt, primaryId, updatedAt, version } from './columns';
import { jobStatus, redirectSource } from './enums';
import { leads } from './leads';

export const contentRevisions = pgTable(
  'content_revisions',
  {
    id: primaryId(),
    entityType: text().notNull(),
    entityId: text().notNull(),
    version: integer().notNull(),
    snapshot: jsonb().$type<Record<string, unknown>>().notNull(),
    createdBy: text().notNull(),
    createdAt: createdAt(),
  },
  (t) => [index('content_revisions_entity_idx').on(t.entityType, t.entityId, t.version.desc())],
);

export const redirects = pgTable(
  'redirects',
  {
    id: primaryId(),
    fromPath: text().notNull(),
    toPath: text(),
    statusCode: integer().notNull().default(301),
    source: redirectSource().notNull().default('manual'),
    createdBy: text().notNull(),
    version: version(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    uniqueIndex('redirects_from_path_uidx').on(t.fromPath),
    index('redirects_to_path_idx').on(t.toPath),
    check(
      'redirects_from_path_format',
      sql`${t.fromPath} ~ '^/[^/?#]' and ${t.fromPath} !~ '[?#]'`,
    ),
    check('redirects_status', sql`${t.statusCode} in (301, 302, 307, 308, 410)`),
    check('redirects_gone_no_target', sql`(${t.statusCode} = 410) = (${t.toPath} is null)`),
    check('redirects_not_self', sql`${t.toPath} is null or ${t.toPath} <> ${t.fromPath}`),
  ],
);

export const leadNotes = pgTable(
  'lead_notes',
  {
    id: primaryId(),
    leadId: uuid()
      .notNull()
      .references(() => leads.id, { onDelete: 'cascade' }),
    note: text().notNull(),
    createdBy: text().notNull(),
    createdAt: createdAt(),
  },
  (t) => [
    index('lead_notes_lead_idx').on(t.leadId, t.createdAt),
    check('lead_notes_length', sql`char_length(${t.note}) between 1 and 2000`),
  ],
);

export const jobRuns = pgTable(
  'job_runs',
  {
    id: primaryId(),
    job: text().notNull(),
    startedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    finishedAt: timestamp({ withTimezone: true }),
    lockedUntil: timestamp({ withTimezone: true }).notNull(),
    status: jobStatus().notNull().default('running'),
    counts: jsonb()
      .$type<Record<string, unknown>>()
      .notNull()
      .default(sql`'{}'::jsonb`),
    error: text(),
  },
  (t) => [
    index('job_runs_job_started_idx').on(t.job, t.startedAt.desc()),
    uniqueIndex('job_runs_one_running_uidx')
      .on(t.job)
      .where(sql`${t.status} = 'running'`),
  ],
);

export const rateLimits = pgTable(
  'rate_limits',
  {
    key: text().notNull(),
    windowStart: timestamp({ withTimezone: true }).notNull(),
    count: integer().notNull().default(0),
  },
  (t) => [
    primaryKey({ columns: [t.key, t.windowStart] }),
    index('rate_limits_window_idx').on(t.windowStart),
  ],
);
