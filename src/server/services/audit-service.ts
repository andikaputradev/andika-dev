import type { Database } from '@/server/db/database';
import {
  auditFacets,
  listAudit,
  type AuditFilter,
  type AuditRecord,
} from '@/server/repositories/audit-repository';
import type { Page, PageRequest } from '@/server/repositories/pagination';

export function createAuditService(db: Database) {
  return {
    list: (filter: AuditFilter, page: PageRequest): Promise<Page<AuditRecord>> =>
      listAudit(db, filter, page),
    facets: () => auditFacets(db),
  };
}
