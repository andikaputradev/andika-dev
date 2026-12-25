import { z } from 'zod';
import { auditDiff } from '@/features/content/diff';
import { entityInfo, MAX_BULK, revisionLimit } from '@/features/content/entities';
import { contentInputSchemas, type ContentInputs } from '@/features/content/inputs';
import { fieldLabel } from '@/features/content/labels';
import { blockingIssues, type PublishIssue } from '@/features/content/issues';
import { rewriteInternalLinks } from '@/features/content/rich-text/transform';
import { mediaRefsOf, ruleFor } from '@/features/content/rules';
import { cacheTags, publicPathFor, type ContentEntity } from '@/lib/routes';
import { withSlugSuffix } from '@/lib/slug';
import type { Actor } from '@/server/actor';
import type { Clock } from '@/server/clock';
import {
  AppError,
  ConflictError,
  NotFoundError,
  ValidationError,
  validationErrorFromZod,
} from '@/server/errors';
import {
  countDue,
  deleteForever,
  documentsLinkingTo,
  dueScheduled,
  getMeta,
  listContent,
  lockMeta,
  patchState,
  setSortOrder,
  slugOwner,
  type ContentListItem,
  type ContentListQuery,
  type RecordMeta,
} from '@/server/repositories/content/lifecycle';
import { contentMappers } from '@/server/repositories/content/mappers';
import type { ContentMapper, PersistState } from '@/server/repositories/content/mapping';
import { lockUsableImages, replaceUsages } from '@/server/repositories/media-repository';
import type { Page } from '@/server/repositories/pagination';
import {
  deleteRedirectFrom,
  lockRedirects,
  retargetRedirects,
  upsertRedirect,
} from '@/server/repositories/redirect-repository';
import {
  deleteRevisions,
  findRevision,
  hasRevisions,
  insertRevision,
  listRevisions,
  type RevisionSummary,
} from '@/server/repositories/revision-repository';
import type { MutationScope, UnitOfWork } from '@/server/unit-of-work';
import { publishIssues } from './publish-check';

export type SaveIntent = { kind: 'save' } | { kind: 'publish' } | { kind: 'schedule'; at: Date };

export interface SaveRequest<Entity extends ContentEntity> {
  entity: Entity;
  id: string | null;
  version: number | null;
  input: unknown;
  intent: SaveIntent;
  autosave?: boolean;
}

export interface SaveOutcome {
  id: string;
  version: number;
  status: RecordMeta['status'];
  publishedAt: Date | null;
  notices: string[];
}

export type Transition =
  | { kind: 'publish' }
  | { kind: 'schedule'; at: Date }
  | { kind: 'withdraw' }
  | { kind: 'trash' }
  | { kind: 'restore' };

export interface BulkOutcome {
  done: number;
  failed: { id: string; title: string; reason: string }[];
}

export interface ContentDetail<Entity extends ContentEntity> {
  meta: RecordMeta;
  input: ContentInputs[Entity];
  issues: PublishIssue[];
  revisions: RevisionSummary[];
}

interface ContentServiceDeps {
  uow: UnitOfWork;
  clock: Clock;
  siteUrl: string;
}

const STALE_MESSAGE =
  'Konten ini sudah diubah di tab atau perangkat lain. Muat ulang atau lihat perbedaannya.';
const MAX_SCHEDULE_DAYS = 365;
const DAY_MS = 86_400_000;

function assertId(entity: ContentEntity, id: string): void {
  if (!z.uuid().safeParse(id).success) {
    throw new NotFoundError(entityInfo[entity].label);
  }
}

function wasPublic(meta: Pick<RecordMeta, 'publishedAt'>, now: Date): boolean {
  return meta.publishedAt !== null && meta.publishedAt <= now;
}

function mapperFor<Entity extends ContentEntity>(
  entity: Entity,
): ContentMapper<ContentInputs[Entity]> {
  return contentMappers[entity];
}

