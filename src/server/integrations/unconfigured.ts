import type { Integrations } from '@/server/ports/integrations';

export const unconfiguredIntegrations: Integrations = {
  leadNotifiers: [],
  searchNotifier: {
    notify: () =>
      Promise.resolve({ ok: false, retryable: false, reason: 'pemberitahuan belum dikonfigurasi' }),
  },
  turnstile: { verify: () => Promise.resolve({ ok: false, reason: 'unavailable' }) },
  events: { record: () => Promise.resolve({ recorded: false }) },
};
