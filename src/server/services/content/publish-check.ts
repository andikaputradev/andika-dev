import type { ContentInputs } from '@/features/content/inputs';
import type { PublishIssue } from '@/features/content/issues';
import { deriveContent } from '@/features/content/rich-text/derive';
import { ruleFor } from '@/features/content/rules';
import { lintDocumentFor } from '@/features/seo-lint/document';
import { lintContent } from '@/features/seo-lint/lint';
import {
  isStaticPublicPath,
  parseDetailPath,
  publicPathFor,
  type ContentEntity,
} from '@/lib/routes';
import type { DbExecutor } from '@/server/db/types';
import { duplicateFacts, publicTargets } from '@/server/repositories/content/lifecycle';
import { findMediaByIds } from '@/server/repositories/media-repository';

interface CheckSubject<Entity extends ContentEntity> {
  entity: Entity;
  id: string | null;
  input: ContentInputs[Entity];
}

async function findBrokenLinks(
  db: DbExecutor,
  paths: readonly string[],
  ownPath: string | null,
): Promise<string[]> {
  const dynamic = paths.filter((path) => !isStaticPublicPath(path) && path !== ownPath);
  const parsed = dynamic.map((path) => ({ path, target: parseDetailPath(path) }));
  const targets = parsed.flatMap(({ target }) => (target === undefined ? [] : [target]));
  const existing = targets.length === 0 ? new Set<string>() : await publicTargets(db, targets);
  return parsed
    .filter(
      ({ target }) => target === undefined || !existing.has(`${target.entity}:${target.slug}`),
    )
    .map(({ path }) => path);
}

export async function publishIssues<Entity extends ContentEntity>(
  db: DbExecutor,
  subject: CheckSubject<Entity>,
  siteHost: string,
): Promise<PublishIssue[]> {
  const { entity, id, input } = subject;
  const rule = ruleFor(entity);
  const gate = rule.gate(input);
  const body = rule.body(input);
  const slug = rule.slug(input);
  const ownPath = slug === null ? null : publicPathFor(entity, slug);
  const internalPaths = body === null ? [] : deriveContent(body.doc).internalPaths;
  const brokenLinks = await findBrokenLinks(db, internalPaths, ownPath);
  const seo = rule.seo(input);
  if (seo === null) {
    return [
      ...gate,
      ...brokenLinks.map((path): PublishIssue => ({
        id: 'tautan-rusak',
        level: 'error',
        field: body?.field ?? '_form',
        message: `Tautan internal ${path} tidak mengarah ke halaman yang ada.`,
      })),
    ];
  }
  const refs = rule.images(input);
  const records = new Map(
    (
      await findMediaByIds(
        db,
        refs.map((item) => item.mediaId),
      )
    ).map((record) => [record.id, record]),
  );
  const duplicates = await duplicateFacts(db, { entity, id, seoTitle: seo.seoTitle, slug });
  const document = lintDocumentFor(entity, input, records);
  const lint =
    document === null ? [] : lintContent(document, { siteHost, brokenLinks, ...duplicates });
  return [...gate, ...lint];
}
