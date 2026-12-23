import type { Metadata, Route } from 'next';
import Link from 'next/link';
import { Badge, StatusBadge } from '@/components/admin/badge';
import { PageHeader, Panel } from '@/components/admin/page-header';
import { entityInfo } from '@/features/content/entities';
import { contentEntities, type ContentEntity } from '@/lib/routes';
import { formatDateTime } from '@/lib/time';
import { getContainer } from '@/server/app-container';
import { requireOwner } from '@/server/auth/session';
import { jobLabels, jobNames } from '@/server/services/job-service';
import { DeliveryPanel } from '../_ui/leads/delivery-panel';
import { UsageMeterView } from '../_ui/usage-meter';

export const metadata: Metadata = { title: 'Dasbor' };

function ContentLink({
  entity,
  id,
  title,
}: Readonly<{ entity: ContentEntity; id: string; title: string }>) {
  return (
    <Link
      href={`${entityInfo[entity].adminPath}/${id}` as Route}
      prefetch={false}
      className="inline-block min-h-6 underline font-semibold break-words"
    >
      {title}
    </Link>
  );
}

const jobStatusLabels = {
  running: { label: 'Berjalan', tone: 'info' },
  succeeded: { label: 'Berhasil', tone: 'success' },
  failed: { label: 'Gagal', tone: 'danger' },
} as const;

export default async function DashboardPage() {
  await requireOwner();
  const { dashboard, leads, leadOutbox, media, jobs } = getContainer().services;
  const [overview, ready, leadStats, deliveries, meter, runs] = await Promise.all([
    dashboard.overview(),
    dashboard.readyToPublish(),
    leads.stats(),
    leadOutbox.overview(),
    media.usageMeter(),
    jobs.latest(),
  ]);
  const summary = [
    { label: 'Draf', value: overview.totals.draft },
    { label: 'Terjadwal', value: overview.totals.scheduled },
    { label: 'Terbit', value: overview.totals.published },
    { label: 'Leads baru', value: leadStats.byStatus.new },
  ];

  return (
    <>
      <PageHeader home title="Dasbor" />
      <dl className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {summary.map((item) => (
          <div key={item.label} className="rounded-lg border-2 border-line-soft bg-surface p-4">
            <dt className="text-sm text-ink-muted">{item.label}</dt>
            <dd className="text-2xl font-bold tabular-nums">{item.value}</dd>
          </div>
        ))}
      </dl>
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Siap terbit">
          {ready.length === 0 ? (
            <p className="text-ink-muted">Tidak ada draf.</p>
          ) : (
            <ul className="grid gap-3">
              {ready.map(({ meta, blockers }) => (
                <li key={meta.id} className="flex flex-wrap items-center justify-between gap-2">
                  <span className="min-w-0">
                    <ContentLink {...meta} />
                    <span className="block text-sm text-ink-muted">
                      {entityInfo[meta.entity].label}
                    </span>
                  </span>
                  <Badge tone={blockers === 0 ? 'success' : 'warning'}>
                    {blockers === 0 ? 'Siap terbit' : `${blockers} syarat kurang`}
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </Panel>
        <Panel title="Jadwal terdekat">
          {overview.upcoming.length === 0 ? (
            <p className="text-ink-muted">Belum ada konten terjadwal.</p>
          ) : (
            <ul className="grid gap-3">
              {overview.upcoming.map((item) => (
                <li key={item.id}>
                  <ContentLink {...item} />
                  <span className="block text-sm text-ink-muted">
                    {entityInfo[item.entity].label},{' '}
                    {item.publishedAt === null ? '' : formatDateTime(item.publishedAt)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Panel>
        <Panel title="Suntingan terbaru">
          {overview.recent.length === 0 ? (
            <p className="text-ink-muted">Belum ada konten.</p>
          ) : (
            <ul className="grid gap-3">
              {overview.recent.map((item) => (
                <li key={item.id} className="flex flex-wrap items-center justify-between gap-2">
                  <span className="min-w-0">
                    <ContentLink {...item} />
                    <span className="block text-sm text-ink-muted">
                      {entityInfo[item.entity].label}, {formatDateTime(item.editedAt)}
                    </span>
                  </span>
                  <StatusBadge status={item.status} />
                </li>
              ))}
            </ul>
          )}
        </Panel>
        <Panel title="Jumlah per jenis">
          <table className="w-full text-sm">
            <caption className="sr-only">Jumlah konten per jenis dan status</caption>
            <thead>
              <tr className="border-b-2 border-line">
                {['Jenis', 'Draf', 'Terjadwal', 'Terbit'].map((heading) => (
                  <th key={heading} scope="col" className="py-2 text-start">
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {contentEntities.map((entity) => (
                <tr key={entity} className="border-b border-line-soft">
                  <th scope="row" className="py-1 text-start font-normal">
                    <Link
                      href={entityInfo[entity].adminPath as Route}
                      className="inline-flex min-h-6 items-center"
                    >
                      {entityInfo[entity].plural}
                    </Link>
                  </th>
                  <td className="tabular-nums">{overview.counts[entity].draft}</td>
                  <td className="tabular-nums">{overview.counts[entity].scheduled}</td>
                  <td className="tabular-nums">{overview.counts[entity].published}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>
        <Panel title="Notifikasi lead">
          <DeliveryPanel overview={deliveries} />
        </Panel>
        <Panel title="Pemakaian Cloudinary">
          <UsageMeterView meter={meter} />
        </Panel>
        <Panel title="Job terjadwal">
          <ul className="grid gap-3">
            {jobNames.map((job) => {
              const run = runs.get(job);
              const state = run === undefined ? undefined : jobStatusLabels[run.status];
              return (
                <li key={job} className="flex flex-wrap items-center justify-between gap-2">
                  <span>
                    <span className="font-semibold">{jobLabels[job]}</span>
                    <span className="block text-sm text-ink-muted">
                      {run === undefined ? 'Belum pernah berjalan' : formatDateTime(run.startedAt)}
                    </span>
                  </span>
                  <Badge tone={state?.tone ?? 'neutral'}>{state?.label ?? 'Belum ada'}</Badge>
                </li>
              );
            })}
          </ul>
        </Panel>
      </div>
    </>
  );
}
