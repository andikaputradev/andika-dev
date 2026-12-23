import { measuredPage } from '@/features/measurement/domain/templates';
import { rateVital } from '@/features/measurement/domain/vitals';
import {
  eventNames,
  vitalMetrics,
  type EventName,
  type MeasurementRange,
  type VitalMetric,
  type VitalRating,
} from '@/features/measurement/model';
import { eventSchema, vitalsSchema } from '@/features/measurement/schemas';
import { sourceGroup } from '@/lib/traffic-source';
import { addDays, siteDay } from '@/lib/time';
import type { Clock } from '@/server/clock';
import type { AppConfig } from '@/server/config';
import type { Database } from '@/server/db/database';
import { RateLimitedError } from '@/server/errors';
import type { EventSink } from '@/server/ports/event-sink';
import type { RateLimiter, RateLimitRule } from '@/server/ports/rate-limiter';
import {
  deleteMeasurementsOlderThan,
  eventTotals,
  serviceTotals,
  sourceTotals,
  vitalTotals,
} from '@/server/repositories/measurement-repository';
import { dailyDigest, networkOf } from '@/server/security/ip-digest';

const eventRules: readonly RateLimitRule[] = [{ limit: 60, windowSeconds: 60 }];
const vitalRules: readonly RateLimitRule[] = [{ limit: 20, windowSeconds: 60 }];
const RETENTION_MONTHS = 25;

export type MeasurementOutcome = 'recorded' | 'inactive' | 'unlisted' | 'invalid' | 'limited';

export interface ListedSite {
  paths: ReadonlySet<string>;
  services: ReadonlySet<string>;
}

export interface ServiceSummary {
  service: string;
  visits: number;
  priceViews: number;
  whatsappClicks: number;
}

export interface VitalSummary {
  template: string;
  metric: VitalMetric;
  ratings: Record<VitalRating, number>;
  samples: number;
  average: number;
}

export interface MeasurementOverview {
  active: boolean;
  days: { day: string; totals: Record<EventName, number> }[];
  totals: Record<EventName, number>;
  services: ServiceSummary[];
  sources: { source: string | null; total: number }[];
  vitals: VitalSummary[];
}

interface MeasurementDeps {
  db: Database;
  clock: Clock;
  config: Pick<AppConfig, 'ipHashSecret'>;
  events: EventSink;
  rateLimiter: RateLimiter;
}

const isEventName = (value: string): value is EventName =>
  (eventNames as readonly string[]).includes(value);

function noEvents(): Record<EventName, number> {
  return Object.fromEntries(eventNames.map((name) => [name, 0])) as Record<EventName, number>;
}

export function createMeasurementService(deps: MeasurementDeps) {
  const { db, clock, config, events, rateLimiter } = deps;
  const { ipHashSecret } = config;

  async function allowed(
    secret: string,
    scope: string,
    ip: string,
    rules: readonly RateLimitRule[],
  ): Promise<boolean> {
    const digest = dailyDigest(secret, 'pengukuran', networkOf(ip), clock.now());
    try {
      await rateLimiter.consume(`ukur.${scope}:${digest}`, rules);
      return true;
    } catch (error) {
      if (error instanceof RateLimitedError) return false;
      throw error;
    }
  }

  return {
    active: events.active && ipHashSecret !== null,

    recordEvent: async (
      raw: unknown,
      site: ListedSite,
      ip: string,
    ): Promise<MeasurementOutcome> => {
      if (!events.active || ipHashSecret === null) return 'inactive';
      const parsed = eventSchema.safeParse(raw);
      if (!parsed.success) return 'invalid';
      const { event, device, source } = parsed.data;
      const page = measuredPage(parsed.data.path, site.paths);
      const service = parsed.data.service ?? page?.service ?? null;
      if (page === null) return 'unlisted';
      if (service !== null && !site.services.has(service)) return 'invalid';
      if (event === 'service_view' && page.service === null) return 'invalid';
      if (!(await allowed(ipHashSecret, 'kejadian', ip, eventRules))) return 'limited';
      await events.record(siteDay(clock.now()), {
        event,
        path: page.path,
        service,
        source: sourceGroup(source),
        device,
      });
      return 'recorded';
    },

    recordVitals: async (
      raw: unknown,
      site: ListedSite,
      ip: string,
    ): Promise<MeasurementOutcome> => {
      if (!events.active || ipHashSecret === null) return 'inactive';
      const parsed = vitalsSchema.safeParse(raw);
      if (!parsed.success) return 'invalid';
      const page = measuredPage(parsed.data.path, site.paths);
      if (page === null) return 'unlisted';
      if (!(await allowed(ipHashSecret, 'vitals', ip, vitalRules))) return 'limited';
      await events.recordVitals(
        siteDay(clock.now()),
        parsed.data.samples.map(({ metric, value }) => ({
          metric,
          value,
          template: page.template,
          rating: rateVital(metric, value),
        })),
      );
      return 'recorded';
    },

    overview: async (range: MeasurementRange): Promise<MeasurementOverview> => {
      const to = siteDay(clock.now());
      const span = { from: addDays(to, 1 - range), to };
      const [daily, services, sources, vitals] = await Promise.all([
        eventTotals(db, span),
        serviceTotals(db, span, ['service_view', 'price_view', 'wa_click']),
        sourceTotals(db, span, 'wa_click'),
        vitalTotals(db, span),
      ]);
      const totals = noEvents();
      const days = Array.from({ length: range }, (_, index) => ({
        day: addDays(span.from, index),
        totals: noEvents(),
      }));
      const byDay = new Map(days.map((entry) => [entry.day, entry.totals]));
      for (const { day, event, total } of daily) {
        const counts = byDay.get(day);
        if (counts === undefined || !isEventName(event)) continue;
        counts[event] += total;
        totals[event] += total;
      }

      const summaries = new Map<string, ServiceSummary>();
      for (const { service, path, event, total } of services) {
        if (service === null) continue;
        const summary = summaries.get(service) ?? {
          service,
          visits: 0,
          priceViews: 0,
          whatsappClicks: 0,
        };
        summaries.set(service, summary);
        if (event === 'service_view') summary.visits += total;
        else if (event === 'price_view') summary.priceViews += total;
        else if (path === `/jasa/${service}`) summary.whatsappClicks += total;
      }

      const spread = new Map<string, VitalSummary & { sum: number }>();
      for (const { template, metric, rating, count, sum } of vitals) {
        const key = `${template} ${metric}`;
        const entry = spread.get(key) ?? {
          template,
          metric,
          ratings: { good: 0, needs_improvement: 0, poor: 0 },
          samples: 0,
          average: 0,
          sum: 0,
        };
        spread.set(key, entry);
        entry.ratings[rating] += count;
        entry.samples += count;
        entry.sum += sum;
      }
      return {
        active: events.active && ipHashSecret !== null,
        days,
        totals,
        services: [...summaries.values()].sort((a, b) => b.visits - a.visits),
        sources,
        vitals: [...spread.values()]
          .map(({ sum, ...entry }) => ({ ...entry, average: sum / entry.samples }))
          .sort(
            (a, b) =>
              a.template.localeCompare(b.template) ||
              vitalMetrics.indexOf(a.metric) - vitalMetrics.indexOf(b.metric),
          ),
      };
    },

    forgetOld: () => deleteMeasurementsOlderThan(db, siteDay(clock.now()), RETENTION_MONTHS),
  };
}

export type MeasurementService = ReturnType<typeof createMeasurementService>;
