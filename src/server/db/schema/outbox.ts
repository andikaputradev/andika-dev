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
import { createdAt, primaryId } from './columns';
import { outboxChannel, outboxStatus } from './enums';
import { leads } from './leads';

export const leadOutbox = pgTable(
  'lead_outbox',
  {
    id: primaryId(),
    leadId: uuid()
      .notNull()
      .references(() => leads.id, { onDelete: 'cascade' }),
    channel: outboxChannel().notNull(),
    status: outboxStatus().notNull().default('pending'),
    attempts: integer().notNull().default(0),
    nextAttemptAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    lastError: text(),
    createdAt: createdAt(),
    sentAt: timestamp({ withTimezone: true }),
  },
  (t) => [
    uniqueIndex('lead_outbox_lead_channel_uidx').on(t.leadId, t.channel),
    index('lead_outbox_status_next_idx').on(t.status, t.nextAttemptAt),
    check('lead_outbox_attempts_positive', sql`${t.attempts} >= 0`),
    check('lead_outbox_sent_has_date', sql`(${t.status} = 'sent') = (${t.sentAt} is not null)`),
  ],
);