export function createContentService({ uow, clock, siteUrl }: ContentServiceDeps) {
  const siteHost = new URL(siteUrl).host;

  function parse<Entity extends ContentEntity>(
    entity: Entity,
    raw: unknown,
  ): ContentInputs[Entity] {
    const parsed = contentInputSchemas[entity].safeParse(raw);
    if (!parsed.success) {
      throw validationErrorFromZod(parsed.error);
    }
    return parsed.data;
  }

  function nextState(
    current: RecordMeta | undefined,
    intent: SaveIntent | Transition,
    now: Date,
  ): PersistState {
    const existing = current?.publishedAt ?? null;
    switch (intent.kind) {
      case 'publish':
        return {
          status: 'published',
          publishedAt: existing !== null && existing <= now ? existing : now,
        };
      case 'schedule':
        assertScheduleTime(intent.at, now);
        return { status: 'scheduled', publishedAt: intent.at };
      case 'withdraw':
        return {
          status: 'draft',
          publishedAt: existing !== null && existing <= now ? existing : null,
        };
      default:
        return { status: current?.status ?? 'draft', publishedAt: existing };
    }
  }

  function assertScheduleTime(at: Date, now: Date): void {
    const time = at.getTime();
    if (Number.isNaN(time) || time <= now.getTime()) {
      throw new ValidationError({ scheduleAt: ['Pilih waktu yang akan datang.'] });
    }
    if (time > now.getTime() + MAX_SCHEDULE_DAYS * DAY_MS) {
      throw new ValidationError({
        scheduleAt: [`Jadwal paling jauh ${MAX_SCHEDULE_DAYS} hari ke depan.`],
      });
    }
  }

  async function assertPublishable<Entity extends ContentEntity>(
    scope: MutationScope,
    entity: Entity,
    id: string | null,
    input: ContentInputs[Entity],
  ): Promise<void> {
    const blocking = blockingIssues(await publishIssues(scope.tx, { entity, id, input }, siteHost));
    if (blocking.length === 0) return;
    const fieldErrors: Record<string, string[]> = {};
    for (const issue of blocking) {
      (fieldErrors[issue.field] ??= []).push(issue.message);
    }
    throw new ValidationError(fieldErrors);
  }

  async function assertMedia<Entity extends ContentEntity>(
    scope: MutationScope,
    entity: Entity,
    input: ContentInputs[Entity],
  ): Promise<void> {
    const refs = mediaRefsOf(entity, input);
    const usable = await lockUsableImages(scope.tx, [...new Set(refs.map((ref) => ref.mediaId))]);
    const fieldErrors: Record<string, string[]> = {};
    for (const { field, mediaId } of refs) {
      if (!usable.has(mediaId)) {
        fieldErrors[field] = ['Gambar yang dipilih tidak ada atau sudah dihapus.'];
      }
    }
    if (Object.keys(fieldErrors).length > 0) throw new ValidationError(fieldErrors);
  }

  async function lockCurrent(
    scope: MutationScope,
    entity: ContentEntity,
    id: string,
    version: number | null,
  ): Promise<RecordMeta> {
    assertId(entity, id);
    const meta = await lockMeta(scope.tx, entity, id);
    if (meta === undefined) throw new NotFoundError(entityInfo[entity].label);
    if (version === null || meta.version !== version) throw new ConflictError(STALE_MESSAGE);
    return meta;
  }

  function invalidate(scope: MutationScope, entity: ContentEntity, id: string): void {
    scope.invalidate(cacheTags.entity(entity), cacheTags.item(entity, id));
  }

  async function recordRevision<Entity extends ContentEntity>(
    scope: MutationScope,
    entity: Entity,
    id: string,
    version: number,
    input: ContentInputs[Entity],
    now: Date,
  ): Promise<void> {
    if (!entityInfo[entity].revisioned) return;
    await insertRevision(
      scope.tx,
      { entityType: entity, entityId: id },
      {
        version,
        snapshot: input,
        createdBy: scope.actor.id,
        createdAt: now,
      },
      revisionLimit(entity),
    );
  }

  async function moveSlug(
    scope: MutationScope,
    entity: ContentEntity,
    change: { id: string; from: string; to: string },
    now: Date,
  ): Promise<string[]> {
    const fromPath = publicPathFor(entity, change.from);
    const toPath = publicPathFor(entity, change.to);
    if (fromPath === null || toPath === null) return [];
    await lockRedirects(scope.tx);
    await deleteRedirectFrom(scope.tx, toPath);
    const flattened = await retargetRedirects(scope.tx, fromPath, toPath, now);
    await upsertRedirect(scope.tx, {
      fromPath,
      toPath,
      statusCode: 301,
      source: 'slug_change',
      createdBy: scope.actor.id,
    });
    scope.audit({
      action: 'redirect.slug_change',
      entity: 'redirect',
      metadata: { fromPath, toPath, flattened },
    });
    scope.invalidate(cacheTags.redirects);
    const rewritten = await rewriteLinks(scope, fromPath, toPath, now);
    return [
      `Redirect 301 dibuat dari ${fromPath} ke ${toPath}.`,
      ...(rewritten > 0 ? [`Tautan pada ${rewritten} konten ikut diperbarui.`] : []),
    ];
  }

  async function rewriteLinks(
    scope: MutationScope,
    fromPath: string,
    toPath: string,
    now: Date,
  ): Promise<number> {
    let changed = 0;
    for (const { entity, id } of await documentsLinkingTo(scope.tx, fromPath)) {
      const meta = await lockMeta(scope.tx, entity, id);
      const mapper = mapperFor(entity);
      const input = await mapper.load(scope.tx, id);
      const body = input === undefined ? null : ruleFor(entity).body(input);
      if (meta === undefined || input === undefined || body === null) continue;
      const doc = rewriteInternalLinks(body.doc, fromPath, toPath);
      if (JSON.stringify(doc) === JSON.stringify(body.doc)) continue;
      const next = ruleFor(entity).withBody(input, doc);
      await ensureBaseline(scope, entity, meta, input, now);
      await mapper.update(
        scope.tx,
        id,
        next,
        { status: meta.status, publishedAt: meta.publishedAt },
        now,
      );
      await recordRevision(scope, entity, id, meta.version + 1, next, now);
      scope.audit({
        action: 'content.links_rewritten',
        entity,
        entityId: id,
        metadata: { fromPath, toPath, version: meta.version + 1 },
      });
      invalidate(scope, entity, id);
      changed += 1;
    }
    return changed;
  }

  async function ensureBaseline<Entity extends ContentEntity>(
    scope: MutationScope,
    entity: Entity,
    meta: RecordMeta,
    input: ContentInputs[Entity],
    now: Date,
  ): Promise<void> {
    if (!entityInfo[entity].revisioned) return;
    if (await hasRevisions(scope.tx, { entityType: entity, entityId: meta.id })) return;
    await recordRevision(scope, entity, meta.id, meta.version, input, now);
  }

  async function assertSlugFree(
    scope: MutationScope,
    entity: ContentEntity,
    slug: string | null,
    id: string | null,
  ): Promise<void> {
    if (slug === null) return;
    if ((await slugOwner(scope.tx, entity, slug, id)) !== undefined) {
      throw new ValidationError({
        slug: [`Slug sudah dipakai ${entityInfo[entity].label.toLowerCase()} lain.`],
      });
    }
  }

  async function create<Entity extends ContentEntity>(
    scope: MutationScope,
    request: SaveRequest<Entity>,
    input: ContentInputs[Entity],
    now: Date,
  ): Promise<SaveOutcome> {
    const { entity, intent } = request;
    const rule = ruleFor(entity);
    await assertSlugFree(scope, entity, rule.slug(input), null);
    await assertMedia(scope, entity, input);
    const state = nextState(undefined, intent, now);
    if (state.status !== 'draft') await assertPublishable(scope, entity, null, input);
    const id = await mapperFor(entity).insert(scope.tx, input, state, now);
    await replaceUsages(scope.tx, entity, id, mediaRefsOf(entity, input));
    await recordRevision(scope, entity, id, 1, input, now);
    scope.audit({
      action: 'content.create',
      entity,
      entityId: id,
      metadata: { slug: rule.slug(input), status: state.status },
    });
    invalidate(scope, entity, id);
    return { id, version: 1, ...state, notices: [] };
  }

  async function update<Entity extends ContentEntity>(
    scope: MutationScope,
    request: SaveRequest<Entity> & { id: string },
    input: ContentInputs[Entity],
    now: Date,
    extra: Record<string, unknown> = {},
  ): Promise<SaveOutcome> {
    const { entity, id, intent } = request;
    const rule = ruleFor(entity);
    const mapper = mapperFor(entity);
    const meta = await lockCurrent(scope, entity, id, request.version);
    if (meta.deletedAt !== null) {
      throw new ConflictError('Konten ini ada di Sampah. Pulihkan sebelum mengubahnya.');
    }
    const before = await mapper.load(scope.tx, id);
    if (before === undefined) throw new NotFoundError(entityInfo[entity].label);
    const autosave = request.autosave === true;
    if (autosave && (meta.status !== 'draft' || intent.kind !== 'save')) {
      throw new ConflictError('Simpan otomatis hanya berlaku untuk draf.');
    }
    const problems = rule.editProblems?.(before, input) ?? {};
    if (Object.keys(problems).length > 0) throw new ValidationError(problems);
    const slug = rule.slug(input);
    await assertSlugFree(scope, entity, slug, id);
    await assertMedia(scope, entity, input);
    const state = nextState(meta, intent, now);
    if (state.status === 'published' || state.status === 'scheduled') {
      await assertPublishable(scope, entity, id, input);
    }
    await ensureBaseline(scope, entity, meta, before, now);
    await mapper.update(scope.tx, id, input, state, now);
    const version = meta.version + 1;
    await replaceUsages(scope.tx, entity, id, mediaRefsOf(entity, input));
    if (!autosave) await recordRevision(scope, entity, id, version, input, now);
    const saveAction = autosave ? 'content.autosave' : 'content.update';
    scope.audit({
      action: intent.kind === 'save' ? saveAction : `content.${intent.kind}`,
      entity,
      entityId: id,
      metadata: {
        version,
        status: { from: meta.status, to: state.status },
        diff: auditDiff(before, input),
        ...rule.auditExtra?.(before, input),
        ...extra,
      },
    });
    invalidate(scope, entity, id);
    const notices =
      slug !== null && meta.slug !== null && slug !== meta.slug && wasPublic(meta, now)
        ? await moveSlug(scope, entity, { id, from: meta.slug, to: slug }, now)
        : [];
    const saved = notices.length > 0 ? await getMeta(scope.tx, entity, id) : undefined;
    return { id, version: saved?.version ?? version, ...state, notices };
  }

  async function applyTransition(
    scope: MutationScope,
    entity: ContentEntity,
    id: string,
    version: number | null,
    transition: Transition,
    now: Date,
  ): Promise<SaveOutcome> {
    const meta = await lockCurrent(scope, entity, id, version);
    const inTrash = meta.deletedAt !== null;
    if (transition.kind === 'restore' ? !inTrash : inTrash) {
      throw new ConflictError(
        inTrash ? 'Konten ini ada di Sampah.' : 'Konten ini tidak ada di Sampah.',
      );
    }
    const notices: string[] = [];
    const patch: Parameters<typeof patchState>[4] = {};
    if (transition.kind === 'publish' || transition.kind === 'schedule') {
      const input = await mapperFor(entity).load(scope.tx, id);
      if (input === undefined) throw new NotFoundError(entityInfo[entity].label);
      await assertPublishable(scope, entity, id, input);
      Object.assign(patch, nextState(meta, transition, now));
    } else if (transition.kind === 'withdraw') {
      Object.assign(patch, nextState(meta, transition, now));
    } else if (transition.kind === 'trash') {
      patch.deletedAt = now;
      const path = meta.slug === null ? null : publicPathFor(entity, meta.slug);
      if (path !== null && wasPublic(meta, now) && meta.status !== 'draft') {
        notices.push(`${path} pernah terbit. Pertimbangkan membuat redirect atau kode 410.`);
      }
    } else {
      patch.deletedAt = null;
      Object.assign(patch, nextState(meta, { kind: 'withdraw' }, now));
      if (meta.slug !== null) {
        const slug = await freeSlug(scope, entity, meta.slug, id);
        if (slug !== meta.slug) {
          patch.slug = slug;
          notices.push(`Slug ${meta.slug} sudah dipakai, jadi diganti menjadi ${slug}.`);
        }
      }
    }
    const next = await patchState(scope.tx, entity, id, meta.version, patch, now);
    if (next === undefined) throw new ConflictError(STALE_MESSAGE);
    scope.audit({
      action: `content.${transition.kind}`,
      entity,
      entityId: id,
      metadata: {
        version: next,
        status: { from: meta.status, to: patch.status ?? meta.status },
        ...(patch.slug === undefined ? {} : { slug: { from: meta.slug, to: patch.slug } }),
      },
    });
    invalidate(scope, entity, id);
    return {
      id,
      version: next,
      status: patch.status ?? meta.status,
      publishedAt: patch.publishedAt === undefined ? meta.publishedAt : patch.publishedAt,
      notices,
    };
  }

  async function freeSlug(
    scope: MutationScope,
    entity: ContentEntity,
    slug: string,
    id: string,
  ): Promise<string> {
    if ((await slugOwner(scope.tx, entity, slug, id)) === undefined) return slug;
    for (let suffix = 2; suffix <= 1000; suffix += 1) {
      const candidate = withSlugSuffix(slug, suffix);
      if ((await slugOwner(scope.tx, entity, candidate, id)) === undefined) return candidate;
    }
    throw new ConflictError('Tidak ada slug pengganti yang tersedia.');
  }

  async function purgeOne(
    scope: MutationScope,
    entity: ContentEntity,
    id: string,
    version: number | null,
  ): Promise<void> {
    const meta = await lockCurrent(scope, entity, id, version);
    if (meta.deletedAt === null) {
      throw new ConflictError('Pindahkan ke Sampah dahulu sebelum menghapus permanen.');
    }
    await replaceUsages(scope.tx, entity, id, []);
    if (revisionLimit(entity) !== null) {
      await deleteRevisions(scope.tx, { entityType: entity, entityId: id });
    }
    if (!(await deleteForever(scope.tx, entity, id))) throw new ConflictError(STALE_MESSAGE);
    scope.audit({
      action: 'content.purge',
      entity,
      entityId: id,
      metadata: { slug: meta.slug },
    });
    invalidate(scope, entity, id);
  }

  async function transition(
    actor: Actor,
    target: { entity: ContentEntity; id: string; version: number | null },
    change: Transition,
  ): Promise<SaveOutcome> {
    const now = clock.now();
    return uow.mutate(actor, (scope) =>
      applyTransition(scope, target.entity, target.id, target.version, change, now),
    );
  }

  return {
    list: (entity: ContentEntity, query: ContentListQuery): Promise<Page<ContentListItem>> =>
      listContent(uow.read, entity, query),

    meta: async (entity: ContentEntity, id: string): Promise<RecordMeta> => {
      assertId(entity, id);
      const meta = await getMeta(uow.read, entity, id);
      if (meta === undefined) throw new NotFoundError(entityInfo[entity].label);
      return meta;
    },

    detail: async <Entity extends ContentEntity>(
      entity: Entity,
      id: string,
    ): Promise<ContentDetail<Entity>> => {
      assertId(entity, id);
      const [meta, input] = await Promise.all([
        getMeta(uow.read, entity, id),
        mapperFor(entity).load(uow.read, id),
      ]);
      if (meta === undefined || input === undefined) {
        throw new NotFoundError(entityInfo[entity].label);
      }
      const [issues, revisions] = await Promise.all([
        publishIssues(uow.read, { entity, id, input }, siteHost),
        entityInfo[entity].revisioned
          ? listRevisions(uow.read, { entityType: entity, entityId: id })
          : Promise.resolve([]),
      ]);
      return { meta, input, issues, revisions };
    },

    check: async (
      entity: ContentEntity,
      id: string | null,
      raw: unknown,
    ): Promise<PublishIssue[]> => {
      const parsed = contentInputSchemas[entity].safeParse(raw);
      if (parsed.success) {
        return publishIssues(uow.read, { entity, id, input: parsed.data }, siteHost);
      }
      return Object.entries(validationErrorFromZod(parsed.error).fieldErrors).map(
        ([field, messages]) => ({
          id: 'isian',
          level: 'error',
          field,
          message: `${fieldLabel(field)}: ${messages.join(', ')}.`,
        }),
      );
    },

    save: async <Entity extends ContentEntity>(
      actor: Actor,
      request: SaveRequest<Entity>,
    ): Promise<SaveOutcome> => {
      const input = parse(request.entity, request.input);
      const now = clock.now();
      return uow.mutate(actor, (scope) =>
        request.id === null
          ? create(scope, request, input, now)
          : update(scope, { ...request, id: request.id }, input, now),
      );
    },

    transition,

    bulk: async (
      actor: Actor,
      entity: ContentEntity,
      items: readonly { id: string; version: number }[],
      change: Transition,
    ): Promise<BulkOutcome> => {
      if (items.length === 0 || items.length > MAX_BULK) {
        throw new ValidationError({ items: [`Pilih 1 sampai ${MAX_BULK} konten.`] });
      }
      const outcome: BulkOutcome = { done: 0, failed: [] };
      for (const { id, version } of items) {
        try {
          await transition(actor, { entity, id, version }, change);
          outcome.done += 1;
        } catch (error) {
          if (!(error instanceof AppError)) throw error;
          const meta = await getMeta(uow.read, entity, id);
          const reason =
            error instanceof ValidationError
              ? Object.values(error.fieldErrors).flat().join(' ')
              : error.publicMessage;
          outcome.failed.push({ id, title: meta?.title ?? 'Tidak ditemukan', reason });
        }
      }
      return outcome;
    },

    purge: async (
      actor: Actor,
      target: { entity: ContentEntity; id: string; version: number },
    ): Promise<void> => {
      await uow.mutate(actor, (scope) => purgeOne(scope, target.entity, target.id, target.version));
    },

    reorder: async (
      actor: Actor,
      entity: ContentEntity,
      items: readonly { id: string; version: number }[],
    ): Promise<number> => {
      if (!entityInfo[entity].ordered) {
        throw new ValidationError({
          items: [`${entityInfo[entity].label} tidak memakai urutan manual.`],
        });
      }
      const now = clock.now();
      return uow.mutate(actor, async (scope) => {
        const moved = await setSortOrder(scope.tx, entity, items, now);
        if (moved === undefined) {
          throw new ConflictError(
            'Daftar ini sudah berubah di tempat lain. Muat urutan terbaru, lalu susun lagi.',
          );
        }
        scope.audit({ action: 'content.reorder', entity, metadata: { moved } });
        scope.invalidate(cacheTags.entity(entity));
        return moved;
      });
    },

    revision: async (
      entity: ContentEntity,
      id: string,
      revisionId: string,
    ): Promise<{ version: number; snapshot: Record<string, unknown> }> => {
      assertId(entity, id);
      assertId(entity, revisionId);
      const revision = await findRevision(
        uow.read,
        { entityType: entity, entityId: id },
        revisionId,
      );
      if (revision === undefined) throw new NotFoundError('Versi');
      return revision;
    },

    restoreRevision: async (
      actor: Actor,
      target: { entity: ContentEntity; id: string; version: number; revisionId: string },
    ): Promise<SaveOutcome> => {
      const { entity, id, version, revisionId } = target;
      assertId(entity, id);
      assertId(entity, revisionId);
      const now = clock.now();
      return uow.mutate(actor, async (scope) => {
        const revision = await findRevision(
          scope.tx,
          { entityType: entity, entityId: id },
          revisionId,
        );
        if (revision === undefined) throw new NotFoundError('Versi');
        const input = parse(entity, revision.snapshot);
        return update(scope, { entity, id, version, input, intent: { kind: 'save' } }, input, now, {
          restoredFromVersion: revision.version,
        });
      });
    },

    publishDue: async (actor: Actor, entity: ContentEntity, limit: number): Promise<number> => {
      const now = clock.now();
      if ((await countDue(uow.read, entity, now)) === 0) return 0;
      return uow.mutate(actor, async (scope) => {
        const due = await dueScheduled(scope.tx, entity, now, limit);
        for (const meta of due) {
          await patchState(scope.tx, entity, meta.id, meta.version, { status: 'published' }, now);
          scope.audit({
            action: 'content.publish_due',
            entity,
            entityId: meta.id,
            metadata: { scheduledFor: meta.publishedAt?.toISOString() ?? null },
          });
          invalidate(scope, entity, meta.id);
        }
        if (due.length === 0) {
          scope.audit({ action: 'content.publish_due', entity, metadata: { published: 0 } });
        }
        return due.length;
      });
    },
  };
}

export type ContentService = ReturnType<typeof createContentService>;
