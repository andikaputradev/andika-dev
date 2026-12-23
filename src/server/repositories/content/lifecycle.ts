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
  lte,
  ne,
  or,
  sql,
  type SQL,
} from 'drizzle-orm';
import { unionAll, type AnyPgColumn, type PgTable } from 'drizzle-orm/pg-core';
import { entityInfo, type ContentStatus, type ListSort } from '@/features/content/entities';
import { contentEntities, type ContentEntity } from '@/lib/routes';
import {
  articles,
  faqs,
  pages,
  portfolioProjects,
  products,
  servicePackages,
  services,
  testimonials,
} from '@/server/db/schema';
import type { DbExecutor, WriteTx } from '@/server/db/types';
import { paginate, type Page, type PageRequest } from '@/server/repositories/pagination';

interface EntityTable {
  table: PgTable;
  title: AnyPgColumn;
  slug: AnyPgColumn | null;
  body: AnyPgColumn | null;
  note: AnyPgColumn | null;
}

const tables: Record<ContentEntity, EntityTable> = {
  service: {
    table: services,
    title: services.name,
    slug: services.slug,
    body: services.bodyJson,
    note: services.category,
  },
  product: {
    table: products,
    title: products.name,
    slug: products.slug,
    body: products.bodyJson,
    note: null,
  },
  project: {
    table: portfolioProjects,
    title: portfolioProjects.title,
    slug: portfolioProjects.slug,
    body: null,
    note: portfolioProjects.categoryLabel,
  },
  article: {
    table: articles,
    title: articles.title,
    slug: articles.slug,
    body: articles.bodyJson,
    note: articles.cluster,
  },
  testimonial: {
    table: testimonials,
    title: testimonials.authorName,
    slug: null,
    body: null,
    note: testimonials.authorOrganization,
  },
  faq: {
    table: faqs,
    title: faqs.question,
    slug: faqs.slug,
    body: faqs.answerJson,
    note: faqs.groupLabel,
  },
  page: {
    table: pages,
    title: pages.title,
    slug: pages.slug,
    body: pages.bodyJson,
    note: pages.kind,
  },
};

type LifecycleTable = typeof products;

function tableOf(entity: ContentEntity): LifecycleTable {
  return tables[entity].table as unknown as LifecycleTable;
}

function titleOf(entity: ContentEntity): SQL<string> {
  return sql<string>`${tables[entity].title}`;
}

function slugOf(entity: ContentEntity): SQL<string | null> {
  const { slug } = tables[entity];
  return slug === null ? sql<string | null>`null::text` : sql<string | null>`${slug}`;
}

export interface RecordMeta {
  id: string;
  title: string;
  slug: string | null;
  status: ContentStatus;
  publishedAt: Date | null;
  version: number;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
}

function metaColumns(entity: ContentEntity) {
  const table = tableOf(entity);
  return {
    id: table.id,
    title: titleOf(entity),
    slug: slugOf(entity),
    status: table.status,
    publishedAt: table.publishedAt,
    version: table.version,
    createdAt: table.createdAt,
    updatedAt: table.updatedAt,
    deletedAt: table.deletedAt,
  };
}

export function visibleNow(entity: ContentEntity, now: Date): SQL | undefined {
  const table = tableOf(entity);
  return and(
    isNull(table.deletedAt),
    inArray(table.status, ['scheduled', 'published']),
    lte(table.publishedAt, now),
  );
}

export interface VisibleQuery extends PageRequest {
  now: Date;
  where?: SQL | undefined;
}

export type VisibleItem = Pick<RecordMeta, 'id' | 'title' | 'slug' | 'version' | 'updatedAt'> & {
  publishedAt: Date;
};

const visibleOrder = (entity: ContentEntity): SQL[] => {
  const table = tableOf(entity);
  return entityInfo[entity].ordered
    ? [asc(table.sortOrder), desc(table.publishedAt), desc(table.id)]
    : [desc(table.publishedAt), desc(table.id)];
};

export function lastChanged(entity: ContentEntity): SQL<Date> {
  const table = tableOf(entity);
  return sql<Date>`greatest(${table.updatedAt}, ${table.publishedAt})`.mapWith(table.updatedAt);
}

function visibleColumns(entity: ContentEntity) {
  const table = tableOf(entity);
  return {
    id: table.id,
    title: titleOf(entity),
    slug: slugOf(entity),
    version: table.version,
    updatedAt: lastChanged(entity),
    publishedAt: sql<Date>`${table.publishedAt}`.mapWith(table.publishedAt),
  };
}

