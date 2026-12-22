import {
  and,
  asc,
  count,
  desc,
  eq,
  gt,
  ilike,
  inArray,
  isNotNull,
  isNull,
  lt,
  notExists,
  or,
  sql,
  type SQL,
} from 'drizzle-orm';
import type { MediaKind } from '@/lib/media/limits';
import { media, mediaUploadIntents, mediaUsages } from '@/server/db/schema';
import type { MediaRef } from '@/features/content/rules';
import type { MediaSort } from '@/features/media/model';
import type { DbExecutor, WriteTx } from '@/server/db/types';
import { likePattern } from './content/lifecycle';
import { paginate, type Page, type PageRequest } from './pagination';

export type MediaRecord = typeof media.$inferSelect;
export type NewMedia = typeof media.$inferInsert;
export type IntentRecord = typeof mediaUploadIntents.$inferSelect;
export type NewIntent = typeof mediaUploadIntents.$inferInsert;

export interface MediaUsage {
  entityType: string;
  entityId: string;
  field: string;
}

export interface MediaListQuery extends PageRequest {
  q: string;
  kind: MediaKind | null;
  usage: 'used' | 'unused' | null;
  missingAlt: boolean;
  trash: boolean;
  sort: MediaSort;
}

export type MediaListItem = MediaRecord & { usageCount: number };

const usageCount = sql<number>`(select count(*)::int from ${mediaUsages} where ${mediaUsages.mediaId} = ${media.id})`;

function mediaOrder(sort: MediaListQuery['sort']): SQL {
  switch (sort) {
    case 'newest':
      return desc(media.createdAt);
    case 'oldest':
      return asc(media.createdAt);
    case 'name':
      return asc(sql`lower(${media.displayName})`);
    case 'size':
      return desc(media.bytes);
  }
}

export async function listMedia(
  db: DbExecutor,
  query: MediaListQuery,
): Promise<Page<MediaListItem>> {
  const term = query.q.trim();
  const usedBy = db
    .select({ one: sql`1` })
    .from(mediaUsages)
    .where(eq(mediaUsages.mediaId, media.id));
  const where = and(
    query.trash ? isNotNull(media.deletedAt) : isNull(media.deletedAt),
    query.kind === null ? undefined : eq(media.resourceType, query.kind),
    query.usage === 'unused' ? notExists(usedBy) : undefined,
    query.usage === 'used' ? sql`exists ${usedBy}` : undefined,
    query.missingAlt ? sql`btrim(coalesce(${media.altText}, '')) = ''` : undefined,
    term === ''
      ? undefined
      : or(ilike(media.displayName, likePattern(term)), ilike(media.altText, likePattern(term))),
  );
  return paginate(
    query,
    () => db.$count(media, where),
    (limit, offset) =>
      db
        .select({ record: media, usageCount })
        .from(media)
        .where(where)
        .orderBy(mediaOrder(query.sort), desc(media.id))
        .limit(limit)
        .offset(offset)
        .then((rows) => rows.map((row) => ({ ...row.record, usageCount: row.usageCount }))),
  );
}

export async function findMedia(db: DbExecutor, id: string): Promise<MediaRecord | undefined> {
  const rows = await db.select().from(media).where(eq(media.id, id)).limit(1);
  return rows[0];
}

export async function lockMedia(tx: WriteTx, id: string): Promise<MediaRecord | undefined> {
  const rows = await tx.select().from(media).where(eq(media.id, id)).limit(1).for('update');
  return rows[0];
}

export async function findMediaByIds(
  db: DbExecutor,
  ids: readonly string[],
): Promise<MediaRecord[]> {
  if (ids.length === 0) return [];
  return db
    .select()
    .from(media)
    .where(inArray(media.id, [...ids]));
}

export async function insertMedia(tx: WriteTx, values: NewMedia): Promise<MediaRecord> {
  const rows = await tx.insert(media).values(values).returning();
  const row = rows[0];
  if (row === undefined) throw new Error('Penyisipan media tidak mengembalikan baris');
  return row;
}

