import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Badge } from '@/components/admin/badge';
import { PageHeader, Panel } from '@/components/admin/page-header';
import { Button } from '@/components/ui/button';
import { serviceCategoryLabels } from '@/features/content/entities';
import {
  deliveryChannelLabels,
  deliveryStatusLabels,
  leadStatusLabels,
} from '@/features/leads/model';
import { formatDate, formatDateTime } from '@/lib/time';
import { getContainer } from '@/server/app-container';
import { requireOwner } from '@/server/auth/session';
import { NotFoundError } from '@/server/errors';
import { LeadNoteForm, LeadStatusActions, RemoveLead } from '../../../_ui/leads/lead-actions';

export const metadata: Metadata = { title: 'Detail lead' };

async function loadLead(id: string) {
  const { leads, leadOutbox, settings } = getContainer().services;
  try {
    const detail = await leads.detail(id, (await settings.values()).brand.name);
    return { ...detail, deliveries: await leadOutbox.deliveriesOf(id) };
  } catch (error) {
    if (error instanceof NotFoundError) notFound();
    throw error;
  }
}

export default async function LeadPage({ params }: PageProps<'/admin/leads/[id]'>) {
  await requireOwner();
  const { lead, notes, replyUrl, deliveries } = await loadLead((await params).id);
  const details = [
    ['WhatsApp', lead.whatsapp === null ? null : `+${lead.whatsapp}`],
    ['Email', lead.email],
    ['Layanan', lead.serviceCategory === null ? null : serviceCategoryLabels[lead.serviceCategory]],
    ['Paket', lead.packageSlug],
    ['Anggaran', lead.budgetRange],
    ['Tujuan pemakaian', lead.purposeStatement],
    ['UTM', [lead.utmSource, lead.utmMedium, lead.utmCampaign].filter(Boolean).join(' / ')],
    ['Persetujuan dicatat', formatDateTime(lead.consentRecordedAt)],
    ['Versi persetujuan', lead.consentVersion],
    [
      'Notifikasi',
      deliveries
        .map(
          ({ channel, status }) =>
            `${deliveryChannelLabels[channel]} ${deliveryStatusLabels[status].toLowerCase()}`,
        )
        .join(', '),
    ],
    ['Dihapus otomatis', formatDate(lead.retainUntil)],
  ] as const;
  return (
    <>
      <PageHeader
        title={lead.name}
        crumbs={[{ label: 'Leads', href: '/admin/leads' }]}
        badge={
          <Badge tone={lead.status === 'new' ? 'info' : 'neutral'}>
            {leadStatusLabels[lead.status]}
          </Badge>
        }
        description={`Masuk ${formatDateTime(lead.createdAt)}`}
        actions={
          replyUrl === null ? undefined : (
            <Button asChild>
              {lead.whatsapp === null ? (
                <a href={replyUrl}>Balas lewat email</a>
              ) : (
                <a href={replyUrl} target="_blank" rel="noopener noreferrer">
                  Balas lewat WhatsApp
                  <span className="sr-only"> (membuka tab baru)</span>
                </a>
              )}
            </Button>
          )
        }
      />
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="grid gap-6">
          <Panel title="Pesan">
            <p className="break-words whitespace-pre-wrap">{lead.message}</p>
          </Panel>
          <Panel title="Catatan">
            {notes.length === 0 ? (
              <p className="text-ink-muted">Belum ada catatan.</p>
            ) : (
              <ul className="grid gap-3">
                {notes.map((item) => (
                  <li key={item.id} className="border-s-4 border-line-soft ps-3">
                    <p className="break-words whitespace-pre-wrap">{item.note}</p>
                    <p className="text-sm text-ink-muted">{formatDateTime(item.createdAt)}</p>
                  </li>
                ))}
              </ul>
            )}
            <LeadNoteForm id={lead.id} />
          </Panel>
        </div>
        <div className="grid gap-6">
          <Panel title="Tindak lanjut">
            <LeadStatusActions key={lead.status} id={lead.id} status={lead.status} />
          </Panel>
          <Panel title="Data">
            <dl className="grid gap-2">
              {details.map(([label, value]) => (
                <div key={label}>
                  <dt className="text-sm text-ink-muted">{label}</dt>
                  <dd className="break-words">
                    {value === null || value === '' ? 'Tidak diisi' : value}
                  </dd>
                </div>
              ))}
            </dl>
            <RemoveLead id={lead.id} />
          </Panel>
        </div>
      </div>
    </>
  );
}