export async function visiblePage(
  db: DbExecutor,
  entity: ContentEntity,
  query: VisibleQuery,
): Promise<Page<VisibleItem>> {
  const table = tableOf(entity);
  const where = and(visibleNow(entity, query.now), query.where);
  return paginate(
    query,
    () => db.$count(table, where),
    (limit, offset) =>
      db
        .select(visibleColumns(entity))
        .from(table)
        .where(where)
        .orderBy(...visibleOrder(entity))
        .limit(limit)
        .offset(offset),
  );
}

export async function visibleItems(
  db: DbExecutor,
  entity: ContentEntity,
  ids: readonly string[],
  now: Date,
): Promise<VisibleItem[]> {
  if (ids.length === 0) return [];
  const table = tableOf(entity);
  return db
    .select(visibleColumns(entity))
    .from(table)
    .where(and(inArray(table.id, [...ids]), visibleNow(entity, now)));
}

export async function visibleBySlug(
  db: DbExecutor,
  entity: ContentEntity,
  slug: string,
  now: Date,
): Promise<VisibleItem | undefined> {
  const table = tableOf(entity);
  if (tables[entity].slug === null) return undefined;
  const rows = await db
    .select(visibleColumns(entity))
    .from(table)
    .where(and(eq(table.slug, slug), visibleNow(entity, now)))
    .limit(1);
  return rows[0];
}

export async function activeBySlug(
  db: DbExecutor,
  entity: ContentEntity,
  slug: string,
): Promise<RecordMeta | undefined> {
  const table = tableOf(entity);
  if (tables[entity].slug === null) return undefined;
  const rows = await db
    .select(metaColumns(entity))
    .from(table)
    .where(and(eq(table.slug, slug), isNull(table.deletedAt)))
    .limit(1);
  return rows[0];
}

export async function indexableItems(
  db: DbExecutor,
  entity: (typeof seoEntities)[number],
  now: Date,
): Promise<{ slug: string; updatedAt: Date; canonicalUrl: string | null }[]> {
  const table = tableOf(entity);
  return db
    .select({
      slug: table.slug,
      updatedAt: lastChanged(entity),
      canonicalUrl: table.canonicalUrl,
    })
    .from(table)
    .where(and(visibleNow(entity, now), eq(table.noindex, false)))
    .orderBy(asc(table.slug));
}

export async function getMeta(
  db: DbExecutor,
  entity: ContentEntity,
  id: string,
): Promise<RecordMeta | undefined> {
  const table = tableOf(entity);
  const rows = await db.select(metaColumns(entity)).from(table).where(eq(table.id, id)).limit(1);
  return rows[0];
}

export async function lockMeta(
  tx: WriteTx,
  entity: ContentEntity,
  id: string,
): Promise<RecordMeta | undefined> {
  const table = tableOf(entity);
  const rows = await tx
    .select(metaColumns(entity))
    .from(table)
    .where(eq(table.id, id))
    .limit(1)
    .for('update');
  return rows[0];
}

export interface ContentListQuery extends PageRequest {
  q: string;
  status: ContentStatus | null;
  trash: boolean;
  sort: ListSort;
  direction: 'asc' | 'desc';
}

export interface ContentListItem extends RecordMeta {
  sortOrder: number | null;
  note: string | null;
}

export function likePattern(term: string): string {
  return `%${term.replace(/[\\%_]/g, (char) => `\\${char}`)}%`;
}

function sortColumn(entity: ContentEntity, sort: ListSort): SQL | AnyPgColumn {
  const table = tableOf(entity);
  switch (sort) {
    case 'title':
      return sql`lower(${tables[entity].title})`;
    case 'published':
      return table.publishedAt;
    case 'order':
      return entityInfo[entity].ordered ? table.sortOrder : table.updatedAt;
    case 'updated':
      return table.updatedAt;
  }
}

