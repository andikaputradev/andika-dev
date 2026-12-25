import { TRASH_RETENTION_DAYS } from '@/features/content/entities';
import type { MediaKind } from '@/lib/media/limits';
import {
  assertPublicIdInEnv,
  ForeignMediaError,
  namespacePrefix,
  type MediaNamespace,
} from '@/lib/media/public-id';
import { cacheTags, contentEntities } from '@/lib/routes';
import { systemActor, type Actor } from '@/server/actor';
import type { Clock } from '@/server/clock';
import type { AppLogger } from '@/server/logging/logger';
import type { JobLock } from '@/server/ports/job-lock';
import type { MediaStorage } from '@/server/ports/media-storage';
import { expiredTrash } from '@/server/repositories/content/lifecycle';
import {
  deleteRunsBefore,
  lastSuccessful,
  latestRuns,
  type JobRun,
} from '@/server/repositories/job-repository';
import {
  deleteConsumedIntentsBefore,
  deleteIntents,
  deleteMediaRow,
  intentPublicIds,
  lockMedia,
  mediaAfter,
  mediaByPublicIds,
  purgeCandidates,
  recordPurgeFailure,
  staleIntents,
  usagesOf,
  type MediaRecord,
} from '@/server/repositories/media-repository';
import { deleteWindowsBefore } from '@/server/repositories/rate-limit-repository';
import type { ContentService } from '@/server/services/content/content-service';
import type { LeadOutboxService } from '@/server/services/lead-outbox-service';
import type { MeasurementService } from '@/server/services/measurement-service';
import type { SearchSubmissionService } from '@/server/services/search-submission-service';
import type { LeadService } from '@/server/services/lead-service';
import type { UnitOfWork } from '@/server/unit-of-work';

const DAY_MS = 86_400_000;
const BATCH = 50;
const REPORT_LIMIT = 50;

export const jobNames = [
  'publish-due',
  'purge-media',
  'retention-leads',
  'reconcile-media',
  'prune-intents',
  'lead-outbox',
  'search-notify',
] as const;
export type JobName = (typeof jobNames)[number];

export const jobLabels: Record<JobName, string> = {
  'publish-due': 'Terbitkan jadwal',
  'purge-media': 'Kosongkan Sampah',
  'retention-leads': 'Retensi leads dan pengukuran',
  'reconcile-media': 'Pencocokan media',
  'prune-intents': 'Bersihkan unggahan yatim',
  'lead-outbox': 'Kirim notifikasi lead',
  'search-notify': 'Kabari mesin pencari',
};

const leaseSeconds: Record<JobName, number> = {
  'publish-due': 120,
  'purge-media': 280,
  'retention-leads': 280,
  'reconcile-media': 280,
  'prune-intents': 280,
  'lead-outbox': 120,
  'search-notify': 120,
};

export type JobResult =
  | { status: 'succeeded'; counts: Record<string, unknown> }
  | { status: 'skipped' }
  | { status: 'failed' };

export interface MediaHealth {
  checkedAt: string;
  stored: number;
  registered: number;
  orphanAssets: string[];
  orphanTotal: number;
  missingAssets: string[];
  missingTotal: number;
}

interface JobServiceDeps {
  uow: UnitOfWork;
  lock: JobLock;
  clock: Clock;
  logger: AppLogger;
  storage: MediaStorage;
  namespace: MediaNamespace;
  videoEnabled: boolean;
  content: ContentService;
  leads: LeadService;
  leadOutbox: LeadOutboxService;
  measurement: MeasurementService;
  searchSubmission: SearchSubmissionService;
}

export function isJobName(value: string): value is JobName {
  return (jobNames as readonly string[]).includes(value);
}

