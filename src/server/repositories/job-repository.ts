import { and, desc, eq, lt, sql } from 'drizzle-orm';
import { jobRuns } from '@/server/db/schema';
import type { DbExecutor } from '@/server/db/types';

export type JobRun = typeof jobRuns.$inferSelect;

export async function expireLeases(db: DbExecutor, job: string, now: Date): Promise<number> {
  const rows = await db
    .update(jobRuns)
    .set({ status: 'failed', finishedAt: now, error: 'Sewa kunci habis sebelum job selesai' })
    .where(and(eq(jobRuns.job, job), eq(jobRuns.status, 'running'), lt(jobRuns.lockedUntil, now)))
    .returning({ id: jobRuns.id });
  return rows.length;
}

export async function insertRun(
  db: DbExecutor,
  job: string,
  now: Date,
  lockedUntil: Date,
): Promise<string | undefined> {
  const rows = await db
    .insert(jobRuns)
    .values({ job, startedAt: now, lockedUntil })
    .onConflictDoNothing()
    .returning({ id: jobRuns.id });
  return rows[0]?.id;
}

export async function finishRun(
  db: DbExecutor,
  id: string,
  outcome: {
    status: 'succeeded' | 'failed';
    counts: Record<string, unknown>;
    error: string | null;
  },
  now: Date,
): Promise<void> {
  await db
    .update(jobRuns)
    .set({ ...outcome, finishedAt: now })
    .where(and(eq(jobRuns.id, id), eq(jobRuns.status, 'running')));
}

export async function latestRuns(db: DbExecutor): Promise<JobRun[]> {
  return db
    .selectDistinctOn([jobRuns.job])
    .from(jobRuns)
    .orderBy(jobRuns.job, desc(jobRuns.startedAt));
}

export async function lastSuccessful(db: DbExecutor, job: string): Promise<JobRun | undefined> {
  const rows = await db
    .select()
    .from(jobRuns)
    .where(and(eq(jobRuns.job, job), eq(jobRuns.status, 'succeeded')))
    .orderBy(desc(jobRuns.startedAt))
    .limit(1);
  return rows[0];
}

export async function deleteRunsBefore(db: DbExecutor, cutoff: Date): Promise<number> {
  const rows = await db
    .delete(jobRuns)
    .where(and(lt(jobRuns.startedAt, cutoff), sql`${jobRuns.status} <> 'running'`))
    .returning({ id: jobRuns.id });
  return rows.length;
}