export async function listContent(
  db: DbExecutor,
  entity: ContentEntity,
  query: ContentListQuery,
): Promise<Page<ContentListItem>> {
  const table = tableOf(entity);
  const { title, slug, note } = tables[entity];
  const term = query.q.trim();
  const search =
    term === ''
      ? undefined
      : or(
          ilike(title, likePattern(term)),
          slug === null ? undefined : ilike(slug, likePattern(term)),
        );
  const where = and(
    query.trash ? isNotNull(table.deletedAt) : isNull(table.deletedAt),
    query.status === null ? undefined : eq(table.status, query.status),
    search,
  );
  const direction = query.direction === 'asc' ? asc : desc;
  return paginate(
    query,
    () => db.$count(table, where),
    (limit, offset) =>
      db
        .select({
          ...metaColumns(entity),
          sortOrder: entityInfo[entity].ordered
            ? sql<number | null>`${table.sortOrder}`
            : sql<number | null>`null::integer`,
          note: note === null ? sql<string | null>`null::text` : sql<string | null>`${note}::text`,
        })
        .from(table)
        .where(where)
        .orderBy(sql`${direction(sortColumn(entity, query.sort))} nulls last`, desc(table.id))
        .limit(limit)
        .offset(offset),
  );
}

export interface StatePatch {
  status?: ContentStatus;
  publishedAt?: Date | null;
  deletedAt?: Date | null;
  slug?: string;
}

export async function patchState(
  tx: WriteTx,
  entity: ContentEntity,
  id: string,
  version: number,
  patch: StatePatch,
  now: Date,
): Promise<number | undefined> {
  const table = tableOf(entity);
  const rows = await tx
    .update(table)
    .set({ ...patch, version: sql`${table.version} + 1`, updatedAt: now })
    .where(and(eq(table.id, id), eq(table.version, version)))
    .returning({ version: table.version });
  return rows[0]?.version;
}

export async function deleteForever(
  tx: WriteTx,
  entity: ContentEntity,
  id: string,
): Promise<boolean> {
  const table = tableOf(entity);
  if (entity === 'service') {
    await tx.delete(servicePackages).where(eq(servicePackages.serviceId, id));
  }
  const rows = await tx
    .delete(table)
    .where(and(eq(table.id, id), isNotNull(table.deletedAt)))
    .returning({ id: table.id });
  return rows.length > 0;
}

export async function slugOwner(
  db: DbExecutor,
  entity: ContentEntity,
  slug: string,
  exceptId: string | null,
): Promise<string | undefined> {
  const table = tableOf(entity);
  if (tables[entity].slug === null) return undefined;
  const rows = await db
    .select({ id: table.id })
    .from(table)
    .where(
      and(
        eq(table.slug, slug),
        isNull(table.deletedAt),
        exceptId === null ? undefined : ne(table.id, exceptId),
      ),
    )
    .limit(1);
  return rows[0]?.id;
}

export async function setSortOrder(
  tx: WriteTx,
  entity: ContentEntity,
  items: readonly { id: string; version: number }[],
  now: Date,
): Promise<number | undefined> {
  const table = tableOf(entity);
  const ids = items.map((item) => item.id);
  const current = await tx
    .select({ id: table.id, version: table.version })
    .from(table)
    .where(and(inArray(table.id, ids), isNull(table.deletedAt)))
    .orderBy(asc(table.id))
    .for('update');
  const versions = new Map(current.map((row) => [row.id, row.version]));
  const stale = items.some((item) => versions.get(item.id) !== item.version);
  if (stale || versions.size !== items.length) return undefined;
  let updated = 0;
  for (const [index, id] of ids.entries()) {
    const rows = await tx
      .update(table)
      .set({ sortOrder: index + 1, version: sql`${table.version} + 1`, updatedAt: now })
      .where(and(eq(table.id, id), isNull(table.deletedAt), ne(table.sortOrder, index + 1)))
      .returning({ id: table.id });
    updated += rows.length;
  }
  return updated;
}

export async function dueScheduled(
  tx: WriteTx,
  entity: ContentEntity,
  now: Date,
  limit: number,
): Promise<RecordMeta[]> {
  const table = tableOf(entity);
  return tx
    .select(metaColumns(entity))
    .from(table)
    .where(and(isNull(table.deletedAt), eq(table.status, 'scheduled'), lte(table.publishedAt, now)))
    .orderBy(asc(table.publishedAt))
    .limit(limit)
    .for('update', { skipLocked: true });
}

export async function countDue(db: DbExecutor, entity: ContentEntity, now: Date): Promise<number> {
  const table = tableOf(entity);
  return db.$count(
    table,
    and(isNull(table.deletedAt), eq(table.status, 'scheduled'), lte(table.publishedAt, now)),
  );
}

export async function metaByIds(
  db: DbExecutor,
  entity: ContentEntity,
  ids: readonly string[],
): Promise<RecordMeta[]> {
  if (ids.length === 0) return [];
  const table = tableOf(entity);
  return db
    .select(metaColumns(entity))
    .from(table)
    .where(inArray(table.id, [...ids]));
}

