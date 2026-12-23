import 'server-only';
import { AsyncLocalStorage } from 'node:async_hooks';
import type { Actor } from '@/server/actor';
import type { Database } from '@/server/db/database';
import type { WriteTx } from '@/server/db/types';
import type { CacheInvalidator } from '@/server/ports/cache-invalidator';
import { insertAuditEntries, type AuditEntry } from '@/server/repositories/audit-repository';

export interface MutationScope {
  tx: WriteTx;
  actor: Actor;
  audit: (entry: AuditEntry) => void;
  invalidate: (...tags: string[]) => void;
}

export interface UnitOfWork {
  read: Database;
  mutate: <T>(actor: Actor, work: (scope: MutationScope) => Promise<T>) => Promise<T>;
}

const auditCounter = new AsyncLocalStorage<{ entries: number }>();

export async function withAuditCount<T>(
  work: () => Promise<T>,
): Promise<{ result: T; entries: number }> {
  const store = { entries: 0 };
  const result = await auditCounter.run(store, work);
  return { result, entries: store.entries };
}

export class MissingAuditError extends Error {
  constructor() {
    super('Mutasi tanpa entri audit ditolak');
    this.name = 'MissingAuditError';
  }
}

export function createUnitOfWork(db: Database, cache: CacheInvalidator): UnitOfWork {
  return {
    read: db,
    mutate: async (actor, work) => {
      const tags = new Set<string>();
      const entries: AuditEntry[] = [];
      const result = await db.transaction(async (tx) => {
        const value = await work({
          tx: tx as unknown as WriteTx,
          actor,
          audit: (entry) => {
            entries.push(entry);
          },
          invalidate: (...names) => {
            for (const name of names) tags.add(name);
          },
        });
        if (entries.length === 0) {
          throw new MissingAuditError();
        }
        await insertAuditEntries(tx as unknown as WriteTx, actor, entries);
        return value;
      });
      const store = auditCounter.getStore();
      if (store !== undefined) {
        store.entries += entries.length;
      }
      if (tags.size > 0) {
        cache.invalidate([...tags]);
      }
      return result;
    },
  };
}
