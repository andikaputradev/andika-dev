import 'server-only';
import { env } from '@/config/env';
import { createDatabase } from '@/server/db/database';
import { describeError } from '@/server/logging/describe-error';
import { createLogger } from '@/server/logging/logger';
import { publicRedirects } from '@/server/repositories/redirect-repository';
import { createRedirectLookup, type RedirectLookup } from './redirect-lookup';

let lookup: RedirectLookup | undefined;

function openLookup(): RedirectLookup {
  const logger = createLogger({
    level: env.LOG_LEVEL,
    environment: env.VERCEL_ENV ?? env.NODE_ENV,
    release: env.VERCEL_GIT_COMMIT_SHA,
  });
  const report = (error: unknown) => {
    logger.error(describeError(error), 'Peta redirect tidak dapat dimuat');
  };
  const { db } = createDatabase(env.DATABASE_URL, { max: 1, onPoolError: report });
  return createRedirectLookup({
    report,
    load: async () =>
      new Map((await publicRedirects(db)).map(({ fromPath, ...rule }) => [fromPath, rule])),
  });
}

export const findLiveRedirect: RedirectLookup = (path, keepAlive) => {
  if (env.SITE_STAGE === 'coming-soon') return Promise.resolve(undefined);
  lookup ??= openLookup();
  return lookup(path, keepAlive);
};
