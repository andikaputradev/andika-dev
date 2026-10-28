import 'server-only';
import { env } from '@/config/env';
import { systemClock } from '@/server/clock';
import { createContainer, type Container } from '@/server/container';
import { createDatabase } from '@/server/db/database';
import { createLogger } from '@/server/logging/logger';

let cached: Container | undefined;

export function getContainer(): Container {
  if (cached !== undefined) {
    return cached;
  }
  const logger = createLogger({
    level: env.LOG_LEVEL,
    environment: env.VERCEL_ENV ?? env.NODE_ENV,
    release: env.VERCEL_GIT_COMMIT_SHA,
  });
  const { db } = createDatabase(env.DATABASE_URL, {
    onPoolError: (error) => {
      logger.error({ err: error }, 'Kesalahan pada pool database');
    },
  });
  cached = createContainer({ db, clock: systemClock, logger });
  return cached;
}
