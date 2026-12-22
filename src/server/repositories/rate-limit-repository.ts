import { lt, sql } from 'drizzle-orm';
import { rateLimits } from '@/server/db/schema';
import type { DbExecutor } from '@/server/db/types';

export async function incrementWindow(
  db: DbExecutor,
  key: string,
  windowStart: Date,
): Promise<number> {
  const rows = await db
    .insert(rateLimits)
    .values({ key, windowStart, count: 1 })
    .onConflictDoUpdate({
      target: [rateLimits.key, rateLimits.windowStart],
      set: { count: sql`${rateLimits.count} + 1` },
    })
    .returning({ count: rateLimits.count });
  return rows[0]?.count ?? 1;
}

export async function deleteWindowsBefore(db: DbExecutor, cutoff: Date): Promise<number> {
  const rows = await db
    .delete(rateLimits)
    .where(lt(rateLimits.windowStart, cutoff))
    .returning({ key: rateLimits.key });
  return rows.length;
}
