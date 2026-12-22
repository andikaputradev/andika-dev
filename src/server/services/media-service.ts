import { nanoid } from 'nanoid';
import { auditDiff } from '@/features/content/diff';
import type {
  RegisterMediaInput,
  UpdateMediaInput,
  UploadIntentInput,
} from '@/features/media/schemas';
import type { MediaDto } from '@/features/media/model';
import { allowedFormats, mediaLimits, mediaViolations } from '@/lib/media/limits';
import {
  assertPublicIdInEnv,
  buildPublicId,
  cleanDisplayName,
  isPublicIdInEnv,
  type MediaNamespace,
} from '@/lib/media/public-id';
import { cacheTags, contentEntities } from '@/lib/routes';
import type { Actor } from '@/server/actor';
import type { Clock } from '@/server/clock';
import { AppError, ConflictError, NotFoundError, ValidationError } from '@/server/errors';
import type { AppLogger } from '@/server/logging/logger';
import type { MediaStorage, SignedUpload, UsageReport } from '@/server/ports/media-storage';
import { metaByIds } from '@/server/repositories/content/lifecycle';
import {
  findIntent,
  findMedia,
  findMediaByIds,
  insertIntent,
  insertMedia,
  listMedia,
  lockMedia,
  mediaTotals,
  settleIntent,
  updateMedia,
  usagesOf,
  type IntentRecord,
  type MediaListItem,
  type MediaListQuery,
  type MediaPatch,
  type MediaRecord,
} from '@/server/repositories/media-repository';
import type { Page } from '@/server/repositories/pagination';
import type { UnitOfWork } from '@/server/unit-of-work';

const INTENT_MINUTES = 15;
const USAGE_CACHE_MS = 60 * 60 * 1000;

export interface UploadTicket extends SignedUpload {
  intentId: string;
  publicId: string;
}

export interface UsedIn {
  entityType: string;
  entityId: string;
  field: string;
  title: string;
  trashed: boolean;
}

export interface UsageMeter {
  report: UsageReport | null;
  level: 'normal' | 'warning' | 'critical' | 'unknown';
  checkedAt: Date;
}

interface MediaServiceDeps {
  uow: UnitOfWork;
  storage: MediaStorage;
  clock: Clock;
  logger: AppLogger;
  namespace: MediaNamespace;
  videoEnabled: boolean;
  uploadsEnabled: boolean;
}

function toMediaDto(record: MediaRecord): MediaDto {
  return {
    id: record.id,
    publicId: record.publicId,
    cldVersion: record.cldVersion,
    kind: record.resourceType,
    format: record.format,
    bytes: record.bytes,
    width: record.width,
    height: record.height,
    displayName: record.displayName,
    altText: record.altText,
    caption: record.caption,
    credit: record.credit,
    isDecorative: record.isDecorative,
    blurDataUrl: record.blurDataUrl,
    version: record.version,
    createdAt: record.createdAt.toISOString(),
    deletedAt: record.deletedAt?.toISOString() ?? null,
  };
}

function usageLevel(report: UsageReport | null): UsageMeter['level'] {
  if (report === null || report.usedPercent === null) return 'unknown';
  if (report.usedPercent >= 90) return 'critical';
  if (report.usedPercent >= 70) return 'warning';
  return 'normal';
}

