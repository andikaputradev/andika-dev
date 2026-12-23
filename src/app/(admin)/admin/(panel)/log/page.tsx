import type { Metadata, Route } from 'next';
import Link from 'next/link';
import { EmptyState, PageHeader } from '@/components/admin/page-header';
import { Pagination } from '@/components/admin/pagination';
import {
  auditActionLabel,
  auditEntityLabel,
  auditFieldLabel,
  readAuditMetadata,
  type AuditChange,
} from '@/features/audit/labels';
import { describeValue } from '@/features/content/describe';
import { auditListHref, dateParam, loadAuditList } from '@/lib/list-params';
import { endOfDay, formatDateTime, startOfDay } from '@/lib/time';
import { getContainer } from '@/server/app-container';
import { requireOwner } from '@/server/auth/session';
import { AuditFilters } from '../../_ui/audit-filters';

export const metadata: Metadata = { title: 'Log audit' };

function Change({ change }: Readonly<{ change: AuditChange }>) {
  return (
    <li className="break-words">
      <span className="font-semibold">{auditFieldLabel(change.field)}</span>:{' '}
      {change.redacted
        ? 'diubah (isi tidak dicatat)'
        : `dari ${describeValue(change.from)} menjadi ${describeValue(change.to)}`}
    </li>
  );
}

function actorLabel(actorId: string | null, ownerId: string): string {
  if (actorId === ownerId) return 'Pemilik';
  if (actorId?.startsWith('system:') === true) return 'Sistem';
  return actorId === 'anonim' ? 'Belum masuk' : 'Tidak diketahui';
}

export default async function AuditPage({ searchParams }: PageProps<'/admin/log'>) {
  const session = await requireOwner();
  const params = await loadAuditList(searchParams);
  const { audit } = getContainer().services;
  const from = dateParam(params.dari);
  const until = dateParam(params.sampai);
  const [list, facets] = await Promise.all([
    audit.list(
      {
        action: params.aksi === '' ? undefined : params.aksi,
        entity: params.entitas === '' ? undefined : params.entitas,
        entityId: params.id === '' ? undefined : params.id,
        from: from === null ? undefined : startOfDay(from),
        until: until === null ? undefined : endOfDay(until),
      },
      { page: params.page, pageSize: params.per },
    ),
    audit.facets(),
  ]);
  return (
    <>
      <PageHeader
        title="Log audit"
        description="Catatan setiap perubahan. Log tidak dapat diubah atau dihapus, dan tidak memuat data pribadi."
      />
      <AuditFilters
        key={`${params.dari}-${params.sampai}`}
        actions={facets.actions.map((value) => ({ value, label: auditActionLabel(value) }))}
        entities={facets.entities.map((value) => ({ value, label: auditEntityLabel(value) }))}
      />
      {params.id === '' ? null : (
        <p>
          Hanya riwayat satu butir.{' '}
          <Link href={auditListHref('/admin/log', { ...params, id: '', page: 1 }) as Route}>
            Tampilkan semua
          </Link>
        </p>
      )}
      {list.items.length === 0 ? (
        <EmptyState title="Tidak ada catatan yang cocok" />
      ) : (
        <>
          <ol className="grid gap-2" aria-label="Catatan audit">
            {list.items.map((entry) => {
              const { changes, facts } = readAuditMetadata(entry.metadata);
              return (
                <li
                  key={entry.id}
                  className="grid gap-2 rounded-lg border-2 border-line-soft bg-surface p-3"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                    <p className="font-semibold">
                      {auditActionLabel(entry.action)}
                      <span className="font-normal text-ink-muted">
                        , {auditEntityLabel(entry.entity)}
                      </span>
                    </p>
                    <p className="text-sm text-ink-muted">
                      {actorLabel(entry.actorId, session.userId)}, {formatDateTime(entry.createdAt)}
                    </p>
                  </div>
                  {changes.length === 0 && facts.length === 0 ? null : (
                    <details>
                      <summary className="min-h-6 cursor-pointer text-sm font-semibold">
                        Rincian
                      </summary>
                      <ul className="grid gap-1 pt-2 text-sm">
                        {changes.map((change) => (
                          <Change key={change.field} change={change} />
                        ))}
                        {facts.map((fact) => (
                          <li key={fact.name} className="break-words">
                            {auditFieldLabel(fact.name)}: {describeValue(fact.value)}
                          </li>
                        ))}
                      </ul>
                    </details>
                  )}
                  {entry.entityId === null || params.id !== '' ? null : (
                    <Link
                      href={auditListHref('/admin/log', { id: entry.entityId }) as Route}
                      className="inline-block min-h-6 underline text-sm"
                    >
                      Riwayat butir ini
                      <span className="sr-only">, {auditEntityLabel(entry.entity)}</span>
                    </Link>
                  )}
                </li>
              );
            })}
          </ol>
          <Pagination
            page={list.page}
            pageCount={list.pageCount}
            total={list.total}
            noun="catatan"
            hrefFor={(page) => auditListHref('/admin/log', { ...params, page })}
          />
        </>
      )}
    </>
  );
}
