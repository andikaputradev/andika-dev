import type { Clock } from '@/server/clock';
import type { Database } from '@/server/db/database';
import type { JobLock } from '@/server/ports/job-lock';
import { expireLeases, finishRun, insertRun } from '@/server/repositories/job-repository';

export function createDatabaseJobLock(db: Database, clock: Clock): JobLock {
  return {
    acquire: async (job, leaseSeconds) => {
      const now = clock.now();
      await expireLeases(db, job, now);
      const runId = await insertRun(db, job, now, new Date(now.getTime() + leaseSeconds * 1000));
      return runId === undefined ? undefined : { runId };
    },
    finish: async ({ runId }, { status, counts, error }) => {
      await finishRun(db, runId, { status, counts, error: error ?? null }, clock.now());
    },
  };
}
