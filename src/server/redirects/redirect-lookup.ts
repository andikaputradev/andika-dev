export interface LiveRedirect {
  toPath: string | null;
  statusCode: number;
}

export type RedirectRules = ReadonlyMap<string, LiveRedirect>;

export interface RedirectLookupOptions {
  load: () => Promise<RedirectRules>;
  report: (error: unknown) => void;
  now?: () => number;
  freshMs?: number;
  waitMs?: number;
  staleWaitMs?: number;
  pauseMs?: number;
}

export type RedirectLookup = (
  path: string,
  keepAlive: (work: Promise<unknown>) => void,
) => Promise<LiveRedirect | undefined>;

export function createRedirectLookup({
  load,
  report,
  now = Date.now,
  freshMs = 10_000,
  waitMs = 1500,
  staleWaitMs = 300,
  pauseMs = 10_000,
}: RedirectLookupOptions): RedirectLookup {
  let rules: RedirectRules | undefined;
  let refreshAt = 0;
  let waitUntil = 0;
  let loading: Promise<void> | undefined;

  async function refresh(): Promise<void> {
    try {
      rules = await load();
      refreshAt = now() + freshMs;
    } catch (error) {
      refreshAt = now() + pauseMs;
      report(error);
    } finally {
      loading = undefined;
    }
  }

  return async (path, keepAlive) => {
    if (loading === undefined && now() >= refreshAt) {
      waitUntil = now() + (rules === undefined ? waitMs : staleWaitMs);
      loading = refresh();
      keepAlive(loading);
    }
    const patience = waitUntil - now();
    if (loading !== undefined && patience > 0) {
      let timer: NodeJS.Timeout | undefined;
      const limit = new Promise<void>((resolve) => {
        timer = setTimeout(resolve, patience);
      });
      await Promise.race([loading, limit]);
      clearTimeout(timer);
    }
    return rules?.get(path);
  };
}
