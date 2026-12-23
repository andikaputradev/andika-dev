import { inArray, sql } from 'drizzle-orm';
import { searchSubmissions } from '@/server/db/schema';
import type { DbExecutor } from '@/server/db/types';

const CHUNK = 1000;

type Submission = typeof searchSubmissions.$inferSelect;

function chunksOf<Item>(items: readonly Item[]): Item[][] {
  return Array.from({ length: Math.ceil(items.length / CHUNK) }, (_, index) =>
    items.slice(index * CHUNK, (index + 1) * CHUNK),
  );
}

export async function submittedPages(db: DbExecutor): Promise<Map<string, Date | null>> {
  const rows = await db
    .select({ path: searchSubmissions.path, lastModified: searchSubmissions.lastModified })
    .from(searchSubmissions);
  return new Map(rows.map(({ path, lastModified }) => [path, lastModified]));
}

export async function recordSubmissions(db: DbExecutor, rows: readonly Submission[]) {
  for (const values of chunksOf(rows)) {
    await db
      .insert(searchSubmissions)
      .values(values)
      .onConflictDoUpdate({
        target: searchSubmissions.path,
        set: {
          lastModified: sql`excluded.last_modified`,
          submittedAt: sql`excluded.submitted_at`,
        },
      });
  }
}

export async function forgetSubmissions(db: DbExecutor, paths: readonly string[]): Promise<void> {
  for (const chunk of chunksOf(paths)) {
    await db.delete(searchSubmissions).where(inArray(searchSubmissions.path, chunk));
  }
}
