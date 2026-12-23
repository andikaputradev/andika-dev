import 'server-only';
import type { AppConfig } from '@/server/config';
import type { Database } from '@/server/db/database';
import type { AppLogger } from '@/server/logging/logger';
import type { Integrations } from '@/server/ports/integrations';
import { createFirstPartyEventSink } from './first-party-events';
import { createResendNotifier } from './resend';
import { createTelegramNotifier } from './telegram';
import { createTurnstileVerifier } from './turnstile';
import { unconfiguredIntegrations } from './unconfigured';

export function createIntegrations(
  config: Pick<AppConfig, 'analyticsMode' | 'turnstile' | 'leadEmail' | 'leadTelegram'>,
  db: Database,
  logger: AppLogger,
): Integrations {
  const { turnstile, leadEmail, leadTelegram } = config;
  return {
    ...unconfiguredIntegrations,
    ...(config.analyticsMode === 'first-party' ? { events: createFirstPartyEventSink(db) } : {}),
    leadNotifiers: [
      ...(leadEmail === null ? [] : [createResendNotifier(leadEmail)]),
      ...(leadTelegram === null ? [] : [createTelegramNotifier(leadTelegram)]),
    ],
    ...(turnstile === null
      ? {}
      : {
          turnstile: createTurnstileVerifier(turnstile.secretKey, (codes) => {
            logger.warn({ codes }, 'Pemeriksaan Turnstile tidak dapat diselesaikan');
          }),
        }),
  };
}
