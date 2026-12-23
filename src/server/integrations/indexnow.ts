import 'server-only';
import type { SearchNotifier } from '@/server/ports/search-notifier';
import { isTransientStatus, postJson } from './http';

const ENDPOINT = 'https://api.indexnow.org/indexnow';
const TIMEOUT_MS = 10_000;

export function createIndexNowNotifier(options: { key: string; siteUrl: string }): SearchNotifier {
  const { origin, host } = new URL(options.siteUrl);
  return {
    active: true,
    notify: async (urls) => {
      const outcome = await postJson({
        url: ENDPOINT,
        body: {
          host,
          key: options.key,
          keyLocation: `${origin}/${options.key}.txt`,
          urlList: urls,
        },
        timeoutMs: TIMEOUT_MS,
      });
      if (!outcome.reached) {
        return { ok: false, retryable: true, reason: `indexnow: ${outcome.reason}` };
      }
      const { status } = outcome;
      return status === 200 || status === 202
        ? { ok: true }
        : { ok: false, retryable: isTransientStatus(status), reason: `indexnow: http-${status}` };
    },
  };
}
