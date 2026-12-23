import { z } from 'zod';
import { serviceCategoryLabels } from '@/features/content/entities';
import { csvRow } from '@/features/leads/csv';
import {
  leadExportSchema,
  type LeadExportInput,
  type LeadFilterInput,
} from '@/features/leads/schemas';
import {
  canMoveLead,
  leadColumnLabels,
  leadStatusLabels,
  replyLink,
  type LeadExportColumn,
  type LeadStatus,
} from '@/features/leads/model';
import { endOfDay, startOfDay } from '@/lib/time';
import type { Actor } from '@/server/actor';
import type { Clock } from '@/server/clock';
import { ConflictError, ForbiddenError, NotFoundError } from '@/server/errors';
import {
  clearIpHashes,
  countLeads,
  deleteExpiredLeads,
  deleteLead,
  findLead,
  insertLeadNote,
  leadBatch,
  leadNotesOf,
  leadStats,
  listLeads,
  moveLead,
  type LeadCursor,
  type LeadFilter,
  type LeadNoteRecord,
  type LeadRecord,
} from '@/server/repositories/lead-repository';
import type { PageRequest } from '@/server/repositories/pagination';
import { openPayload, signPayload } from '@/server/security/signed-token';
import type { UnitOfWork } from '@/server/unit-of-work';

const EXPORT_PURPOSE = 'ekspor-leads';
const EXPORT_TTL_MS = 2 * 60_000;
const EXPORT_BATCH = 200;
const RETENTION_BATCH = 500;
const IP_HASH_DAYS = 30;

const exportTokenSchema = leadExportSchema.extend({
  sessionId: z.string().min(1),
  snapshotAt: z.iso.datetime(),
  exp: z.number().int(),
});

interface LeadServiceDeps {
  uow: UnitOfWork;
  clock: Clock;
  tokenSecret: string;
}

export interface LeadDetail {
  lead: LeadRecord;
  notes: LeadNoteRecord[];
  replyUrl: string | null;
}

function toFilter(input: LeadFilterInput): LeadFilter {
  return {
    q: input.q,
    status: input.status,
    from: input.from === null ? null : startOfDay(input.from),
    until: input.until === null ? null : endOfDay(input.until),
    utm: input.utm,
  };
}

function cellFor(lead: LeadRecord, column: LeadExportColumn): string | null {
  switch (column) {
    case 'createdAt':
      return lead.createdAt.toISOString();
    case 'status':
      return leadStatusLabels[lead.status];
    case 'serviceCategory':
      return lead.serviceCategory === null ? null : serviceCategoryLabels[lead.serviceCategory];
    default:
      return lead[column];
  }
}

function replyMessage(lead: LeadRecord, brandName: string): string {
  const firstName = lead.name.trim().split(/\s+/)[0] ?? '';
  const topic =
    lead.serviceCategory === null ? '' : ` tentang ${serviceCategoryLabels[lead.serviceCategory]}`;
  return `Halo ${firstName}, saya dari ${brandName}. Terima kasih sudah menghubungi kami${topic}.`;
}

function replyUrlOf(lead: LeadRecord, brandName: string): string | null {
  const message = replyMessage(lead, brandName);
  if (lead.whatsapp !== null) return replyLink(lead.whatsapp, message);
  return lead.email === null
    ? null
    : `mailto:${encodeURIComponent(lead.email)}?subject=${encodeURIComponent(`Balasan dari ${brandName}`)}&body=${encodeURIComponent(message)}`;
}

