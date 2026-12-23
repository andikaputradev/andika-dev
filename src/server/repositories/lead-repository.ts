import {
  and,
  asc,
  desc,
  eq,
  getTableColumns,
  gte,
  ilike,
  inArray,
  isNotNull,
  lt,
  or,
  sql,
  type SQL,
} from 'drizzle-orm';
import type { LeadStatus } from '@/features/leads/model';
import { leadNotes, leads } from '@/server/db/schema';
import type { DbExecutor, WriteTx } from '@/server/db/types';
import { likePattern } from './content/lifecycle';
import { paginate, type Page, type PageRequest } from './pagination';

export type LeadRecord = typeof leads.$inferSelect;
export type LeadNoteRecord = typeof leadNotes.$inferSelect;

export interface LeadFilter {
  q: string;
  status: LeadStatus | null;
  from: Date | null;
  until: Date | null;
  utm: string;
}

export type LeadListItem = Pick<
  LeadRecord,
  'id' | 'name' | 'serviceCategory' | 'status' | 'utmSource' | 'createdAt' | 'retainUntil'
>;

function filterClause(filter: LeadFilter): SQL | undefined {
  const term = filter.q.trim();
  const utm = filter.utm.trim();
  return and(
    filter.status === null ? undefined : eq(leads.status, filter.status),
    filter.from === null ? undefined : gte(leads.createdAt, filter.from),
    filter.until === null ? undefined : lt(leads.createdAt, filter.until),
    term === '' ? undefined : ilike(leads.name, likePattern(term)),
    utm === ''
      ? undefined
      : or(
          ilike(leads.utmSource, likePattern(utm)),
          ilike(leads.utmMedium, likePattern(utm)),
          ilike(leads.utmCampaign, likePattern(utm)),
        ),
  );
}

export async function listLeads(
  db: DbExecutor,
  filter: LeadFilter,
  page: PageRequest,
): Promise<Page<LeadListItem>> {
  const where = filterClause(filter);
  return paginate(
    page,
    () => db.$count(leads, where),
    (limit, offset) =>
      db
        .select({
          id: leads.id,
          name: leads.name,
          serviceCategory: leads.serviceCategory,
          status: leads.status,
          utmSource: leads.utmSource,
          createdAt: leads.createdAt,
          retainUntil: leads.retainUntil,
        })
        .from(leads)
        .where(where)
        .orderBy(desc(leads.createdAt), desc(leads.id))
        .limit(limit)
        .offset(offset),
  );
}

export function countLeads(db: DbExecutor, filter: LeadFilter): PromiseLike<number> {
  return db.$count(leads, filterClause(filter));
}

export type LeadCursor = Pick<LeadRecord, 'id'> & { cursorAt: string };

export async function leadBatch(
  db: DbExecutor,
  filter: LeadFilter,
  after: LeadCursor | null,
  limit: number,
): Promise<(LeadRecord & LeadCursor)[]> {
  const cursor =
    after === null
      ? undefined
      : sql`(${leads.createdAt}, ${leads.id}) > (${after.cursorAt}::timestamptz, ${after.id}::uuid)`;
  return db
    .select({ ...getTableColumns(leads), cursorAt: sql<string>`${leads.createdAt}::text` })
    .from(leads)
    .where(and(filterClause(filter), cursor))
    .orderBy(asc(leads.createdAt), asc(leads.id))
    .limit(limit);
}

export async function findLead(db: DbExecutor, id: string): Promise<LeadRecord | undefined> {
  const rows = await db.select().from(leads).where(eq(leads.id, id)).limit(1);
  return rows[0];
}

export async function leadNotesOf(db: DbExecutor, leadId: string): Promise<LeadNoteRecord[]> {
  return db
    .select()
    .from(leadNotes)
    .where(eq(leadNotes.leadId, leadId))
    .orderBy(desc(leadNotes.createdAt), desc(leadNotes.id));
}

export async function insertLead(tx: WriteTx, values: typeof leads.$inferInsert): Promise<string> {
  const rows = await tx.insert(leads).values(values).returning({ id: leads.id });
  const id = rows[0]?.id;
  if (id === undefined) throw new Error('Penyimpanan lead tidak mengembalikan id');
  return id;
}

export async function clearIpHashes(tx: WriteTx, before: Date): Promise<number> {
  const rows = await tx
    .update(leads)
    .set({ ipHash: null })
    .where(and(isNotNull(leads.ipHash), lt(leads.createdAt, before)))
    .returning({ id: leads.id });
  return rows.length;
}

export async function moveLead(
  tx: WriteTx,
  id: string,
  from: LeadStatus,
  to: LeadStatus,
  now: Date,
): Promise<boolean> {
  const rows = await tx
    .update(leads)
    .set({ status: to, updatedAt: now })
    .where(and(eq(leads.id, id), eq(leads.status, from)))
    .returning({ id: leads.id });
  return rows.length > 0;
}

export async function insertLeadNote(
  tx: WriteTx,
  values: { leadId: string; note: string; createdBy: string },
): Promise<void> {
  await tx.insert(leadNotes).values(values);
}

export async function deleteLead(tx: WriteTx, id: string): Promise<boolean> {
  const rows = await tx.delete(leads).where(eq(leads.id, id)).returning({ id: leads.id });
  return rows.length > 0;
}

export async function deleteExpiredLeads(tx: WriteTx, now: Date, limit: number): Promise<number> {
  const expired = tx
    .select({ id: leads.id })
    .from(leads)
    .where(lt(leads.retainUntil, now))
    .limit(limit)
    .for('update', { skipLocked: true });
  const rows = await tx.delete(leads).where(inArray(leads.id, expired)).returning({ id: leads.id });
  return rows.length;
}

export interface LeadStats {
  byStatus: Record<LeadStatus, number>;
  byCategory: { category: string | null; total: number }[];
  bySource: { source: string; total: number }[];
  last30Days: number;
}

export async function leadStats(db: DbExecutor, now: Date): Promise<LeadStats> {
  const since = new Date(now.getTime() - 30 * 86_400_000);
  const total = sql<number>`count(*)::int`;
  const [statuses, categories, sources, recent] = await Promise.all([
    db.select({ status: leads.status, total }).from(leads).groupBy(leads.status),
    db
      .select({ category: leads.serviceCategory, total })
      .from(leads)
      .groupBy(leads.serviceCategory)
      .orderBy(desc(total)),
    db
      .select({ source: sql<string>`coalesce(${leads.utmSource}, 'langsung')`, total })
      .from(leads)
      .groupBy(sql`1`)
      .orderBy(desc(total))
      .limit(5),
    db.$count(leads, gte(leads.createdAt, since)),
  ]);
  const byStatus: Record<LeadStatus, number> = {
    new: 0,
    contacted: 0,
    quoted: 0,
    won: 0,
    lost: 0,
    spam: 0,
  };
  for (const row of statuses) byStatus[row.status] = row.total;
  return { byStatus, byCategory: categories, bySource: sources, last30Days: recent };
}