export type MediaPatch = Partial<
  Pick<
    MediaRecord,
    | 'altText'
    | 'caption'
    | 'credit'
    | 'isDecorative'
    | 'displayName'
    | 'deletedAt'
    | 'purgeFailedAt'
    | 'purgeAttempts'
    | 'blurDataUrl'
  >
>;

export async function updateMedia(
  tx: WriteTx,
  id: string,
  version: number,
  patch: MediaPatch,
  now: Date,
): Promise<MediaRecord | undefined> {
  const rows = await tx
    .update(media)
    .set({ ...patch, updatedAt: now, version: sql`${media.version} + 1` })
    .where(and(eq(media.id, id), eq(media.version, version)))
    .returning();
  return rows[0];
}

export async function deleteMediaRow(tx: WriteTx, id: string): Promise<void> {
  await tx.delete(media).where(eq(media.id, id));
}

export async function usagesOf(db: DbExecutor, mediaId: string): Promise<MediaUsage[]> {
  return db
    .select({
      entityType: mediaUsages.entityType,
      entityId: mediaUsages.entityId,
      field: mediaUsages.field,
    })
    .from(mediaUsages)
    .where(eq(mediaUsages.mediaId, mediaId))
    .orderBy(asc(mediaUsages.entityType), asc(mediaUsages.entityId));
}

export async function replaceUsages(
  tx: WriteTx,
  entityType: string,
  entityId: string,
  refs: readonly MediaRef[],
): Promise<void> {
  await tx
    .delete(mediaUsages)
    .where(and(eq(mediaUsages.entityType, entityType), eq(mediaUsages.entityId, entityId)));
  const unique = new Map(refs.map((ref) => [`${ref.mediaId}:${ref.field}`, ref]));
  if (unique.size > 0) {
    await tx
      .insert(mediaUsages)
      .values([...unique.values()].map((ref) => ({ entityType, entityId, ...ref })));
  }
}

export async function lockUsableImages(
  tx: WriteTx,
  ids: readonly string[],
): Promise<Map<string, MediaRecord>> {
  if (ids.length === 0) return new Map();
  const rows = await tx
    .select()
    .from(media)
    .where(
      and(inArray(media.id, [...ids]), isNull(media.deletedAt), eq(media.resourceType, 'image')),
    )
    .for('share');
  return new Map(rows.map((row) => [row.id, row]));
}

export async function insertIntent(tx: WriteTx, values: NewIntent): Promise<IntentRecord> {
  const rows = await tx.insert(mediaUploadIntents).values(values).returning();
  const row = rows[0];
  if (row === undefined) throw new Error('Penyisipan niat unggah tidak mengembalikan baris');
  return row;
}

export async function findIntent(db: DbExecutor, id: string): Promise<IntentRecord | undefined> {
  const rows = await db
    .select()
    .from(mediaUploadIntents)
    .where(eq(mediaUploadIntents.id, id))
    .limit(1);
  return rows[0];
}

export async function settleIntent(
  tx: WriteTx,
  id: string,
  status: 'consumed' | 'failed' | 'orphaned',
  now: Date,
): Promise<boolean> {
  const rows = await tx
    .update(mediaUploadIntents)
    .set({ status, consumedAt: status === 'consumed' ? now : null })
    .where(
      and(
        eq(mediaUploadIntents.id, id),
        inArray(mediaUploadIntents.status, ['issued', 'orphaned']),
      ),
    )
    .returning({ id: mediaUploadIntents.id });
  return rows.length > 0;
}

export async function staleIntents(
  db: DbExecutor,
  cutoff: Date,
  limit: number,
): Promise<IntentRecord[]> {
  return db
    .select()
    .from(mediaUploadIntents)
    .where(
      and(
        inArray(mediaUploadIntents.status, ['issued', 'orphaned', 'failed']),
        lt(mediaUploadIntents.expiresAt, cutoff),
      ),
    )
    .orderBy(asc(mediaUploadIntents.expiresAt))
    .limit(limit);
}

