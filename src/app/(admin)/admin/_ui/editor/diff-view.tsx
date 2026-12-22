import { describeValue } from '@/features/content/describe';
import type { FieldChange } from '@/features/content/diff';
import { fieldLabel } from '@/features/content/labels';

export function DiffView({
  changes,
  beforeLabel,
  afterLabel,
}: Readonly<{ changes: readonly FieldChange[]; beforeLabel: string; afterLabel: string }>) {
  if (changes.length === 0) return <p>Tidak ada perbedaan isi.</p>;
  return (
    <ul className="grid gap-5">
      {changes.map((change) => (
        <li key={change.field} className="grid gap-2">
          <h3 className="font-bold">{fieldLabel(change.field)}</h3>
          <div className="grid gap-3 md:grid-cols-2">
            {(
              [
                [beforeLabel, change.before],
                [afterLabel, change.after],
              ] as const
            ).map(([label, value]) => (
              <div key={label} className="min-w-0">
                <p className="text-sm text-ink-muted">{label}</p>
                <div
                  role="group"
                  tabIndex={0}
                  aria-label={`${fieldLabel(change.field)}, ${label}`}
                  className="max-h-60 overflow-y-auto rounded-md border-2 border-line-soft p-2 text-sm break-words whitespace-pre-wrap"
                >
                  {describeValue(value)}
                </div>
              </div>
            ))}
          </div>
        </li>
      ))}
    </ul>
  );
}
