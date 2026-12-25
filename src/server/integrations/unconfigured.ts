import type { Integrations } from '@/server/ports/integrations';

export const unconfiguredIntegrations: Integrations = {
  leadNotifiers: [],
  searchNotifier: {
    active: false,
    notify: () =>
      Promise.resolve({ ok: false, retryable: false, reason: 'pemberitahuan belum dikonfigurasi' }),
  },
  turnstile: { verify: () => Promise.resolve({ ok: false, reason: 'unavailable' }) },
  events: {
    active: false,
    record: () => Promise.resolve(),
    recordVitals: () => Promise.resolve(),
  },
};
