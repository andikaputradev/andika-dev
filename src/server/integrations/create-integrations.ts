import 'server-only';
import type { AppConfig } from '@/server/config';
import type { AppLogger } from '@/server/logging/logger';
import type { Integrations } from '@/server/ports/integrations';
import { createResendNotifier } from './resend';
import { createTelegramNotifier } from './telegram';
import { createTurnstileVerifier } from './turnstile';
import { unconfiguredIntegrations } from './unconfigured';

export function createIntegrations(
  config: Pick<AppConfig, 'turnstile' | 'leadEmail' | 'leadTelegram'>,
  logger: AppLogger,
): Integrations {
  const { turnstile, leadEmail, leadTelegram } = config;
  return {
    ...unconfiguredIntegrations,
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
