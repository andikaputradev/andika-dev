import { sql } from 'drizzle-orm';
import { check, pgTable, text, timestamp } from 'drizzle-orm/pg-core';

export const searchSubmissions = pgTable(
  'search_submissions',
  {
    path: text().primaryKey(),
    lastModified: timestamp({ withTimezone: true }),
    submittedAt: timestamp({ withTimezone: true }).notNull(),
  },
  (t) => [check('search_submissions_path_format', sql`${t.path} like '/%'`)],
);