export interface PickOption {
  id: string;
  title: string;
}

export async function pickOptions(
  db: DbExecutor,
  entity: ContentEntity,
  limit = 200,
): Promise<PickOption[]> {
  const table = tableOf(entity);
  return db
    .select({ id: table.id, title: titleOf(entity) })
    .from(table)
    .where(isNull(table.deletedAt))
    .orderBy(titleOf(entity))
    .limit(limit);
}

export async function serviceFaqs(db: DbExecutor, serviceId: string): Promise<PickOption[]> {
  return db
    .select({ id: faqs.id, title: faqs.question })
    .from(faqs)
    .where(and(eq(faqs.serviceId, serviceId), isNull(faqs.deletedAt)))
    .orderBy(asc(faqs.sortOrder), asc(faqs.question));
}

export async function distinctGroups(db: DbExecutor): Promise<string[]> {
  const rows = await db
    .selectDistinct({ label: faqs.groupLabel })
    .from(faqs)
    .where(isNull(faqs.deletedAt))
    .orderBy(faqs.groupLabel);
  return rows.map((row) => row.label);
}

export async function knownTechnologies(db: DbExecutor, limit = 100): Promise<string[]> {
  const stack = db
    .select({ name: sql<string>`unnest(${portfolioProjects.techStack})`.as('name') })
    .from(portfolioProjects)
    .as('stack');
  const rows = await db
    .selectDistinct({ name: stack.name })
    .from(stack)
    .orderBy(stack.name)
    .limit(limit);
  return rows.map((row) => row.name);
}

export async function expiredTrash(
  db: DbExecutor,
  entity: ContentEntity,
  deletedBefore: Date,
  limit: number,
): Promise<RecordMeta[]> {
  const table = tableOf(entity);
  return db
    .select(metaColumns(entity))
    .from(table)
    .where(lte(table.deletedAt, deletedBefore))
    .orderBy(asc(table.deletedAt))
    .limit(limit);
}

export interface TaggedMeta extends RecordMeta {
  entity: ContentEntity;
}

function taggedSelect(db: DbExecutor, entity: ContentEntity, where: SQL | undefined) {
  const table = tableOf(entity);
  return db
    .select({
      entity: sql<ContentEntity>`${sql.raw(`'${entity}'`)}`.as('entity'),
      id: table.id,
      title: titleOf(entity).as('title'),
      slug: slugOf(entity).as('slug'),
      status: table.status,
      publishedAt: table.publishedAt,
      version: table.version,
      createdAt: table.createdAt,
      updatedAt: table.updatedAt,
      deletedAt: table.deletedAt,
    })
    .from(table)
    .where(where);
}

type Condition = (table: LifecycleTable, entity: ContentEntity) => SQL | undefined;

async function acrossEntities(
  db: DbExecutor,
  condition: Condition,
  order: SQL,
  limit: number,
  entities: readonly ContentEntity[] = contentEntities,
): Promise<TaggedMeta[]> {
  const selects = entities.map((entity) =>
    taggedSelect(db, entity, condition(tableOf(entity), entity)),
  );
  const [first, second, ...rest] = selects;
  if (first === undefined) return [];
  if (second === undefined) return first.orderBy(order).limit(limit);
  return unionAll(first, second, ...rest)
    .orderBy(order)
    .limit(limit);
}

export async function activeAmong(db: DbExecutor, ids: readonly string[]): Promise<TaggedMeta[]> {
  if (ids.length === 0) return [];
  return acrossEntities(
    db,
    (table) => and(isNull(table.deletedAt), inArray(table.id, [...ids])),
    sql`"updated_at" desc`,
    ids.length,
  );
}

export function upcomingSchedule(db: DbExecutor, now: Date, limit: number): Promise<TaggedMeta[]> {
  return acrossEntities(
    db,
    (table) =>
      and(isNull(table.deletedAt), eq(table.status, 'scheduled'), gt(table.publishedAt, now)),
    sql`"published_at" asc`,
    limit,
  );
}

export function draftsAcross(db: DbExecutor, limit: number): Promise<TaggedMeta[]> {
  return acrossEntities(
    db,
    (table) => and(isNull(table.deletedAt), eq(table.status, 'draft')),
    sql`"updated_at" desc`,
    limit,
  );
}

