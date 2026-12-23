import { templateLabel } from '@/features/measurement/domain/templates';
import { formatVital, GOOD_SHARE_TARGET } from '@/features/measurement/domain/vitals';
import { vitalRatingLabels, vitalRatings, type VitalRating } from '@/features/measurement/model';
import type { VitalSummary } from '@/server/services/measurement-service';
import { DataTable } from './data-table';

const colors: Record<VitalRating, string> = {
  good: 'bg-success',
  needs_improvement: 'bg-signal',
  poor: 'bg-danger',
};

function Spread({ ratings, samples }: Pick<VitalSummary, 'ratings' | 'samples'>) {
  return (
    <span aria-hidden="true" className="vital-spread">
      {vitalRatings
        .filter((rating) => ratings[rating] > 0)
        .map((rating) => (
          <span
            key={rating}
            className={colors[rating]}
            style={{ inlineSize: `${(ratings[rating] / samples) * 100}%` }}
          />
        ))}
    </span>
  );
}

const share = (count: number, samples: number) => `${Math.round((count / samples) * 100)}%`;

export function VitalsTable({ vitals }: Readonly<{ vitals: readonly VitalSummary[] }>) {
  return (
    <div className="grid gap-3">
      <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm">
        {vitalRatings.map((rating) => (
          <li key={rating} className="flex items-center gap-2">
            <span aria-hidden="true" className={`vital-key ${colors[rating]}`} />
            {vitalRatingLabels[rating]}
          </li>
        ))}
      </ul>
      <DataTable
        caption="Sebaran Core Web Vitals per templat"
        headings={['Templat', 'Metrik', 'Sampel', 'Rerata', 'Baik', 'Perlu perbaikan', 'Buruk']}
        rows={vitals.map(({ template, metric, ratings, samples, average }) => ({
          key: `${template} ${metric}`,
          cells: [
            <span key="nama" className="grid gap-2">
              <span>{templateLabel(template)}</span>
              <Spread ratings={ratings} samples={samples} />
            </span>,
            metric,
            samples.toLocaleString('id-ID'),
            formatVital(metric, average),
            <strong key="baik">
              {share(ratings.good, samples)}
              {ratings.good / samples >= GOOD_SHARE_TARGET ? ' (memenuhi)' : ' (di bawah sasaran)'}
            </strong>,
            share(ratings.needs_improvement, samples),
            share(ratings.poor, samples),
          ],
        }))}
      />
    </div>
  );
}
