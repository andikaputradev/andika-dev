import { asc, eq, inArray, sql } from 'drizzle-orm';
import type { ArticleInput } from '@/features/articles/schemas';
import { deriveContent } from '@/features/content/rich-text/derive';
import { slugify } from '@/lib/slug';
import { articles, articleTagLinks, articleTags } from '@/server/db/schema';
import type { WriteTx } from '@/server/db/types';
import { firstRow, pickSeo, readDoc, type ContentMapper } from './mapping';

function toValues(input: ArticleInput) {
  const derived = deriveContent(input.body);
  return {
    title: input.title,
    slug: input.slug,
    type: input.type,
    excerpt: input.excerpt,
    bodyJson: input.body,
    wordCount: derived.wordCount,
    readingMinutes: derived.readingMinutes,
    coverMediaId: input.coverMediaId,
    categoryId: input.categoryId,
    cluster: input.cluster,
    primaryKeyword: input.primaryKeyword,
    authorName: input.authorName,
    ...pickSeo(input),
  };
}

async function replaceTags(
  tx: WriteTx,
  articleId: string,
  names: readonly string[],
): Promise<void> {
  await tx.delete(articleTagLinks).where(eq(articleTagLinks.articleId, articleId));
  if (names.length === 0) return;
  const wanted = names.map((name) => ({ name, slug: slugify(name) }));
  await tx.insert(articleTags).values(wanted).onConflictDoNothing({ target: articleTags.slug });
  const rows = await tx
    .select({ id: articleTags.id })
    .from(articleTags)
    .where(
      inArray(
        articleTags.slug,
        wanted.map((tag) => tag.slug),
      ),
    );
  await tx.insert(articleTagLinks).values(rows.map((row) => ({ articleId, tagId: row.id })));
}

export const articleMapper: ContentMapper<ArticleInput> = {
  load: async (db, id) => {
    const rows = await db.select().from(articles).where(eq(articles.id, id)).limit(1);
    const row = rows[0];
    if (row === undefined) return undefined;
    const tags = await db
      .select({ name: articleTags.name })
      .from(articleTagLinks)
      .innerJoin(articleTags, eq(articleTags.id, articleTagLinks.tagId))
      .where(eq(articleTagLinks.articleId, id))
      .orderBy(asc(articleTags.name));
    return {
      title: row.title,
      slug: row.slug,
      type: row.type,
      excerpt: row.excerpt,
      body: readDoc(row.bodyJson, 'full', row.bodyMarkdown ?? undefined),
      coverMediaId: row.coverMediaId,
      categoryId: row.categoryId,
      tags: tags.map((tag) => tag.name),
      cluster: row.cluster,
      primaryKeyword: row.primaryKeyword,
      authorName: row.authorName,
      ...pickSeo(row),
    };
  },
  insert: async (tx, input, state) => {
    const { id } = firstRow(
      await tx
        .insert(articles)
        .values({ ...toValues(input), ...state })
        .returning({ id: articles.id }),
    );
    await replaceTags(tx, id, input.tags);
    return id;
  },
  update: async (tx, id, input, state, now) => {
    await tx
      .update(articles)
      .set({
        ...toValues(input),
        ...state,
        updatedAt: now,
        version: sql`${articles.version} + 1`,
      })
      .where(eq(articles.id, id));
    await replaceTags(tx, id, input.tags);
  },
};
