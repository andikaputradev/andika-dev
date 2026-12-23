import { and, desc, eq, gte, inArray, lt, type SQL } from 'drizzle-orm';
import type { Actor } from '@/server/actor';
import { auditLogs } from '@/server/db/schema';
import type { DbExecutor, WriteTx } from '@/server/db/types';
import { paginate, type Page, type PageRequest } from './pagination';

export interface AuditEntry {
  action: string;
  entity: string;
  entityId?: string | null;
  metadata?: Record<string, unknown>;
}

export type AuditRecord = typeof auditLogs.$inferSelect;

export async function insertAuditEntries(
  tx: WriteTx,
  actor: Actor,
  entries: readonly AuditEntry[],
): Promise<void> {
  await tx.insert(auditLogs).values(
    entries.map((entry) => ({
      actorId: actor.id,
      action: entry.action,
      entity: entry.entity,
      entityId: entry.entityId ?? null,
      metadata: entry.metadata ?? {},
      ipHash: actor.ipHash,
    })),
  );
}

export interface AuditFilter {
  action?: string | undefined;
  entity?: string | undefined;
  entityId?: string | undefined;
  from?: Date | undefined;
  until?: Date | undefined;
}

export async function listAudit(
  db: DbExecutor,
  filter: AuditFilter,
  page: PageRequest,
): Promise<Page<AuditRecord>> {
  const conditions: (SQL | undefined)[] = [
    filter.action === undefined ? undefined : eq(auditLogs.action, filter.action),
    filter.entity === undefined ? undefined : eq(auditLogs.entity, filter.entity),
    filter.entityId === undefined ? undefined : eq(auditLogs.entityId, filter.entityId),
    filter.from === undefined ? undefined : gte(auditLogs.createdAt, filter.from),
    filter.until === undefined ? undefined : lt(auditLogs.createdAt, filter.until),
  ];
  const where = and(...conditions);
  return paginate(
    page,
    () => db.$count(auditLogs, where),
    (limit, offset) =>
      db
        .select()
        .from(auditLogs)
        .where(where)
        .orderBy(desc(auditLogs.createdAt), desc(auditLogs.id))
        .limit(limit)
        .offset(offset),
  );
}

export async function latestSubjects(
  db: DbExecutor,
  actions: readonly string[],
  limit: number,
): Promise<ReadonlyMap<string, Date>> {
  const rows = await db
    .select({ id: auditLogs.entityId, at: auditLogs.createdAt })
    .from(auditLogs)
    .where(inArray(auditLogs.action, [...actions]))
    .orderBy(desc(auditLogs.createdAt), desc(auditLogs.id))
    .limit(limit);
  const latest = new Map<string, Date>();
  for (const { id, at } of rows) {
    if (id !== null && !latest.has(id)) latest.set(id, at);
  }
  return latest;
}

export async function auditFacets(
  db: DbExecutor,
): Promise<{ actions: string[]; entities: string[] }> {
  const rows = await db
    .selectDistinct({ action: auditLogs.action, entity: auditLogs.entity })
    .from(auditLogs);
  return {
    actions: [...new Set(rows.map((row) => row.action))].sort(),
    entities: [...new Set(rows.map((row) => row.entity))].sort(),
  };
}
