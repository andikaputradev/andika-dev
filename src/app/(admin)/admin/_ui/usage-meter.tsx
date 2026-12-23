import { Badge } from '@/components/admin/badge';
import { formatBytes, formatPercent } from '@/lib/format';
import { formatDateTime } from '@/lib/time';
import type { UsageMeter } from '@/server/services/media-service';

const messages: Record<UsageMeter['level'], string> = {
  normal: 'Pemakaian aman.',
  warning: 'Pemakaian melewati 70 persen. Rencanakan pembersihan atau naik paket.',
  critical: 'Pemakaian melewati 90 persen. Unggahan dan pengiriman gambar dapat terhenti.',
  unknown: 'Pemakaian tidak dapat dibaca. Periksa kunci API atau status Cloudinary.',
};
const tones = {
  normal: 'success',
  warning: 'warning',
  critical: 'danger',
  unknown: 'neutral',
} as const;

export function UsageMeterView({ meter }: Readonly<{ meter: UsageMeter }>) {
  const { report, level, checkedAt } = meter;
  const percent = report?.usedPercent ?? null;
  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-2xl font-bold tabular-nums">
          {percent === null ? 'Tidak terbaca' : `${formatPercent(percent)} persen`}
        </span>
        <Badge tone={tones[level]}>
          {
            { normal: 'Aman', warning: 'Waspada', critical: 'Kritis', unknown: 'Tidak diketahui' }[
              level
            ]
          }
        </Badge>
      </div>
      {percent === null ? null : (
        <meter
          min={0}
          max={100}
          low={70}
          high={90}
          optimum={0}
          value={percent}
          aria-label="Pemakaian kuota Cloudinary"
          className="h-4 w-full"
        />
      )}
      <p className="text-sm">{messages[level]}</p>
      {report === null ? null : (
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
          <dt className="text-ink-muted">Paket</dt>
          <dd>{report.plan}</dd>
          <dt className="text-ink-muted">Kredit</dt>
          <dd>
            {report.credits === null
              ? 'Tidak dilaporkan'
              : `${report.credits.used.toFixed(2)} dari ${report.credits.limit ?? 'tanpa batas'}`}
          </dd>
          <dt className="text-ink-muted">Penyimpanan</dt>
          <dd>
            {report.storageBytes === null ? 'Tidak dilaporkan' : formatBytes(report.storageBytes)}
          </dd>
          <dt className="text-ink-muted">Pengiriman 30 hari</dt>
          <dd>
            {report.bandwidthBytes === null
              ? 'Tidak dilaporkan'
              : formatBytes(report.bandwidthBytes)}
          </dd>
        </dl>
      )}
      <p className="text-xs text-ink-muted">Dibaca {formatDateTime(checkedAt)}, disimpan 1 jam.</p>
    </div>
  );
}
