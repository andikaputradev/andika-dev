import { and, asc, eq, sql } from 'drizzle-orm';
import { articleCategories, articles, articleTagLinks, articleTags } from '@/server/db/schema';
import type { DbExecutor, WriteTx } from '@/server/db/types';

export interface TermRecord {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  version: number;
  articleCount: number;
}

export async function listCategories(db: DbExecutor): Promise<TermRecord[]> {
  return db
    .select({
      id: articleCategories.id,
      slug: articleCategories.slug,
      name: articleCategories.name,
      description: articleCategories.description,
      version: articleCategories.version,
      articleCount: sql<number>`count(${articles.id})::int`,
    })
    .from(articleCategories)
    .leftJoin(articles, eq(articles.categoryId, articleCategories.id))
    .groupBy(articleCategories.id)
    .orderBy(asc(articleCategories.name));
}

export async function listTags(db: DbExecutor): Promise<TermRecord[]> {
  return db
    .select({
      id: articleTags.id,
      slug: articleTags.slug,
      name: articleTags.name,
      description: sql<string | null>`null::text`,
      version: articleTags.version,
      articleCount: sql<number>`count(${articleTagLinks.articleId})::int`,
    })
    .from(articleTags)
    .leftJoin(articleTagLinks, eq(articleTagLinks.tagId, articleTags.id))
    .groupBy(articleTags.id)
    .orderBy(asc(articleTags.name));
}

export interface TermValues {
  slug: string;
  name: string;
}

export async function insertCategory(
  tx: WriteTx,
  values: TermValues & { description: string | null },
): Promise<string> {
  const rows = await tx
    .insert(articleCategories)
    .values(values)
    .returning({ id: articleCategories.id });
  return rows[0]?.id ?? '';
}

export async function updateCategory(
  tx: WriteTx,
  id: string,
  version: number,
  values: TermValues & { description: string | null },
  now: Date,
): Promise<boolean> {
  const rows = await tx
    .update(articleCategories)
    .set({ ...values, updatedAt: now, version: sql`${articleCategories.version} + 1` })
    .where(and(eq(articleCategories.id, id), eq(articleCategories.version, version)))
    .returning({ id: articleCategories.id });
  return rows.length > 0;
}

export async function updateTag(
  tx: WriteTx,
  id: string,
  version: number,
  values: TermValues,
  now: Date,
): Promise<boolean> {
  const rows = await tx
    .update(articleTags)
    .set({ ...values, updatedAt: now, version: sql`${articleTags.version} + 1` })
    .where(and(eq(articleTags.id, id), eq(articleTags.version, version)))
    .returning({ id: articleTags.id });
  return rows.length > 0;
}

export async function insertTag(tx: WriteTx, values: TermValues): Promise<string> {
  const rows = await tx.insert(articleTags).values(values).returning({ id: articleTags.id });
  return rows[0]?.id ?? '';
}

export async function deleteTerm(
  tx: WriteTx,
  kind: 'category' | 'tag',
  id: string,
  version: number,
): Promise<boolean> {
  if (kind === 'category') {
    const rows = await tx
      .delete(articleCategories)
      .where(and(eq(articleCategories.id, id), eq(articleCategories.version, version)))
      .returning({ id: articleCategories.id });
    return rows.length > 0;
  }
  const rows = await tx
    .delete(articleTags)
    .where(and(eq(articleTags.id, id), eq(articleTags.version, version)))
    .returning({ id: articleTags.id });
  return rows.length > 0;
}
