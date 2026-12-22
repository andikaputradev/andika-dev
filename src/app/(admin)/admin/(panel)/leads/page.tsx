import type { Metadata, Route } from 'next';
import Link from 'next/link';
import { Badge } from '@/components/admin/badge';
import { EmptyState, PageHeader, Panel } from '@/components/admin/page-header';
import { Pagination } from '@/components/admin/pagination';
import { serviceCategoryLabels, type ServiceCategory } from '@/features/content/entities';
import { leadStatuses, leadStatusLabels } from '@/features/leads/model';
import { dateParam, leadListHref, loadLeadList } from '@/lib/list-params';
import { formatDate, formatDateTime } from '@/lib/time';
import { getContainer } from '@/server/app-container';
import { requireOwner } from '@/server/auth/session';
import { LeadExport } from '../../_ui/leads/lead-export';
import { LeadFilters } from '../../_ui/leads/lead-filters';

export const metadata: Metadata = { title: 'Leads' };

function categoryLabel(category: string | null): string {
  if (category === null) return 'Belum dipilih';
  return category in serviceCategoryLabels
    ? serviceCategoryLabels[category as ServiceCategory]
    : category;
}

export default async function LeadsPage({ searchParams }: PageProps<'/admin/leads'>) {
  await requireOwner();
  const params = await loadLeadList(searchParams);
  const { leads } = getContainer().services;
  const filter = {
    q: params.q.slice(0, 100),
    status: params.status,
    from: dateParam(params.dari),
    until: dateParam(params.sampai),
    utm: params.utm.slice(0, 100),
  };
  const [list, stats] = await Promise.all([
    leads.list(filter, { page: params.page, pageSize: params.per }),
    leads.stats(),
  ]);
  return (
    <>
      <PageHeader
        title="Leads"
        description="Pesan dari calon klien. Data terhapus otomatis setelah masa simpannya habis."
        actions={<LeadExport filter={filter} total={list.total} />}
      />
      <div className="grid gap-6 lg:grid-cols-3">
        <Panel title="Status">
          <dl className="grid grid-cols-[1fr_auto] gap-y-1">
            {leadStatuses.map((status) => (
              <div key={status} className="contents">
                <dt>{leadStatusLabels[status]}</dt>
                <dd className="font-semibold tabular-nums">{stats.byStatus[status]}</dd>
              </div>
            ))}
          </dl>
        </Panel>
        <Panel title="Layanan">
          <dl className="grid grid-cols-[1fr_auto] gap-y-1">
            {stats.byCategory.map(({ category, total }) => (
              <div key={category ?? 'kosong'} className="contents">
                <dt>{categoryLabel(category)}</dt>
                <dd className="font-semibold tabular-nums">{total}</dd>
              </div>
            ))}
          </dl>
          <p className="text-sm text-ink-muted">{stats.last30Days} masuk dalam 30 hari terakhir.</p>
        </Panel>
        <Panel title="Sumber">
          <dl className="grid grid-cols-[1fr_auto] gap-y-1">
            {stats.bySource.map(({ source, total }) => (
              <div key={source} className="contents">
                <dt className="break-all">{source}</dt>
                <dd className="font-semibold tabular-nums">{total}</dd>
              </div>
            ))}
          </dl>
        </Panel>
      </div>
      <LeadFilters key={`${params.q}-${params.dari}-${params.sampai}-${params.utm}`} />
      {list.items.length === 0 ? (
        <EmptyState title="Tidak ada leads yang cocok" />
      ) : (
        <>
          <ul className="grid gap-2" aria-label="Daftar leads">
            {list.items.map((lead) => (
              <li
                key={lead.id}
                className="grid gap-1 rounded-lg border-2 border-line-soft bg-surface p-3 md:grid-cols-[2fr_2fr_auto_2fr] md:items-center md:gap-4"
              >
                <Link
                  href={`/admin/leads/${lead.id}` as Route}
                  prefetch={false}
                  className="inline-block min-h-6 underline font-semibold break-words"
                >
                  {lead.name}
                </Link>
                <span>{categoryLabel(lead.serviceCategory)}</span>
                <span>
                  <Badge tone={lead.status === 'new' ? 'info' : 'neutral'}>
                    {leadStatusLabels[lead.status]}
                  </Badge>
                </span>
                <span className="text-sm text-ink-muted">
                  Masuk {formatDateTime(lead.createdAt)}, disimpan sampai{' '}
                  {formatDate(lead.retainUntil)}
                </span>
              </li>
            ))}
          </ul>
          <Pagination
            page={list.page}
            pageCount={list.pageCount}
            total={list.total}
            noun="leads"
            hrefFor={(page) => leadListHref('/admin/leads', { ...params, page })}
          />
        </>
      )}
    </>
  );
}
