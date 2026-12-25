import 'server-only';
import type { AppConfig } from '@/server/config';
import type { Database } from '@/server/db/database';
import type { AppLogger } from '@/server/logging/logger';
import type { Integrations } from '@/server/ports/integrations';
import { createFirstPartyEventSink } from './first-party-events';
import { createIndexNowNotifier } from './indexnow';
import { createResendNotifier } from './resend';
import { createTelegramNotifier } from './telegram';
import { createTurnstileVerifier } from './turnstile';
import { unconfiguredIntegrations } from './unconfigured';

export function createIntegrations(
  config: Pick<
    AppConfig,
    'analyticsMode' | 'turnstile' | 'leadEmail' | 'leadTelegram' | 'indexNowKey' | 'siteUrl'
  >,
  db: Database,
  logger: AppLogger,
): Integrations {
  const { turnstile, leadEmail, leadTelegram, indexNowKey, siteUrl } = config;
  return {
    ...unconfiguredIntegrations,
    ...(config.analyticsMode === 'first-party' ? { events: createFirstPartyEventSink(db) } : {}),
    ...(indexNowKey === null
      ? {}
      : { searchNotifier: createIndexNowNotifier({ key: indexNowKey, siteUrl }) }),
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
