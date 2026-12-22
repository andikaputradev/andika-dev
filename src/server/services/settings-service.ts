import { auditDiff } from '@/features/content/diff';
import { MAX_REVISIONS } from '@/features/content/entities';
import type { MediaRef } from '@/features/content/rules';
import {
  readSetting,
  settingKeys,
  settingSchemas,
  type SettingKey,
  type SettingValues,
} from '@/features/settings/registry';
import { settingLabels } from '@/features/settings/labels';
import { cacheTags } from '@/lib/routes';
import type { Actor } from '@/server/actor';
import type { Clock } from '@/server/clock';
import {
  ConflictError,
  NotFoundError,
  ValidationError,
  validationErrorFromZod,
} from '@/server/errors';
import { lockUsableImages, replaceUsages } from '@/server/repositories/media-repository';
import {
  findRevision,
  hasRevisions,
  insertRevision,
  listRevisions,
  type RevisionSummary,
} from '@/server/repositories/revision-repository';
import { allSettings, lockSetting, writeSetting } from '@/server/repositories/settings-repository';
import type { UnitOfWork } from '@/server/unit-of-work';

export type SettingEntries = {
  [Key in SettingKey]: { value: SettingValues[Key]; version: number };
};

const ENTITY = 'setting';

function mediaRefs(value: object): MediaRef[] {
  return 'ogMediaId' in value && typeof value.ogMediaId === 'string'
    ? [{ field: 'ogMediaId', mediaId: value.ogMediaId }]
    : [];
}

export function createSettingsService({ uow, clock }: { uow: UnitOfWork; clock: Clock }) {
  async function entries(): Promise<SettingEntries> {
    const rows = new Map((await allSettings(uow.read)).map((row) => [row.key, row]));
    return Object.fromEntries(
      settingKeys.map((key) => {
        const row = rows.get(key);
        return [key, { value: readSetting(key, row?.value), version: row?.version ?? 0 }];
      }),
    ) as SettingEntries;
  }

  async function save(
    actor: Actor,
    request: { key: SettingKey; version: number; value: unknown },
    extra: Record<string, unknown> = {},
  ): Promise<{ version: number }> {
    const { key, version } = request;
    const parsed = settingSchemas[key].safeParse(request.value);
    if (!parsed.success) throw validationErrorFromZod(parsed.error);
    const value: object = parsed.data;
    const now = clock.now();
    return uow.mutate(actor, async (scope) => {
      const current = await lockSetting(scope.tx, key);
      if ((current?.version ?? 0) !== version) {
        throw new ConflictError('Pengaturan sudah diubah di tempat lain. Muat ulang halaman.');
      }
      const refs = mediaRefs(value);
      const usable = await lockUsableImages(
        scope.tx,
        refs.map((ref) => ref.mediaId),
      );
      if (usable.size < refs.length) {
        throw new ValidationError({
          ogMediaId: ['Gambar yang dipilih tidak ada atau sudah dihapus.'],
        });
      }
      const before: object = readSetting(key, current?.value);
      const identity = { entityType: ENTITY, entityId: key };
      if (current !== undefined && !(await hasRevisions(scope.tx, identity))) {
        await insertRevision(
          scope.tx,
          identity,
          {
            version: current.version,
            snapshot: { ...before },
            createdBy: actor.id,
            createdAt: now,
          },
          MAX_REVISIONS,
        );
      }
      const next = await writeSetting(scope.tx, key, version, value, actor.id, now);
      if (next === undefined) {
        throw new ConflictError('Pengaturan sudah diubah di tempat lain. Muat ulang halaman.');
      }
      await replaceUsages(scope.tx, ENTITY, key, refs);
      await insertRevision(
        scope.tx,
        identity,
        { version: next, snapshot: { ...value }, createdBy: actor.id, createdAt: now },
        MAX_REVISIONS,
      );
      scope.audit({
        action: 'setting.update',
        entity: ENTITY,
        entityId: key,
        metadata: { version: next, diff: auditDiff(before, value), ...extra },
      });
      scope.invalidate(cacheTags.settings);
      return { version: next };
    });
  }

  return {
    entries,

    values: async (): Promise<SettingValues> => {
      const all = await entries();
      return Object.fromEntries(
        settingKeys.map((key) => [key, all[key].value]),
      ) as unknown as SettingValues;
    },

    save: (actor: Actor, request: { key: SettingKey; version: number; value: unknown }) =>
      save(actor, request),

    revisions: (key: SettingKey): Promise<RevisionSummary[]> =>
      listRevisions(uow.read, { entityType: ENTITY, entityId: key }),

    restore: async (
      actor: Actor,
      request: { key: SettingKey; version: number; revisionId: string },
    ): Promise<{ version: number }> => {
      const revision = await findRevision(
        uow.read,
        { entityType: ENTITY, entityId: request.key },
        request.revisionId,
      );
      if (revision === undefined) {
        throw new NotFoundError(`Versi ${settingLabels[request.key]}`);
      }
      return save(
        actor,
        { key: request.key, version: request.version, value: revision.snapshot },
        { restoredFromVersion: revision.version },
      );
    },
  };
}

export type SettingsService = ReturnType<typeof createSettingsService>;
