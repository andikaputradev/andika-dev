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
  pauseMs = 10_000,
}: RedirectLookupOptions): RedirectLookup {
  let rules: RedirectRules | undefined;
  let refreshAt = 0;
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
    if (now() >= refreshAt) {
      loading ??= refresh();
      keepAlive(loading);
    }
    if (rules === undefined && loading !== undefined) {
      let timer: NodeJS.Timeout | undefined;
      const limit = new Promise<void>((resolve) => {
        timer = setTimeout(resolve, waitMs);
      });
      await Promise.race([loading, limit]);
      clearTimeout(timer);
    }
    return rules?.get(path);
  };
}
