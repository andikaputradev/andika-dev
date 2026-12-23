import { and, asc, desc, eq, exists, inArray, ne, sql, type SQL } from 'drizzle-orm';
import type { TermKind } from '@/features/articles/model';
import type { ServiceCategory } from '@/features/content/entities';
import { articleCategories, articles, articleTagLinks, articleTags } from '@/server/db/schema';
import type { DbExecutor } from '@/server/db/types';
import { lastChanged, visibleNow } from './lifecycle';

export interface VisibleTerm {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  total: number;
  updatedAt: Date;
}

const totals = {
  total: sql<number>`count(*)::int`,
  updatedAt: sql<Date>`max(${lastChanged('article')})`.mapWith(articles.updatedAt),
};

function taggedWith(db: DbExecutor, condition: SQL): SQL {
  return exists(
    db
      .select({ one: sql`1` })
      .from(articleTagLinks)
      .where(and(eq(articleTagLinks.articleId, articles.id), condition)),
  );
}

export function visibleCategories(db: DbExecutor, now: Date): Promise<VisibleTerm[]> {
  return db
    .select({
      id: articleCategories.id,
      slug: articleCategories.slug,
      name: articleCategories.name,
      description: articleCategories.description,
      ...totals,
    })
    .from(articleCategories)
    .innerJoin(articles, eq(articles.categoryId, articleCategories.id))
    .where(visibleNow('article', now))
    .groupBy(articleCategories.id)
    .orderBy(asc(articleCategories.name));
}

export function visibleTags(db: DbExecutor, now: Date): Promise<VisibleTerm[]> {
  return db
    .select({
      id: articleTags.id,
      slug: articleTags.slug,
      name: articleTags.name,
      description: sql<string | null>`null::text`,
      ...totals,
    })
    .from(articleTags)
    .innerJoin(articleTagLinks, eq(articleTagLinks.tagId, articleTags.id))
    .innerJoin(articles, eq(articles.id, articleTagLinks.articleId))
    .where(visibleNow('article', now))
    .groupBy(articleTags.id)
    .orderBy(asc(articleTags.name));
}

export async function tagIdsOf(db: DbExecutor, articleId: string): Promise<string[]> {
  const rows = await db
    .select({ id: articleTagLinks.tagId })
    .from(articleTagLinks)
    .where(eq(articleTagLinks.articleId, articleId));
  return rows.map(({ id }) => id);
}

export function inTerm(db: DbExecutor, kind: TermKind, termId: string): SQL {
  return kind === 'category'
    ? eq(articles.categoryId, termId)
    : taggedWith(db, eq(articleTagLinks.tagId, termId));
}

export interface RelationSource {
  id: string;
  categoryId: string | null;
  cluster: ServiceCategory;
  tagIds: readonly string[];
}

export async function relatedArticleIds(
  db: DbExecutor,
  source: RelationSource,
  now: Date,
  limit: number,
): Promise<string[]> {
  const sameCategory =
    source.categoryId === null ? sql`false` : eq(articles.categoryId, source.categoryId);
  const sharedTag =
    source.tagIds.length === 0
      ? sql`false`
      : taggedWith(db, inArray(articleTagLinks.tagId, [...source.tagIds]));
  const points = (condition: SQL, weight: number) =>
    sql`(case when ${condition} then ${sql.raw(String(weight))} else 0 end)`;
  const score = sql<number>`${points(sameCategory, 3)} + ${points(sharedTag, 2)} + ${points(eq(articles.cluster, source.cluster), 1)}`;
  const rows = await db
    .select({ id: articles.id })
    .from(articles)
    .where(and(visibleNow('article', now), ne(articles.id, source.id), sql`${score} > 0`))
    .orderBy(desc(score), desc(articles.publishedAt), desc(articles.id))
    .limit(limit);
  return rows.map(({ id }) => id);
}
