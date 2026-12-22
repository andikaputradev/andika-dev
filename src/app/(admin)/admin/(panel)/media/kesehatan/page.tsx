import type { Metadata } from 'next';
import { EmptyState, PageHeader, Panel } from '@/components/admin/page-header';
import { formatBytes } from '@/lib/format';
import { formatDateTime } from '@/lib/time';
import { getContainer } from '@/server/app-container';
import { requireOwner } from '@/server/auth/session';
import { RunJobButton } from '../../../_ui/run-job-button';
import { UsageMeterView } from '../../../_ui/usage-meter';

export const metadata: Metadata = { title: 'Kesehatan media' };

function AssetList({ items, total }: Readonly<{ items: readonly string[]; total: number }>) {
  if (total === 0) return <p className="text-ink-muted">Tidak ada.</p>;
  return (
    <>
      <ul className="grid gap-1 text-sm">
        {items.map((item) => (
          <li key={item} className="break-all">
            {item}
          </li>
        ))}
      </ul>
      {total > items.length ? (
        <p className="text-sm text-ink-muted">Dan {total - items.length} lainnya.</p>
      ) : null}
    </>
  );
}

export default async function MediaHealthPage() {
  await requireOwner();
  const { media, jobs } = getContainer().services;
  const [health, totals, meter] = await Promise.all([
    jobs.mediaHealth(),
    media.totals(),
    media.usageMeter(),
  ]);
  return (
    <>
      <PageHeader
        title="Kesehatan media"
        crumbs={[{ label: 'Media', href: '/admin/media' }]}
        description="Membandingkan isi Cloudinary dengan pustaka setiap minggu. Laporan ini tidak menghapus apa pun."
        actions={<RunJobButton job="reconcile-media" label="Cocokkan sekarang" />}
      />
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <Panel title="Pustaka">
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
            <dt className="text-ink-muted">Media aktif</dt>
            <dd>{totals.active}</dd>
            <dt className="text-ink-muted">Di Sampah</dt>
            <dd>{totals.trashed}</dd>
            <dt className="text-ink-muted">Gagal dihapus permanen</dt>
            <dd>{totals.purgeFailed}</dd>
            <dt className="text-ink-muted">Total ukuran asli</dt>
            <dd>{formatBytes(totals.bytes)}</dd>
          </dl>
        </Panel>
        <Panel title="Pemakaian Cloudinary">
          <UsageMeterView meter={meter} />
        </Panel>
      </div>
      {health === null ? (
        <EmptyState title="Belum ada laporan pencocokan">
          Jalankan pencocokan sekarang atau tunggu jadwal mingguan.
        </EmptyState>
      ) : (
        <>
          <p>
            Pencocokan terakhir {formatDateTime(new Date(health.checkedAt))}: {health.stored} aset
            di Cloudinary, {health.registered} media terdaftar.
          </p>
          <div className="grid items-start gap-6 lg:grid-cols-2">
            <Panel title="Aset tanpa catatan di pustaka">
              <AssetList items={health.orphanAssets} total={health.orphanTotal} />
            </Panel>
            <Panel title="Media terdaftar tanpa aset">
              <AssetList items={health.missingAssets} total={health.missingTotal} />
            </Panel>
          </div>
        </>
      )}
    </>
  );
}
