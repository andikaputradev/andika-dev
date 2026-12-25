import { and, asc, count, desc, eq, inArray, lt, lte, sql } from 'drizzle-orm';
import { leadOutbox, leads } from '@/server/db/schema';
import type { DbExecutor, WriteTx } from '@/server/db/types';

type OutboxRecord = typeof leadOutbox.$inferSelect;
export type OutboxChannel = OutboxRecord['channel'];
export type OutboxStatus = OutboxRecord['status'];

export type ClaimedDelivery = Pick<OutboxRecord, 'id' | 'leadId' | 'channel' | 'attempts'> &
  Pick<typeof leads.$inferSelect, 'serviceCategory' | 'createdAt'>;

export async function enqueueDeliveries(
  tx: WriteTx,
  leadId: string,
  channels: readonly OutboxChannel[],
  now: Date,
): Promise<void> {
  if (channels.length === 0) return;
  await tx
    .insert(leadOutbox)
    .values(channels.map((channel) => ({ leadId, channel, nextAttemptAt: now, createdAt: now })));
}

export async function claimDeliveries(
  db: DbExecutor,
  now: Date,
  leaseUntil: Date,
  limit: number,
): Promise<ClaimedDelivery[]> {
  const due = db
    .select({ id: leadOutbox.id })
    .from(leadOutbox)
    .where(and(eq(leadOutbox.status, 'pending'), lte(leadOutbox.nextAttemptAt, now)))
    .orderBy(asc(leadOutbox.nextAttemptAt), asc(leadOutbox.id))
    .limit(limit)
    .for('update', { skipLocked: true });
  return db
    .update(leadOutbox)
    .set({ attempts: sql`${leadOutbox.attempts} + 1`, nextAttemptAt: leaseUntil })
    .from(leads)
    .where(and(inArray(leadOutbox.id, due), eq(leads.id, leadOutbox.leadId)))
    .returning({
      id: leadOutbox.id,
      leadId: leadOutbox.leadId,
      channel: leadOutbox.channel,
      attempts: leadOutbox.attempts,
      serviceCategory: leads.serviceCategory,
      createdAt: leads.createdAt,
    });
}

export async function settleDelivery(
  db: DbExecutor,
  id: string,
  outcome:
    | { status: 'sent'; sentAt: Date }
    | { status: 'pending'; nextAttemptAt: Date; lastError: string }
    | { status: 'failed'; lastError: string },
): Promise<void> {
  await db
    .update(leadOutbox)
    .set(outcome.status === 'sent' ? { ...outcome, lastError: null } : outcome)
    .where(and(eq(leadOutbox.id, id), eq(leadOutbox.status, 'pending')));
}

export async function deliveriesOf(
  db: DbExecutor,
  leadId: string,
): Promise<Pick<OutboxRecord, 'channel' | 'status' | 'attempts' | 'sentAt'>[]> {
  return db
    .select({
      channel: leadOutbox.channel,
      status: leadOutbox.status,
      attempts: leadOutbox.attempts,
      sentAt: leadOutbox.sentAt,
    })
    .from(leadOutbox)
    .where(eq(leadOutbox.leadId, leadId))
    .orderBy(asc(leadOutbox.channel));
}

export type FailedDelivery = Pick<
  OutboxRecord,
  'id' | 'leadId' | 'channel' | 'attempts' | 'lastError' | 'createdAt'
>;

export async function failedDeliveries(db: DbExecutor, limit: number): Promise<FailedDelivery[]> {
  return db
    .select({
      id: leadOutbox.id,
      leadId: leadOutbox.leadId,
      channel: leadOutbox.channel,
      attempts: leadOutbox.attempts,
      lastError: leadOutbox.lastError,
      createdAt: leadOutbox.createdAt,
    })
    .from(leadOutbox)
    .where(eq(leadOutbox.status, 'failed'))
    .orderBy(desc(leadOutbox.createdAt), desc(leadOutbox.id))
    .limit(limit);
}

export async function countDeliveries(db: DbExecutor): Promise<Record<OutboxStatus, number>> {
  const rows = await db
    .select({ status: leadOutbox.status, total: count() })
    .from(leadOutbox)
    .groupBy(leadOutbox.status);
  const totals: Record<OutboxStatus, number> = { pending: 0, sent: 0, failed: 0 };
  for (const { status, total } of rows) totals[status] = total;
  return totals;
}

export async function requeueFailed(tx: WriteTx, now: Date): Promise<number> {
  const rows = await tx
    .update(leadOutbox)
    .set({
      id: sql`gen_random_uuid()`,
      status: 'pending',
      attempts: 0,
      nextAttemptAt: now,
      lastError: null,
    })
    .where(eq(leadOutbox.status, 'failed'))
    .returning({ id: leadOutbox.id });
  return rows.length;
}

export async function deleteSentBefore(db: DbExecutor, before: Date): Promise<number> {
  const rows = await db
    .delete(leadOutbox)
    .where(and(eq(leadOutbox.status, 'sent'), lt(leadOutbox.sentAt, before)))
    .returning({ id: leadOutbox.id });
  return rows.length;
}
