import type { Clock } from '@/server/clock';
import type { Database } from '@/server/db/database';
import { RateLimitedError } from '@/server/errors';
import type { RateLimiter } from '@/server/ports/rate-limiter';
import { incrementWindow } from '@/server/repositories/rate-limit-repository';

export function windowStartFor(now: Date, windowSeconds: number): Date {
  const size = windowSeconds * 1000;
  return new Date(Math.floor(now.getTime() / size) * size);
}

export function createDatabaseRateLimiter(db: Database, clock: Clock): RateLimiter {
  return {
    consume: async (key, rules) => {
      const now = clock.now();
      for (const { limit, windowSeconds } of rules) {
        const windowStart = windowStartFor(now, windowSeconds);
        const count = await incrementWindow(db, `${key}:${windowSeconds}`, windowStart);
        if (count > limit) {
          const resetAt = windowStart.getTime() + windowSeconds * 1000;
          throw new RateLimitedError(Math.max(1, Math.ceil((resetAt - now.getTime()) / 1000)));
        }
      }
    },
  };
}
