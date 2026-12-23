import { Check, X } from 'lucide-react';
import type { PackageDto } from '@/features/content/dto';
import { packagePriceLabel } from '../domain/pricing';

export function PackageCard({ item, whatsapp }: Readonly<{ item: PackageDto; whatsapp: string }>) {
  return (
    <li
      id={`paket-${item.slug}`}
      className="cut-plate outlined cut-md flex flex-col gap-4 p-6 target:[--plate-line:var(--action)]"
    >
      <div className="grid gap-1">
        <h3 className="type-h3">{item.name}</h3>
        <p className="text-ink-muted">{item.audience}</p>
      </div>
      <p className="text-lg font-bold">{packagePriceLabel(item)}</p>
      <p>{item.outcome}</p>
      <ul className="grid gap-2">
        {item.features.map(({ text, included }) => {
          const Icon = included ? Check : X;
          return (
            <li key={text} className="flex gap-3">
              <Icon
                aria-hidden="true"
                className={`icon-sharp mt-0.5 size-5 shrink-0 ${included ? 'text-success' : 'text-danger'}`}
              />
              <span>
                {included ? null : 'Tidak termasuk: '}
                {text}
              </span>
            </li>
          );
        })}
      </ul>
      {item.durationText === null ? null : (
        <p className="text-ink-muted">Waktu: {item.durationText}</p>
      )}
      <p className="mt-auto">
        <a
          href={whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center font-bold text-link underline"
        >
          Tanya paket {item.name}
        </a>
      </p>
    </li>
  );
}
