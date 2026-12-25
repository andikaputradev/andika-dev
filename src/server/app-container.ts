import 'server-only';
import { env } from '@/config/env';
import { createAuth } from '@/server/auth/auth';
import { nextCacheInvalidator } from '@/server/cache/next-cache-invalidator';
import { systemClock } from '@/server/clock';
import { configFromEnv } from '@/server/config';
import { createContainer, type Container } from '@/server/container';
import { createDatabase } from '@/server/db/database';
import { createIntegrations } from '@/server/integrations/create-integrations';
import { createLogger } from '@/server/logging/logger';
import { createMediaStorage } from '@/server/media/create-storage';

let cached: Container | undefined;

export function getContainer(): Container {
  if (cached !== undefined) {
    return cached;
  }
  const config = configFromEnv(env);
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
  cached = createContainer({
    config,
    db,
    auth: createAuth({ db, secret: config.authSecret, baseUrl: config.authBaseUrl }),
    clock: systemClock,
    logger,
    cache: nextCacheInvalidator,
    storage: createMediaStorage(config, systemClock),
    integrations: createIntegrations(config, db, logger),
  });
  return cached;
}
