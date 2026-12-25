import type { Route } from 'next';
import Link from 'next/link';
import { Badge } from '@/components/admin/badge';
import { deliveryChannelLabels } from '@/features/leads/model';
import { formatDateTime } from '@/lib/time';
import type { DeliveryOverview } from '@/server/services/lead-outbox-service';
import { RetryNotifications } from './retry-notifications';

export function DeliveryPanel({ overview }: Readonly<{ overview: DeliveryOverview }>) {
  const { channels, totals, failed } = overview;
  return (
    <div className="grid gap-4">
      <p className="text-ink-muted">
        {channels.length === 0
          ? 'Belum ada saluran yang dikonfigurasi. Pesan formulir tetap tersimpan di Leads.'
          : `Saluran aktif: ${channels.map((channel) => deliveryChannelLabels[channel]).join(', ')}.`}
      </p>
      <p className="flex flex-wrap gap-2">
        <Badge tone="neutral">{totals.pending} menunggu</Badge>
        <Badge tone={totals.failed === 0 ? 'success' : 'danger'}>{totals.failed} gagal</Badge>
      </p>
      {failed.length === 0 ? null : (
        <>
          <ul className="grid gap-3">
            {failed.map(({ id, leadId, channel, attempts, lastError, createdAt }) => (
              <li key={id}>
                <Link
                  href={`/admin/leads/${leadId}` as Route}
                  prefetch={false}
                  className="inline-block min-h-6 font-semibold underline"
                >
                  Lead {formatDateTime(createdAt)}
                </Link>
                <span className="block text-sm text-ink-muted">
                  {deliveryChannelLabels[channel]}, {attempts} percobaan, {lastError}
                </span>
              </li>
            ))}
          </ul>
          <RetryNotifications />
        </>
      )}
    </div>
  );
}
