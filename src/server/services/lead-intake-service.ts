import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import type { PolicyDto, ServiceDto } from '@/features/content/dto';
import {
  consentVersion,
  TRAP_FIELD,
  type LeadFieldErrors,
  type LeadNeed,
  type LeadRejection,
} from '@/features/leads/form-model';
import { parseSubmission, type RawSubmission } from '@/features/leads/submission';
import { systemActor } from '@/server/actor';
import type { Clock } from '@/server/clock';
import type { AppConfig } from '@/server/config';
import { RateLimitedError } from '@/server/errors';
import type { LeadNotifier } from '@/server/ports/lead-notifier';
import type { RateLimiter, RateLimitRule } from '@/server/ports/rate-limiter';
import type { TurnstileVerifier } from '@/server/ports/turnstile-verifier';
import { enqueueDeliveries } from '@/server/repositories/lead-outbox-repository';
import { insertLead } from '@/server/repositories/lead-repository';
import { dailyDigest, networkOf } from '@/server/security/ip-digest';
import { openPayload, signPayload } from '@/server/security/signed-token';
import type { UnitOfWork } from '@/server/unit-of-work';

const FORM_PURPOSE = 'formulir-kontak';
const HOUR_SECONDS = 3600;
const MIN_FILL_MS = 3000;
const MAX_OPEN_MS = 24 * HOUR_SECONDS * 1000;
const RETENTION_MONTHS = 12;
const networkRules: readonly RateLimitRule[] = [{ limit: 5, windowSeconds: HOUR_SECONDS }];
const contactRules: readonly RateLimitRule[] = [{ limit: 3, windowSeconds: 24 * HOUR_SECONDS }];

const openedFormSchema = z.object({ openedAt: z.number().int(), consent: z.string().min(1) });

interface LeadIntakeDeps {
  uow: UnitOfWork;
  clock: Clock;
  config: Pick<AppConfig, 'turnstile' | 'ipHashSecret'>;
  rateLimiter: RateLimiter;
  turnstile: TurnstileVerifier;
  channels: readonly LeadNotifier['channel'][];
  services: () => Promise<ServiceDto[]>;
  privacyPolicy: () => Promise<PolicyDto | null>;
}

export interface ContactFormDto {
  siteKey: string;
  policyPath: string;
  openedForm: string;
  needs: LeadNeed[];
}

export type LeadReceipt =
  { ok: true } | { ok: false; reason: LeadRejection; fieldErrors: LeadFieldErrors };

const rejected = (reason: LeadRejection, fieldErrors: LeadFieldErrors = {}): LeadReceipt => ({
  ok: false,
  reason,
  fieldErrors,
});

function monthsLater(date: Date, months: number): Date {
  const result = new Date(date);
  result.setUTCMonth(result.getUTCMonth() + months);
  return result;
}

export function createLeadIntakeService(deps: LeadIntakeDeps) {
  const { uow, clock, config, rateLimiter, turnstile, channels, services, privacyPolicy } = deps;
  const { ipHashSecret, turnstile: turnstileKeys } = config;

  async function needs(): Promise<LeadNeed[]> {
    return (await services()).map(({ slug, name, category, packages }) => ({
      slug,
      label: name,
      category,
      packages: packages.map((item) => ({ slug: item.slug, name: item.name })),
    }));
  }

  async function withinLimit(key: string, rules: readonly RateLimitRule[]): Promise<boolean> {
    try {
      await rateLimiter.consume(key, rules);
      return true;
    } catch (error) {
      if (error instanceof RateLimitedError) return false;
      throw error;
    }
  }

  return {
    form: async (): Promise<ContactFormDto | null> => {
      if (ipHashSecret === null || turnstileKeys === null) return null;
      const policy = await privacyPolicy();
      if (policy === null) return null;
      return {
        siteKey: turnstileKeys.siteKey,
        policyPath: policy.path,
        openedForm: signPayload(ipHashSecret, FORM_PURPOSE, {
          openedAt: clock.now().getTime(),
          consent: consentVersion(policy.version),
        }),
        needs: await needs(),
      };
    },

    submit: async (raw: RawSubmission, ip: string): Promise<LeadReceipt> => {
      if (ipHashSecret === null || turnstileKeys === null) return rejected('unavailable');
      const now = clock.now();
      const opened = openedFormSchema.safeParse(
        openPayload(ipHashSecret, FORM_PURPOSE, raw.formulir ?? ''),
      );
      if (!opened.success) return rejected('stale');
      const age = now.getTime() - opened.data.openedAt;
      if (age > MAX_OPEN_MS) return rejected('stale');
      if ((raw[TRAP_FIELD] ?? '') !== '') return rejected('unavailable');
      if (age < MIN_FILL_MS) return rejected('too_fast');

      const parsed = parseSubmission(raw, await needs());
      if (!parsed.ok) return rejected('invalid', parsed.fieldErrors);
      const lead = parsed.value;
      const token = raw.turnstile ?? '';
      if (token === '') return rejected('challenge');

      const ipHash = dailyDigest(ipHashSecret, 'ip', networkOf(ip), now);
      if (!(await withinLimit(`lead.jaringan:${ipHash}`, networkRules))) {
        return rejected('unavailable');
      }
      const verdict = await turnstile.verify({ token, idempotencyKey: randomUUID() });
      if (!verdict.ok) {
        const reasons = {
          invalid: 'challenge',
          expired: 'challenge_expired',
          unavailable: 'unavailable',
        } as const;
        return rejected(reasons[verdict.reason]);
      }
      const contact = dailyDigest(ipHashSecret, 'kontak', lead.whatsapp ?? lead.email ?? '', now);
      if (!(await withinLimit(`lead.kontak:${contact}`, contactRules))) {
        return rejected('unavailable');
      }

      await uow.mutate(systemActor('formulir-kontak'), async (scope) => {
        const id = await insertLead(scope.tx, {
          ...lead,
          ipHash,
          consentRecordedAt: now,
          consentVersion: opened.data.consent,
          createdAt: now,
          updatedAt: now,
          retainUntil: monthsLater(now, RETENTION_MONTHS),
        });
        await enqueueDeliveries(scope.tx, id, channels, now);
        scope.audit({
          action: 'lead.create',
          entity: 'lead',
          entityId: id,
          metadata: { layanan: lead.serviceCategory, notifikasi: [...channels] },
        });
      });
      return { ok: true };
    },
  };
}