export async function deleteIntents(tx: WriteTx, ids: readonly string[]): Promise<number> {
  if (ids.length === 0) return 0;
  const rows = await tx
    .delete(mediaUploadIntents)
    .where(inArray(mediaUploadIntents.id, [...ids]))
    .returning({ id: mediaUploadIntents.id });
  return rows.length;
}

export async function deleteConsumedIntentsBefore(tx: WriteTx, cutoff: Date): Promise<number> {
  const rows = await tx
    .delete(mediaUploadIntents)
    .where(and(eq(mediaUploadIntents.status, 'consumed'), lt(mediaUploadIntents.expiresAt, cutoff)))
    .returning({ id: mediaUploadIntents.id });
  return rows.length;
}

export async function purgeCandidates(
  db: DbExecutor,
  deletedBefore: Date,
  now: Date,
  limit: number,
): Promise<MediaRecord[]> {
  return db
    .select()
    .from(media)
    .where(
      and(
        lt(media.deletedAt, deletedBefore),
        or(
          isNull(media.purgeFailedAt),
          sql`${media.purgeFailedAt} + interval '1 hour' * power(2, least(${media.purgeAttempts}, 7)) < ${now.toISOString()}::timestamptz`,
        ),
        notExists(
          db
            .select({ one: sql`1` })
            .from(mediaUsages)
            .where(eq(mediaUsages.mediaId, media.id)),
        ),
      ),
    )
    .orderBy(asc(media.deletedAt))
    .limit(limit);
}

export interface ReconcileRow {
  id: string;
  publicId: string;
  kind: MediaKind;
}

export async function mediaAfter(
  db: DbExecutor,
  prefix: string,
  afterId: string | null,
  limit: number,
): Promise<ReconcileRow[]> {
  return db
    .select({ id: media.id, publicId: media.publicId, kind: media.resourceType })
    .from(media)
    .where(
      and(
        sql`starts_with(${media.publicId}, ${prefix})`,
        afterId === null ? undefined : gt(media.id, afterId),
      ),
    )
    .orderBy(asc(media.id))
    .limit(limit);
}

export async function intentPublicIds(
  db: DbExecutor,
  publicIds: readonly string[],
): Promise<Set<string>> {
  if (publicIds.length === 0) return new Set();
  const rows = await db
    .select({ publicId: mediaUploadIntents.publicId })
    .from(mediaUploadIntents)
    .where(inArray(mediaUploadIntents.publicId, [...publicIds]));
  return new Set(rows.map((row) => row.publicId));
}

export async function mediaTotals(
  db: DbExecutor,
): Promise<{ active: number; trashed: number; purgeFailed: number; bytes: number }> {
  const rows = await db
    .select({
      active: sql<number>`count(*) filter (where ${media.deletedAt} is null)::int`,
      trashed: sql<number>`count(*) filter (where ${media.deletedAt} is not null)::int`,
      purgeFailed: sql<number>`count(*) filter (where ${media.purgeFailedAt} is not null)::int`,
      bytes: sql<string>`coalesce(sum(${media.bytes}), 0)::text`,
      total: count(),
    })
    .from(media);
  const row = rows[0];
  return {
    active: row?.active ?? 0,
    trashed: row?.trashed ?? 0,
    purgeFailed: row?.purgeFailed ?? 0,
    bytes: Number(row?.bytes ?? 0),
  };
}

export async function mediaByPublicIds(
  db: DbExecutor,
  publicIds: readonly string[],
): Promise<Set<string>> {
  if (publicIds.length === 0) return new Set();
  const rows = await db
    .select({ publicId: media.publicId })
    .from(media)
    .where(inArray(media.publicId, [...publicIds]));
  return new Set(rows.map((row) => row.publicId));
}

export async function recordPurgeFailure(tx: WriteTx, id: string, now: Date): Promise<void> {
  await tx
    .update(media)
    .set({ purgeFailedAt: now, purgeAttempts: sql`${media.purgeAttempts} + 1` })
    .where(eq(media.id, id));
}
