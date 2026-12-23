import { sql } from 'drizzle-orm';
import {
  check,
  date,
  doublePrecision,
  index,
  integer,
  pgTable,
  text,
  unique,
} from 'drizzle-orm/pg-core';
import { primaryId } from './columns';
import { webVitalMetric, webVitalRating } from './enums';

export const analyticsEventsDaily = pgTable(
  'analytics_events_daily',
  {
    id: primaryId(),
    day: date().notNull(),
    event: text().notNull(),
    path: text().notNull(),
    service: text(),
    source: text(),
    device: text().notNull(),
    count: integer().notNull().default(0),
  },
  (t) => [
    unique('analytics_events_daily_key')
      .on(t.day, t.event, t.path, t.service, t.source, t.device)
      .nullsNotDistinct(),
    index('analytics_events_daily_event_day_idx').on(t.event, t.day),
    check('analytics_events_daily_count_positive', sql`${t.count} >= 0`),
  ],
);

export const webVitalsDaily = pgTable(
  'web_vitals_daily',
  {
    id: primaryId(),
    day: date().notNull(),
    metric: webVitalMetric().notNull(),
    template: text().notNull(),
    rating: webVitalRating().notNull(),
    count: integer().notNull().default(0),
    sumValue: doublePrecision().notNull().default(0),
  },
  (t) => [
    unique('web_vitals_daily_key').on(t.day, t.metric, t.template, t.rating),
    check('web_vitals_daily_count_positive', sql`${t.count} >= 0`),
  ],
);
