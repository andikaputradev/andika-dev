import { serviceCategoryLabels } from '@/features/content/entities';
import type { Actor } from '@/server/actor';
import type { Clock } from '@/server/clock';
import type { AppLogger } from '@/server/logging/logger';
import type { DeliveryResult, LeadNotifier } from '@/server/ports/lead-notifier';
import {
  claimDeliveries,
  countDeliveries,
  deleteSentBefore,
  deliveriesOf,
  failedDeliveries,
  requeueFailed,
  settleDelivery,
  type ClaimedDelivery,
  type FailedDelivery,
  type OutboxStatus,
} from '@/server/repositories/lead-outbox-repository';
import type { UnitOfWork } from '@/server/unit-of-work';

const MINUTE_MS = 60_000;
const LEASE_MS = 2 * MINUTE_MS;
const FAILED_SHOWN = 10;
const CRON_BATCH = 10;
const SENT_RETENTION_MS = 30 * 24 * 60 * MINUTE_MS;

export const MAX_DELIVERY_ATTEMPTS = 8;

export function retryDelay(attempts: number): number {
  return Math.min(5 * MINUTE_MS * 2 ** (attempts - 1), 6 * 60 * MINUTE_MS);
}

interface LeadOutboxDeps {
  uow: UnitOfWork;
  clock: Clock;
  logger: AppLogger;
  notifiers: readonly LeadNotifier[];
  adminOrigin: string;
}

export interface DeliveryOverview {
  channels: LeadNotifier['channel'][];
  totals: Record<OutboxStatus, number>;
  failed: FailedDelivery[];
}

export function createLeadOutboxService(deps: LeadOutboxDeps) {
  const { uow, clock, logger, notifiers, adminOrigin } = deps;
  const byChannel = new Map(notifiers.map((notifier) => [notifier.channel, notifier]));

  async function send(delivery: ClaimedDelivery): Promise<DeliveryResult> {
    const notifier = byChannel.get(delivery.channel);
    if (notifier === undefined) {
      return {
        ok: false,
        retryable: false,
        reason: `${delivery.channel}: saluran belum dikonfigurasi`,
      };
    }
    try {
      return await notifier.notify({
        deliveryId: delivery.id,
        leadId: delivery.leadId,
        serviceLabel:
          delivery.serviceCategory === null
            ? 'Lainnya'
            : serviceCategoryLabels[delivery.serviceCategory],
        receivedAt: delivery.createdAt,
        adminUrl: `${adminOrigin}/admin/leads/${delivery.leadId}`,
      });
    } catch (error) {
      logger.error(
        { err: error, deliveryId: delivery.id },
        'Adaptor notifikasi lead melempar galat',
      );
      return { ok: false, retryable: true, reason: `${delivery.channel}: galat adaptor` };
    }
  }

  async function settle(delivery: ClaimedDelivery): Promise<OutboxStatus> {
    const result = await send(delivery);
    if (result.ok) {
      await settleDelivery(uow.read, delivery.id, { status: 'sent', sentAt: clock.now() });
      return 'sent';
    }
    const { reason } = result;
    const final = !result.retryable || delivery.attempts >= MAX_DELIVERY_ATTEMPTS;
    logger.warn(
      { deliveryId: delivery.id, attempts: delivery.attempts, reason, final },
      'Notifikasi lead belum terkirim',
    );
    await settleDelivery(
      uow.read,
      delivery.id,
      final
        ? { status: 'failed', lastError: reason }
        : {
            status: 'pending',
            lastError: reason,
            nextAttemptAt: new Date(clock.now().getTime() + retryDelay(delivery.attempts)),
          },
    );
    return final ? 'failed' : 'pending';
  }

  return {
    channels: [...byChannel.keys()],

    deliverDue: async (limit = CRON_BATCH): Promise<Record<OutboxStatus, number>> => {
      const now = clock.now();
      const claimed = await claimDeliveries(
        uow.read,
        now,
        new Date(now.getTime() + LEASE_MS),
        limit,
      );
      const totals: Record<OutboxStatus, number> = { pending: 0, sent: 0, failed: 0 };
      for (const status of await Promise.all(claimed.map(settle))) totals[status] += 1;
      return totals;
    },

    forgetSent: () =>
      deleteSentBefore(uow.read, new Date(clock.now().getTime() - SENT_RETENTION_MS)),

    overview: async (): Promise<DeliveryOverview> => {
      const [totals, failed] = await Promise.all([
        countDeliveries(uow.read),
        failedDeliveries(uow.read, FAILED_SHOWN),
      ]);
      return { channels: [...byChannel.keys()], totals, failed };
    },

    deliveriesOf: (leadId: string) => deliveriesOf(uow.read, leadId),

    retryFailed: async (actor: Actor): Promise<number> =>
      uow.mutate(actor, async (scope) => {
        const requeued = await requeueFailed(scope.tx, clock.now());
        scope.audit({ action: 'lead.notify_retry', entity: 'lead', metadata: { requeued } });
        return requeued;
      }),
  };
}

export type LeadOutboxService = ReturnType<typeof createLeadOutboxService>;
