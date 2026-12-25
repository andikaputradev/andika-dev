import { formatDate } from '@/lib/time';
import { DataTable } from './data-table';

interface DayCount {
  day: string;
  total: number;
}

const dayLabel = (day: string) => formatDate(new Date(`${day}T00:00:00+07:00`));

function niceCeiling(value: number): number {
  if (value <= 4) return 4;
  const scale = 10 ** Math.floor(Math.log10(value));
  const step = [1, 2, 4, 5, 10].find((candidate) => candidate * scale >= value) ?? 10;
  return step * scale;
}

export function DailyChart({
  label,
  days,
}: Readonly<{ label: string; days: readonly DayCount[] }>) {
  const total = days.reduce((sum, day) => sum + day.total, 0);
  const peak = days.reduce<DayCount | undefined>(
    (best, day) => (day.total > (best?.total ?? 0) ? day : best),
    undefined,
  );
  const ceiling = niceCeiling(peak?.total ?? 0);
  const [first, last] = [days[0], days.at(-1)];
  return (
    <div className="grid gap-4">
      <p>
        <span className="text-2xl font-bold tabular-nums">{total.toLocaleString('id-ID')}</span>{' '}
        <span className="text-ink-muted">
          {peak === undefined
            ? 'dalam rentang ini.'
            : `dalam rentang ini. Terbanyak ${peak.total.toLocaleString('id-ID')} pada ${dayLabel(peak.day)}.`}
        </span>
      </p>
      <div aria-hidden="true" className="grid gap-1 text-xs text-ink-muted">
        <span className="tabular-nums">{ceiling.toLocaleString('id-ID')}</span>
        <div className="daily-chart">
          {days.map((day, index) => (
            <div
              key={day.day}
              className="daily-chart-day"
              data-akhir={index >= days.length / 2 ? '' : undefined}
            >
              <div
                className="daily-chart-bar"
                style={{ blockSize: `${(day.total / ceiling) * 100}%` }}
              />
              <span className="daily-chart-tip">
                {dayLabel(day.day)}: {day.total.toLocaleString('id-ID')}
              </span>
            </div>
          ))}
        </div>
        {first === undefined || last === undefined ? null : (
          <div className="flex justify-between">
            <span>{dayLabel(first.day)}</span>
            <span>{dayLabel(last.day)}</span>
          </div>
        )}
      </div>
      <details>
        <summary className="min-h-6 cursor-pointer text-sm font-semibold">Angka per hari</summary>
        <DataTable
          caption={`${label} per hari`}
          headings={['Tanggal', 'Jumlah']}
          rows={days.toReversed().map(({ day, total: count }) => ({
            key: day,
            cells: [dayLabel(day), count.toLocaleString('id-ID')],
          }))}
        />
      </details>
    </div>
  );
}