export function searchContent(
  db: DbExecutor,
  term: string,
  limit: number,
  entities: readonly ContentEntity[] = contentEntities,
  onlyPublic?: Date,
): Promise<TaggedMeta[]> {
  const pattern = likePattern(term);
  return acrossEntities(
    db,
    (table, entity) => {
      const { title, slug } = tables[entity];
      return and(
        isNull(table.deletedAt),
        onlyPublic === undefined ? undefined : inArray(table.status, ['scheduled', 'published']),
        or(ilike(title, pattern), slug === null ? undefined : ilike(slug, pattern)),
      );
    },
    sql`"updated_at" desc`,
    limit,
    entities,
  );
}

export type StatusCounts = Record<ContentStatus | 'trash', number>;

export async function countByStatus(db: DbExecutor): Promise<Record<ContentEntity, StatusCounts>> {
  const selects = contentEntities.map((entity) => {
    const table = tableOf(entity);
    return db
      .select({
        entity: sql<ContentEntity>`${sql.raw(`'${entity}'`)}`.as('entity'),
        status: table.status,
        trashed: sql<boolean>`${table.deletedAt} is not null`.as('trashed'),
        total: count().as('total'),
      })
      .from(table)
      .groupBy(table.status, sql`${table.deletedAt} is not null`);
  });
  const [first, second, ...rest] = selects;
  const result = Object.fromEntries(
    contentEntities.map((entity) => [
      entity,
      { draft: 0, scheduled: 0, published: 0, archived: 0, trash: 0 },
    ]),
  ) as Record<ContentEntity, StatusCounts>;
  if (first === undefined || second === undefined) return result;
  for (const row of await unionAll(first, second, ...rest)) {
    result[row.entity][row.trashed ? 'trash' : row.status] += row.total;
  }
  return result;
}

export interface LinkedDocument {
  entity: ContentEntity;
  id: string;
}

export async function documentsLinkingTo(tx: WriteTx, path: string): Promise<LinkedDocument[]> {
  const found: LinkedDocument[] = [];
  const pattern = likePattern(`"${path}`);
  for (const entity of contentEntities) {
    const { body } = tables[entity];
    if (body === null) continue;
    const table = tableOf(entity);
    const rows = await tx
      .select({ id: table.id })
      .from(table)
      .where(sql`${body}::text like ${pattern}`);
    found.push(...rows.map((row) => ({ entity, id: row.id })));
  }
  return found;
}

export async function publicTargets(
  db: DbExecutor,
  targets: readonly { entity: ContentEntity; slug: string }[],
): Promise<Set<string>> {
  const found = new Set<string>();
  for (const entity of contentEntities) {
    const slugs = targets.filter((target) => target.entity === entity).map((item) => item.slug);
    if (slugs.length === 0 || tables[entity].slug === null) continue;
    const table = tableOf(entity);
    const rows = await db
      .select({ slug: table.slug })
      .from(table)
      .where(
        and(
          isNull(table.deletedAt),
          inArray(table.slug, slugs),
          inArray(table.status, ['scheduled', 'published']),
        ),
      );
    for (const row of rows) found.add(`${entity}:${row.slug}`);
  }
  return found;
}

export const seoEntities = ['service', 'product', 'project', 'article', 'page'] as const;

export async function duplicateFacts(
  db: DbExecutor,
  subject: {
    entity: ContentEntity;
    id: string | null;
    seoTitle: string | null;
    slug: string | null;
  },
): Promise<{ duplicateTitle: boolean; duplicateSlug: boolean }> {
  const checks = seoEntities.map((entity) => {
    const table = tableOf(entity);
    const self =
      entity === subject.entity && subject.id !== null ? ne(table.id, subject.id) : undefined;
    return db
      .select({
        title:
          sql<boolean>`coalesce(bool_or(lower(${table.seoTitle}) = lower(${subject.seoTitle}::text)), false)`.as(
            'title',
          ),
        slug: sql<boolean>`coalesce(bool_or(${entity === subject.entity ? sql`false` : sql`${table.slug} = ${subject.slug}::text`}), false)`.as(
          'slug',
        ),
      })
      .from(table)
      .where(and(isNull(table.deletedAt), self));
  });
  const [first, second, ...rest] = checks;
  if (first === undefined || second === undefined) {
    return { duplicateTitle: false, duplicateSlug: false };
  }
  const rows = await unionAll(first, second, ...rest);
  return {
    duplicateTitle: rows.some((row) => row.title),
    duplicateSlug: rows.some((row) => row.slug),
  };
}