export function createJobService(deps: JobServiceDeps) {
  const { uow, lock, clock, logger, storage, namespace, videoEnabled } = deps;
  const { content, leads, leadOutbox, measurement, searchSubmission } = deps;
  const kinds: MediaKind[] = videoEnabled ? ['image', 'video'] : ['image'];

  async function publishDue(actor: Actor): Promise<Record<string, unknown>> {
    const counts: Record<string, number> = {};
    for (const entity of contentEntities) {
      counts[entity] = await content.publishDue(actor, entity, 100);
    }
    return counts;
  }

  async function purgeContent(actor: Actor, cutoff: Date): Promise<number> {
    let removed = 0;
    for (const entity of contentEntities) {
      for (const meta of await expiredTrash(uow.read, entity, cutoff, BATCH)) {
        await content.purge(actor, { entity, id: meta.id, version: meta.version });
        removed += 1;
      }
    }
    return removed;
  }

  async function purgeOneMedia(
    actor: Actor,
    candidate: MediaRecord,
    cutoff: Date,
  ): Promise<'deleted' | 'skipped' | 'foreign' | 'failed'> {
    try {
      assertPublicIdInEnv(candidate.publicId, namespace);
    } catch (error) {
      if (error instanceof ForeignMediaError) return 'foreign';
      throw error;
    }
    try {
      return await uow.mutate(actor, async (scope) => {
        const record = await lockMedia(scope.tx, candidate.id);
        const stillPurgeable =
          record?.deletedAt != null &&
          record.deletedAt < cutoff &&
          (await usagesOf(scope.tx, candidate.id)).length === 0;
        if (!stillPurgeable) {
          scope.audit({ action: 'media.purge_skipped', entity: 'media', entityId: candidate.id });
          return 'skipped';
        }
        const outcome = await storage.destroy(record.publicId, record.resourceType);
        await deleteMediaRow(scope.tx, record.id);
        scope.audit({
          action: 'media.purge',
          entity: 'media',
          entityId: record.id,
          metadata: { publicId: record.publicId, storage: outcome },
        });
        scope.invalidate(cacheTags.media);
        return 'deleted';
      });
    } catch (error) {
      logger.warn({ err: error, mediaId: candidate.id }, 'Penghapusan aset media gagal');
      await uow.mutate(actor, async (scope) => {
        await recordPurgeFailure(scope.tx, candidate.id, clock.now());
        scope.audit({ action: 'media.purge_failed', entity: 'media', entityId: candidate.id });
      });
      return 'failed';
    }
  }

  async function purgeTrash(actor: Actor): Promise<Record<string, unknown>> {
    const now = clock.now();
    const cutoff = new Date(now.getTime() - TRASH_RETENTION_DAYS * DAY_MS);
    const counts = {
      content: await purgeContent(actor, cutoff),
      deleted: 0,
      skipped: 0,
      foreign: 0,
      failed: 0,
    };
    for (const candidate of await purgeCandidates(uow.read, cutoff, now, BATCH)) {
      counts[await purgeOneMedia(actor, candidate, cutoff)] += 1;
    }
    return counts;
  }

  async function pruneIntents(actor: Actor): Promise<Record<string, unknown>> {
    const now = clock.now();
    const stale = await staleIntents(uow.read, new Date(now.getTime() - DAY_MS), BATCH);
    const registered = await mediaByPublicIds(
      uow.read,
      stale.map((intent) => intent.publicId),
    );
    const cleared: string[] = [];
    let destroyed = 0;
    let failed = 0;
    for (const intent of stale) {
      if (!registered.has(intent.publicId)) {
        try {
          assertPublicIdInEnv(intent.publicId, namespace);
          if ((await storage.destroy(intent.publicId, intent.kind)) === 'deleted') destroyed += 1;
        } catch (error) {
          failed += 1;
          logger.warn({ err: error, intentId: intent.id }, 'Pembersihan niat unggah gagal');
          continue;
        }
      }
      cleared.push(intent.id);
    }
    const consumedBefore = new Date(now.getTime() - 30 * DAY_MS);
    const intents = await uow.mutate(actor, async (scope) => {
      const removed =
        (await deleteIntents(scope.tx, cleared)) +
        (await deleteConsumedIntentsBefore(scope.tx, consumedBefore));
      scope.audit({
        action: 'media.prune_intents',
        entity: 'media',
        metadata: { removed, destroyed, failed },
      });
      return removed;
    });
    const windows = await deleteWindowsBefore(uow.read, new Date(now.getTime() - 2 * DAY_MS));
    const runs = await deleteRunsBefore(uow.read, new Date(now.getTime() - 90 * DAY_MS));
    return { intents, destroyed, failed, windows, runs };
  }

  async function storedIds(kind: MediaKind): Promise<Set<string>> {
    const ids = new Set<string>();
    let cursor: string | null = null;
    do {
      const page = await storage.listByPrefix(namespacePrefix(namespace), kind, cursor);
      for (const resource of page.resources) ids.add(resource.publicId);
      cursor = page.nextCursor;
    } while (cursor !== null);
    return ids;
  }

  async function registeredIds(): Promise<Set<string>> {
    const ids = new Set<string>();
    let after: string | null = null;
    for (;;) {
      const rows = await mediaAfter(uow.read, namespacePrefix(namespace), after, 500);
      for (const row of rows) ids.add(row.publicId);
      const last = rows.at(-1);
      if (last === undefined || rows.length < 500) return ids;
      after = last.id;
    }
  }

  async function reconcile(): Promise<Record<string, unknown>> {
    const stored = new Set<string>();
    for (const kind of kinds) {
      for (const id of await storedIds(kind)) stored.add(id);
    }
    const registered = await registeredIds();
    const unknown = [...stored].filter((id) => !registered.has(id));
    const pending = await intentPublicIds(uow.read, unknown);
    const orphans = unknown.filter((id) => !pending.has(id)).sort();
    const missing = [...registered].filter((id) => !stored.has(id)).sort();
    const report: MediaHealth = {
      checkedAt: clock.now().toISOString(),
      stored: stored.size,
      registered: registered.size,
      orphanAssets: orphans.slice(0, REPORT_LIMIT),
      orphanTotal: orphans.length,
      missingAssets: missing.slice(0, REPORT_LIMIT),
      missingTotal: missing.length,
    };
    return { ...report };
  }

  const runners: Record<JobName, (actor: Actor) => Promise<Record<string, unknown>>> = {
    'publish-due': publishDue,
    'purge-media': purgeTrash,
    'retention-leads': async (actor) => ({
      deleted: await leads.purgeExpired(actor),
      networksForgotten: await leads.forgetNetworks(actor),
      deliveriesForgotten: await leadOutbox.forgetSent(),
      measurementsForgotten: await measurement.forgetOld(),
    }),
    'reconcile-media': reconcile,
    'prune-intents': pruneIntents,
    'lead-outbox': () => leadOutbox.deliverDue(),
    'search-notify': () => searchSubmission.submitChanges(),
  };

  async function run(job: JobName): Promise<JobResult> {
    const lease = await lock.acquire(job, leaseSeconds[job]);
    if (lease === undefined) return { status: 'skipped' };
    try {
      const counts = await runners[job](systemActor(job));
      await lock.finish(lease, { status: 'succeeded', counts });
      logger.info({ job, counts }, 'Job terjadwal selesai');
      return { status: 'succeeded', counts };
    } catch (error) {
      logger.error({ err: error, job }, 'Job terjadwal gagal');
      await lock.finish(lease, {
        status: 'failed',
        counts: {},
        error: error instanceof Error ? error.name : 'Galat tidak dikenal',
      });
      return { status: 'failed' };
    }
  }

  return {
    run,

    runManually: async (actor: Actor, job: JobName): Promise<JobResult> => {
      const result = await run(job);
      await uow.mutate(actor, ({ audit }) => {
        audit({
          action: 'job.manual_run',
          entity: 'job',
          entityId: job,
          metadata: { status: result.status },
        });
        return Promise.resolve();
      });
      return result;
    },

    latest: async (): Promise<Map<string, JobRun>> =>
      new Map((await latestRuns(uow.read)).map((run) => [run.job, run])),

    mediaHealth: async (): Promise<MediaHealth | null> => {
      const run = await lastSuccessful(uow.read, 'reconcile-media');
      return run === undefined ? null : (run.counts as unknown as MediaHealth);
    },
  };
}