export function createLeadService({ uow, clock, tokenSecret }: LeadServiceDeps) {
  function assertId(id: string): void {
    if (!z.uuid().safeParse(id).success) throw new NotFoundError('Lead');
  }

  return {
    list: (filter: LeadFilterInput, page: PageRequest) =>
      listLeads(uow.read, toFilter(filter), page),

    stats: () => leadStats(uow.read, clock.now()),

    detail: async (id: string, brandName: string): Promise<LeadDetail> => {
      assertId(id);
      const lead = await findLead(uow.read, id);
      if (lead === undefined) throw new NotFoundError('Lead');
      return {
        lead,
        notes: await leadNotesOf(uow.read, id),
        replyUrl: replyUrlOf(lead, brandName),
      };
    },

    move: async (
      actor: Actor,
      target: { id: string; from: LeadStatus; to: LeadStatus },
    ): Promise<void> => {
      const { id, from, to } = target;
      if (!canMoveLead(from, to)) {
        throw new ConflictError(
          `Status ${leadStatusLabels[from]} tidak dapat langsung menjadi ${leadStatusLabels[to]}.`,
        );
      }
      await uow.mutate(actor, async (scope) => {
        if (!(await moveLead(scope.tx, id, from, to, clock.now()))) {
          throw new ConflictError('Status lead sudah berubah di tempat lain. Muat ulang halaman.');
        }
        scope.audit({
          action: 'lead.status',
          entity: 'lead',
          entityId: id,
          metadata: { from, to },
        });
      });
    },

    addNote: async (actor: Actor, id: string, note: string): Promise<void> => {
      await uow.mutate(actor, async (scope) => {
        if ((await findLead(scope.tx, id)) === undefined) throw new NotFoundError('Lead');
        await insertLeadNote(scope.tx, { leadId: id, note, createdBy: actor.id });
        scope.audit({ action: 'lead.note', entity: 'lead', entityId: id });
      });
    },

    remove: async (actor: Actor, id: string): Promise<void> => {
      await uow.mutate(actor, async (scope) => {
        if (!(await deleteLead(scope.tx, id))) throw new NotFoundError('Lead');
        scope.audit({ action: 'lead.delete', entity: 'lead', entityId: id });
      });
    },

    prepareExport: async (
      actor: Actor,
      input: LeadExportInput,
    ): Promise<{ token: string; rows: number }> => {
      const now = clock.now();
      const filter = toFilter(input.filter);
      const until = filter.until !== null && filter.until < now ? filter.until : now;
      const rows = await uow.mutate(actor, async (scope) => {
        const total = await countLeads(scope.tx, { ...filter, until });
        scope.audit({
          action: 'lead.export',
          entity: 'lead',
          metadata: { rows: total, columns: input.columns },
        });
        return total;
      });
      const token = signPayload(tokenSecret, EXPORT_PURPOSE, {
        ...input,
        sessionId: actor.sessionId,
        snapshotAt: now.toISOString(),
        exp: now.getTime() + EXPORT_TTL_MS,
      });
      return { token, rows };
    },

    exportRows: (token: string, sessionId: string): AsyncGenerator<string> => {
      const parsed = exportTokenSchema.safeParse(openPayload(tokenSecret, EXPORT_PURPOSE, token));
      if (
        !parsed.success ||
        parsed.data.sessionId !== sessionId ||
        parsed.data.exp <= clock.now().getTime()
      ) {
        throw new ForbiddenError();
      }
      const { columns, snapshotAt } = parsed.data;
      const base = toFilter(parsed.data.filter);
      const snapshot = new Date(snapshotAt);
      const filter = {
        ...base,
        until: base.until !== null && base.until < snapshot ? base.until : snapshot,
      };
      return (async function* stream() {
        yield `\uFEFF${csvRow(columns.map((column) => leadColumnLabels[column]))}`;
        let after: LeadCursor | null = null;
        for (;;) {
          const batch = await leadBatch(uow.read, filter, after, EXPORT_BATCH);
          if (batch.length > 0) {
            yield batch
              .map((lead) => csvRow(columns.map((column) => cellFor(lead, column))))
              .join('');
          }
          const last = batch.at(-1);
          if (last === undefined || batch.length < EXPORT_BATCH) return;
          after = last;
        }
      })();
    },

    forgetNetworks: async (actor: Actor): Promise<number> =>
      uow.mutate(actor, async (scope) => {
        const before = new Date(clock.now().getTime() - IP_HASH_DAYS * 86_400_000);
        const cleared = await clearIpHashes(scope.tx, before);
        scope.audit({ action: 'lead.ip_cleared', entity: 'lead', metadata: { cleared } });
        return cleared;
      }),

    purgeExpired: async (actor: Actor): Promise<number> => {
      let total = 0;
      for (;;) {
        const removed = await uow.mutate(actor, async (scope) => {
          const count = await deleteExpiredLeads(scope.tx, clock.now(), RETENTION_BATCH);
          scope.audit({ action: 'lead.retention', entity: 'lead', metadata: { deleted: count } });
          return count;
        });
        total += removed;
        if (removed < RETENTION_BATCH) return total;
      }
    },
  };
}

export type LeadService = ReturnType<typeof createLeadService>;
