import { and, isNotNull } from 'drizzle-orm';
import { toPublicContent, type PublicContents } from '@/features/content/public-content';
import { publicPathFor, type ContentEntity } from '@/lib/routes';
import { articles } from '@/server/db/schema';
import type { DbExecutor } from '@/server/db/types';
import type { Page } from '@/server/repositories/pagination';
import {
  activeBySlug,
  indexableItems,
  seoEntities,
  visibleBySlug,
  visibleItems,
  visibleNow,
  visiblePage,
  type VisibleItem,
  type VisibleQuery,
} from './lifecycle';
import { contentMappers } from './mappers';

export type VisibleRecord<Entity extends ContentEntity> = VisibleItem & {
  content: PublicContents[Entity];
};

export interface SitemapEntry {
  path: string;
  lastModified: Date;
}

async function withContent<Entity extends ContentEntity>(
  db: DbExecutor,
  entity: Entity,
  item: VisibleItem,
): Promise<VisibleRecord<Entity> | undefined> {
  const content = await contentMappers[entity].load(db, item.id);
  return content === undefined ? undefined : { ...item, content: toPublicContent[entity](content) };
}

export async function listVisible<Entity extends ContentEntity>(
  db: DbExecutor,
  entity: Entity,
  query: VisibleQuery,
): Promise<Page<VisibleRecord<Entity>>> {
  const page = await visiblePage(db, entity, query);
  const records = await Promise.all(page.items.map((item) => withContent(db, entity, item)));
  return { ...page, items: records.filter((record) => record !== undefined) };
}

export async function visibleByIds<Entity extends ContentEntity>(
  db: DbExecutor,
  entity: Entity,
  ids: readonly string[],
  now: Date,
): Promise<VisibleRecord<Entity>[]> {
  const found = await visibleItems(db, entity, ids, now);
  const ordered = ids.flatMap((id) => found.filter((item) => item.id === id));
  const records = await Promise.all(ordered.map((item) => withContent(db, entity, item)));
  return records.filter((record) => record !== undefined);
}

export async function findVisible<Entity extends ContentEntity>(
  db: DbExecutor,
  entity: Entity,
  slug: string,
  now: Date,
): Promise<VisibleRecord<Entity> | undefined> {
  const item = await visibleBySlug(db, entity, slug, now);
  return item === undefined ? undefined : withContent(db, entity, item);
}

export async function findDraft<Entity extends ContentEntity>(
  db: DbExecutor,
  entity: Entity,
  slug: string,
  now: Date,
): Promise<VisibleRecord<Entity> | undefined> {
  const meta = await activeBySlug(db, entity, slug);
  return meta === undefined
    ? undefined
    : withContent(db, entity, { ...meta, publishedAt: meta.publishedAt ?? now });
}

export async function sitemapEntries(
  db: DbExecutor,
  siteUrl: string,
  now: Date,
  entities: readonly (typeof seoEntities)[number][] = seoEntities,
): Promise<SitemapEntry[]> {
  const entries: SitemapEntry[] = [];
  for (const entity of entities) {
    if (publicPathFor(entity, 'contoh') === null) continue;
    for (const { slug, updatedAt, canonicalUrl } of await indexableItems(db, entity, now)) {
      const path = publicPathFor(entity, slug);
      const canonicalElsewhere =
        canonicalUrl !== null && canonicalUrl !== new URL(path ?? '/', siteUrl).toString();
      if (path !== null && !canonicalElsewhere) entries.push({ path, lastModified: updatedAt });
    }
  }
  return entries;
}

export async function articleCovers(db: DbExecutor, now: Date): Promise<Map<string, string>> {
  const rows = await db
    .select({ slug: articles.slug, coverMediaId: articles.coverMediaId })
    .from(articles)
    .where(and(visibleNow('article', now), isNotNull(articles.coverMediaId)));
  return new Map(rows.map(({ slug, coverMediaId }) => [slug, coverMediaId ?? '']));
}
