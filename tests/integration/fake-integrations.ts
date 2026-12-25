import type { PublicEvent } from '../../src/server/ports/event-sink';
import type { Integrations } from '../../src/server/ports/integrations';
import type {
  DeliveryResult,
  LeadNotice,
  LeadNotifier,
} from '../../src/server/ports/lead-notifier';

export function createFakeIntegrations() {
  const notices: { channel: LeadNotifier['channel']; notice: LeadNotice }[] = [];
  const submitted: string[][] = [];
  const events: PublicEvent[] = [];
  const usedTokens = new Set<string>();
  const outcome: { delivery: DeliveryResult } = { delivery: { ok: true } };

  const notifier = (channel: LeadNotifier['channel']): LeadNotifier => ({
    channel,
    notify: (notice) => {
      if (outcome.delivery.ok) notices.push({ channel, notice });
      return Promise.resolve(outcome.delivery);
    },
  });

  const integrations: Integrations = {
    leadNotifiers: [notifier('email'), notifier('telegram')],
    searchNotifier: {
      active: true,
      notify: (urls) => {
        if (outcome.delivery.ok) submitted.push([...urls]);
        return Promise.resolve(outcome.delivery);
      },
    },
    turnstile: {
      verify: ({ token }) => {
        if (!token.startsWith('lolos')) return Promise.resolve({ ok: false, reason: 'invalid' });
        if (usedTokens.has(token)) return Promise.resolve({ ok: false, reason: 'expired' });
        usedTokens.add(token);
        return Promise.resolve({ ok: true });
      },
    },
    events: {
      active: true,
      record: (_day, event) => {
        events.push(event);
        return Promise.resolve();
      },
      recordVitals: () => Promise.resolve(),
    },
  };
  return { integrations, notices, submitted, events, outcome };
}
