import { and, asc, between, desc, eq, inArray, sql } from 'drizzle-orm';
import type { EventName, VitalMetric, VitalRating } from '@/features/measurement/model';
import { analyticsEventsDaily, webVitalsDaily } from '@/server/db/schema';
import type { DbExecutor } from '@/server/db/types';
import type { PublicEvent, VitalSample } from '@/server/ports/event-sink';

const total = sql<number>`sum(${analyticsEventsDaily.count})::int`;

export async function countEvent(db: DbExecutor, day: string, event: PublicEvent): Promise<void> {
  const table = analyticsEventsDaily;
  await db
    .insert(table)
    .values({ day, ...event, count: 1 })
    .onConflictDoUpdate({
      target: [table.day, table.event, table.path, table.service, table.source, table.device],
      set: { count: sql`${table.count} + 1` },
    });
}

export async function countVitals(
  db: DbExecutor,
  day: string,
  samples: readonly VitalSample[],
): Promise<void> {
  const table = webVitalsDaily;
  await db
    .insert(table)
    .values(samples.map(({ value, ...sample }) => ({ day, ...sample, count: 1, sumValue: value })))
    .onConflictDoUpdate({
      target: [table.day, table.metric, table.template, table.rating],
      set: {
        count: sql`${table.count} + 1`,
        sumValue: sql`${table.sumValue} + excluded.sum_value`,
      },
    });
}

export interface DayRange {
  from: string;
  to: string;
}

const inRange = ({ from, to }: DayRange) => between(analyticsEventsDaily.day, from, to);

export function eventTotals(
  db: DbExecutor,
  range: DayRange,
): Promise<{ day: string; event: string; total: number }[]> {
  const table = analyticsEventsDaily;
  return db
    .select({ day: table.day, event: table.event, total })
    .from(table)
    .where(inRange(range))
    .groupBy(table.day, table.event)
    .orderBy(asc(table.day));
}

export function serviceTotals(
  db: DbExecutor,
  range: DayRange,
  events: readonly EventName[],
): Promise<{ service: string | null; path: string; event: string; total: number }[]> {
  const table = analyticsEventsDaily;
  return db
    .select({ service: table.service, path: table.path, event: table.event, total })
    .from(table)
    .where(and(inRange(range), inArray(table.event, [...events])))
    .groupBy(table.service, table.path, table.event);
}

export function sourceTotals(
  db: DbExecutor,
  range: DayRange,
  event: EventName,
): Promise<{ source: string | null; total: number }[]> {
  const table = analyticsEventsDaily;
  return db
    .select({ source: table.source, total })
    .from(table)
    .where(and(inRange(range), eq(table.event, event)))
    .groupBy(table.source)
    .orderBy(desc(total));
}

export function vitalTotals(
  db: DbExecutor,
  { from, to }: DayRange,
): Promise<
  { template: string; metric: VitalMetric; rating: VitalRating; count: number; sum: number }[]
> {
  const table = webVitalsDaily;
  return db
    .select({
      template: table.template,
      metric: table.metric,
      rating: table.rating,
      count: sql<number>`sum(${table.count})::int`,
      sum: sql<number>`sum(${table.sumValue})`,
    })
    .from(table)
    .where(between(table.day, from, to))
    .groupBy(table.template, table.metric, table.rating)
    .orderBy(asc(table.template), asc(table.metric));
}

export async function deleteMeasurementsOlderThan(
  db: DbExecutor,
  day: string,
  months: number,
): Promise<number> {
  const cutoff = sql`${day}::date - make_interval(months => ${months})`;
  const events = await db
    .delete(analyticsEventsDaily)
    .where(sql`${analyticsEventsDaily.day} < ${cutoff}`)
    .returning({ day: analyticsEventsDaily.day });
  const vitals = await db
    .delete(webVitalsDaily)
    .where(sql`${webVitalsDaily.day} < ${cutoff}`)
    .returning({ day: webVitalsDaily.day });
  return events.length + vitals.length;
}
