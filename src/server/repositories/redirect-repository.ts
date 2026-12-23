import { and, asc, desc, eq, ilike, inArray, or, sql } from 'drizzle-orm';
import type { RedirectCode } from '@/features/redirects/domain';
import { redirects } from '@/server/db/schema';
import type { DbExecutor, WriteTx } from '@/server/db/types';
import { likePattern } from './content/lifecycle';
import { paginate, type Page, type PageRequest } from './pagination';

export type RedirectRecord = typeof redirects.$inferSelect;
type RedirectSource = RedirectRecord['source'];

export interface RedirectListQuery extends PageRequest {
  q: string;
  source: RedirectSource | null;
  sort: 'updated' | 'from';
  direction: 'asc' | 'desc';
}

export async function listRedirects(
  db: DbExecutor,
  query: RedirectListQuery,
): Promise<Page<RedirectRecord>> {
  const term = query.q.trim();
  const where = and(
    query.source === null ? undefined : eq(redirects.source, query.source),
    term === ''
      ? undefined
      : or(
          ilike(redirects.fromPath, likePattern(term)),
          ilike(redirects.toPath, likePattern(term)),
        ),
  );
  const column = query.sort === 'from' ? redirects.fromPath : redirects.updatedAt;
  const order = query.direction === 'asc' ? asc(column) : desc(column);
  return paginate(
    query,
    () => db.$count(redirects, where),
    (limit, offset) =>
      db
        .select()
        .from(redirects)
        .where(where)
        .orderBy(order, desc(redirects.id))
        .limit(limit)
        .offset(offset),
  );
}

export async function redirectMap(db: DbExecutor): Promise<Map<string, string | null>> {
  const rows = await db.select({ from: redirects.fromPath, to: redirects.toPath }).from(redirects);
  return new Map(rows.map((row) => [row.from, row.to]));
}

/** @public Kontrak baca Fase 4, lihat docs/phase3/handoff.md */
export async function publicRedirects(
  db: DbExecutor,
): Promise<Pick<RedirectRecord, 'fromPath' | 'toPath' | 'statusCode'>[]> {
  return db
    .select({
      fromPath: redirects.fromPath,
      toPath: redirects.toPath,
      statusCode: redirects.statusCode,
    })
    .from(redirects)
    .orderBy(redirects.fromPath);
}

export async function findRedirect(
  db: DbExecutor,
  id: string,
): Promise<RedirectRecord | undefined> {
  const rows = await db.select().from(redirects).where(eq(redirects.id, id)).limit(1);
  return rows[0];
}

export interface RedirectValues {
  fromPath: string;
  toPath: string | null;
  statusCode: RedirectCode;
  source: RedirectSource;
  createdBy: string;
}

export async function insertRedirects(
  tx: WriteTx,
  values: readonly RedirectValues[],
): Promise<RedirectRecord[]> {
  if (values.length === 0) return [];
  return tx
    .insert(redirects)
    .values([...values])
    .returning();
}

export async function upsertRedirect(tx: WriteTx, values: RedirectValues): Promise<void> {
  await tx
    .insert(redirects)
    .values(values)
    .onConflictDoUpdate({
      target: redirects.fromPath,
      set: {
        toPath: values.toPath,
        statusCode: values.statusCode,
        source: values.source,
        version: sql`${redirects.version} + 1`,
        updatedAt: sql`now()`,
      },
    });
}

export async function updateRedirect(
  tx: WriteTx,
  id: string,
  version: number,
  values: Pick<RedirectValues, 'fromPath' | 'toPath' | 'statusCode'>,
  now: Date,
): Promise<RedirectRecord | undefined> {
  const rows = await tx
    .update(redirects)
    .set({ ...values, updatedAt: now, version: sql`${redirects.version} + 1` })
    .where(and(eq(redirects.id, id), eq(redirects.version, version)))
    .returning();
  return rows[0];
}

export async function deleteRedirects(
  tx: WriteTx,
  ids: readonly string[],
): Promise<RedirectRecord[]> {
  if (ids.length === 0) return [];
  return tx
    .delete(redirects)
    .where(inArray(redirects.id, [...ids]))
    .returning();
}

export async function deleteRedirectFrom(tx: WriteTx, fromPath: string): Promise<boolean> {
  const rows = await tx
    .delete(redirects)
    .where(eq(redirects.fromPath, fromPath))
    .returning({ id: redirects.id });
  return rows.length > 0;
}

export async function retargetRedirects(
  tx: WriteTx,
  from: string,
  to: string | null,
  now: Date,
): Promise<number> {
  const rows = await tx
    .update(redirects)
    .set({
      toPath: to,
      ...(to === null ? { statusCode: 410 } : {}),
      updatedAt: now,
      version: sql`${redirects.version} + 1`,
    })
    .where(eq(redirects.toPath, from))
    .returning({ id: redirects.id });
  return rows.length;
}

export async function lockRedirects(tx: WriteTx): Promise<void> {
  await tx.execute(sql`select pg_advisory_xact_lock(hashtext('andikadev:redirects'))`);
}
