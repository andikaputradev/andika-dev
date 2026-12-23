import { and, desc, eq, inArray } from 'drizzle-orm';
import { contentRevisions } from '@/server/db/schema';
import type { DbExecutor, WriteTx } from '@/server/db/types';

export interface RevisionSummary {
  id: string;
  version: number;
  createdBy: string;
  createdAt: Date;
}

export interface RevisionKey {
  entityType: string;
  entityId: string;
}

function matches({ entityType, entityId }: RevisionKey) {
  return and(eq(contentRevisions.entityType, entityType), eq(contentRevisions.entityId, entityId));
}

export async function insertRevision(
  tx: WriteTx,
  key: RevisionKey,
  revision: {
    version: number;
    snapshot: Record<string, unknown>;
    createdBy: string;
    createdAt: Date;
  },
  keep: number | null,
): Promise<void> {
  await tx.insert(contentRevisions).values({ ...key, ...revision });
  if (keep === null) return;
  const stale = await tx
    .select({ id: contentRevisions.id })
    .from(contentRevisions)
    .where(matches(key))
    .orderBy(desc(contentRevisions.version), desc(contentRevisions.createdAt))
    .offset(keep);
  if (stale.length > 0) {
    await tx.delete(contentRevisions).where(
      inArray(
        contentRevisions.id,
        stale.map((row) => row.id),
      ),
    );
  }
}

export async function hasRevisions(db: DbExecutor, key: RevisionKey): Promise<boolean> {
  const rows = await db
    .select({ id: contentRevisions.id })
    .from(contentRevisions)
    .where(matches(key))
    .limit(1);
  return rows.length > 0;
}

export async function listRevisions(db: DbExecutor, key: RevisionKey): Promise<RevisionSummary[]> {
  return db
    .select({
      id: contentRevisions.id,
      version: contentRevisions.version,
      createdBy: contentRevisions.createdBy,
      createdAt: contentRevisions.createdAt,
    })
    .from(contentRevisions)
    .where(matches(key))
    .orderBy(desc(contentRevisions.version), desc(contentRevisions.createdAt));
}

export async function findRevision(
  db: DbExecutor,
  key: RevisionKey,
  id: string,
): Promise<{ version: number; snapshot: Record<string, unknown> } | undefined> {
  const rows = await db
    .select({ version: contentRevisions.version, snapshot: contentRevisions.snapshot })
    .from(contentRevisions)
    .where(and(matches(key), eq(contentRevisions.id, id)))
    .limit(1);
  return rows[0];
}

export async function deleteRevisions(tx: WriteTx, key: RevisionKey): Promise<void> {
  await tx.delete(contentRevisions).where(matches(key));
}