export function createMediaService(deps: MediaServiceDeps) {
  const { uow, storage, clock, logger, namespace, videoEnabled, uploadsEnabled } = deps;
  let cachedMeter: UsageMeter | undefined;

  function deliverable(record: MediaRecord): MediaDto {
    assertPublicIdInEnv(record.publicId, namespace);
    return toMediaDto(record);
  }

  async function settle(
    actor: Actor,
    intent: IntentRecord,
    status: 'failed' | 'orphaned',
    reasons: readonly string[],
  ): Promise<void> {
    await uow.mutate(actor, async (scope) => {
      await settleIntent(scope.tx, intent.id, status, clock.now());
      scope.audit({
        action: `media.intent_${status}`,
        entity: 'media',
        metadata: { publicId: intent.publicId, reasons },
      });
    });
  }

  function assertIntent(
    intent: IntentRecord | undefined,
    actor: Actor,
    publicId: string,
  ): asserts intent is IntentRecord {
    const valid =
      intent !== undefined &&
      intent.createdBy === actor.id &&
      intent.sessionId === actor.sessionId &&
      intent.publicId === publicId;
    if (!valid) throw new NotFoundError('Niat unggah');
    if (intent.status !== 'issued') throw new ConflictError('Unggahan ini sudah diproses.');
    if (intent.expiresAt <= clock.now()) {
      throw new ConflictError('Waktu unggah habis. Ulangi unggahan untuk berkas ini.');
    }
    assertPublicIdInEnv(intent.publicId, namespace);
  }

  async function changeDeletion(
    actor: Actor,
    id: string,
    version: number,
    action: 'trash' | 'restore',
  ): Promise<MediaDto> {
    const now = clock.now();
    return uow.mutate(actor, async (scope) => {
      const record = await lockMedia(scope.tx, id);
      if (record === undefined) throw new NotFoundError('Media');
      if (action === 'trash') {
        const usages = await usagesOf(scope.tx, id);
        if (usages.length > 0) {
          throw new ConflictError(
            `Media masih dipakai di ${usages.length} tempat. Lepaskan dahulu sebelum menghapus.`,
          );
        }
      }
      const patch: MediaPatch =
        action === 'trash'
          ? { deletedAt: now }
          : { deletedAt: null, purgeFailedAt: null, purgeAttempts: 0 };
      const next = await updateMedia(scope.tx, id, version, patch, now);
      if (next === undefined) {
        throw new ConflictError('Media sudah diubah di tempat lain. Muat ulang halaman.');
      }
      scope.audit({ action: `media.${action}`, entity: 'media', entityId: id });
      scope.invalidate(cacheTags.media);
      return deliverable(next);
    });
  }

  return {
    videoEnabled,

    createUploadIntent: async (actor: Actor, input: UploadIntentInput): Promise<UploadTicket> => {
      if (!uploadsEnabled) {
        throw new ConflictError(
          'Unggah media sedang dinonaktifkan sementara. Media yang sudah ada tetap dapat dipakai.',
        );
      }
      const format = input.format.toLowerCase();
      const problems = mediaViolations(
        { kind: input.kind, format, bytes: input.bytes, width: 1, height: 1 },
        { videoEnabled },
      );
      if (problems.length > 0) throw new ValidationError({ file: problems });
      const now = clock.now();
      const publicId = buildPublicId(namespace, input.entity, input.fileName, nanoid(6));
      const displayName = cleanDisplayName(input.fileName);
      const formats = [...allowedFormats(input.kind)];
      const intent = await uow.mutate(actor, async (scope) => {
        const record = await insertIntent(scope.tx, {
          publicId,
          kind: input.kind,
          env: namespace.env,
          entity: input.entity,
          displayName,
          createdBy: actor.id,
          sessionId: actor.sessionId ?? '',
          createdAt: now,
          expiresAt: new Date(now.getTime() + INTENT_MINUTES * 60_000),
          maxBytes: mediaLimits[input.kind].maxBytes,
          allowedFormats: formats,
        });
        scope.audit({
          action: 'media.intent_issued',
          entity: 'media',
          metadata: { publicId, kind: input.kind },
        });
        return record;
      });
      const signed = storage.signUpload({
        publicId,
        kind: input.kind,
        displayName,
        assetFolder: publicId.slice(0, publicId.lastIndexOf('/')),
        allowedFormats: formats,
      });
      return { ...signed, intentId: intent.id, publicId };
    },

    register: async (actor: Actor, input: RegisterMediaInput): Promise<MediaDto> => {
      const intent = await findIntent(uow.read, input.intentId);
      assertIntent(intent, actor, input.publicId);
      const resource = await storage.getResource(intent.publicId, intent.kind);
      if (resource === undefined) {
        throw new ConflictError('Berkas belum diterima penyimpanan. Coba unggah lagi.');
      }
      const problems = mediaViolations(
        {
          kind: intent.kind,
          format: resource.format,
          bytes: resource.bytes,
          width: resource.width,
          height: resource.height,
        },
        { videoEnabled },
      );
      if (
        resource.publicId !== intent.publicId ||
        resource.resourceType !== intent.kind ||
        resource.deliveryType !== 'upload' ||
        !isPublicIdInEnv(resource.publicId, namespace)
      ) {
        problems.push('Berkas tidak cocok dengan izin unggah.');
      }
      if (problems.length > 0) {
        await storage.destroy(intent.publicId, intent.kind);
        await settle(actor, intent, 'failed', problems);
        throw new ValidationError({ file: problems });
      }
      const blurDataUrl =
        intent.kind === 'image'
          ? await storage.fetchBlur(resource.publicId, resource.version)
          : null;
      const now = clock.now();
      try {
        return await uow.mutate(actor, async (scope) => {
          if (!(await settleIntent(scope.tx, intent.id, 'consumed', now))) {
            throw new ConflictError('Unggahan ini sudah diproses.');
          }
          const record = await insertMedia(scope.tx, {
            provider: storage.driver,
            publicId: resource.publicId,
            assetId: resource.assetId,
            resourceType: intent.kind,
            deliveryType: 'upload',
            cldVersion: resource.version,
            format: resource.format,
            bytes: resource.bytes,
            width: resource.width,
            height: resource.height,
            durationSeconds: resource.durationSeconds,
            displayName: intent.displayName,
            altText: input.isDecorative ? null : input.altText,
            caption: input.caption,
            credit: input.credit,
            isDecorative: input.isDecorative,
            blurDataUrl,
            etag: resource.etag,
            uploadedBy: actor.id,
            createdAt: now,
          });
          scope.audit({
            action: 'media.register',
            entity: 'media',
            entityId: record.id,
            metadata: { publicId: record.publicId, bytes: record.bytes, format: record.format },
          });
          scope.invalidate(cacheTags.media);
          return deliverable(record);
        });
      } catch (error) {
        if (!(error instanceof AppError)) {
          await settle(actor, intent, 'orphaned', ['registrasi gagal']).catch(
            (settleError: unknown) => {
              logger.error({ err: settleError }, 'Penandaan niat yatim gagal');
            },
          );
        }
        throw error;
      }
    },

    list: async (
      query: MediaListQuery,
    ): Promise<Page<MediaDto & Pick<MediaListItem, 'usageCount'>>> => {
      const page = await listMedia(uow.read, query);
      return {
        ...page,
        items: page.items.map((item) => ({ ...deliverable(item), usageCount: item.usageCount })),
      };
    },

    byIds: async (ids: readonly string[]): Promise<MediaDto[]> =>
      (await findMediaByIds(uow.read, ids))
        .filter((record) => record.deletedAt === null)
        .map(deliverable),

    detail: async (id: string): Promise<{ media: MediaDto; usedIn: UsedIn[] }> => {
      const record = await findMedia(uow.read, id);
      if (record === undefined) throw new NotFoundError('Media');
      const usages = await usagesOf(uow.read, id);
      const titles = new Map<string, { title: string; trashed: boolean }>();
      for (const entity of contentEntities) {
        const ids = usages
          .filter((usage) => usage.entityType === entity)
          .map((usage) => usage.entityId);
        for (const meta of await metaByIds(uow.read, entity, ids)) {
          titles.set(`${entity}:${meta.id}`, {
            title: meta.title,
            trashed: meta.deletedAt !== null,
          });
        }
      }
      return {
        media: deliverable(record),
        usedIn: usages.map((usage) => ({
          ...usage,
          ...(titles.get(`${usage.entityType}:${usage.entityId}`) ?? {
            title: 'Pengaturan situs',
            trashed: false,
          }),
        })),
      };
    },

    update: async (actor: Actor, input: UpdateMediaInput): Promise<MediaDto> => {
      const now = clock.now();
      return uow.mutate(actor, async (scope) => {
        const before = await lockMedia(scope.tx, input.id);
        if (before === undefined) throw new NotFoundError('Media');
        const patch: MediaPatch = {
          displayName: cleanDisplayName(input.displayName),
          altText: input.isDecorative ? null : input.altText,
          caption: input.caption,
          credit: input.credit,
          isDecorative: input.isDecorative,
        };
        const next = await updateMedia(scope.tx, input.id, input.version, patch, now);
        if (next === undefined) {
          throw new ConflictError('Media sudah diubah di tempat lain. Muat ulang halaman.');
        }
        scope.audit({
          action: 'media.update',
          entity: 'media',
          entityId: input.id,
          metadata: {
            diff: auditDiff(
              Object.fromEntries(
                Object.keys(patch).map((key) => [key, before[key as keyof typeof before]]),
              ),
              patch,
            ),
          },
        });
        scope.invalidate(cacheTags.media);
        return deliverable(next);
      });
    },

    trash: (actor: Actor, id: string, version: number) =>
      changeDeletion(actor, id, version, 'trash'),

    restore: (actor: Actor, id: string, version: number) =>
      changeDeletion(actor, id, version, 'restore'),

    usageMeter: async (): Promise<UsageMeter> => {
      const now = clock.now();
      if (
        cachedMeter !== undefined &&
        now.getTime() - cachedMeter.checkedAt.getTime() < USAGE_CACHE_MS
      ) {
        return cachedMeter;
      }
      try {
        const report = await storage.usage();
        cachedMeter = { report, level: usageLevel(report), checkedAt: now };
        return cachedMeter;
      } catch (error) {
        logger.warn({ err: error }, 'Pemakaian penyimpanan media tidak terbaca');
        return { report: null, level: 'unknown', checkedAt: now };
      }
    },

    totals: () => mediaTotals(uow.read),
  };
}
