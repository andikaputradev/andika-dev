import type { PackageDto } from '@/features/content/dto';
import { packagePriceLabel } from '../domain/pricing';

export function AddOnList({ items }: Readonly<{ items: readonly PackageDto[] }>) {
  return (
    <ul>
      {items.map((item) => (
        <li
          key={`${item.serviceSlug}-${item.slug}`}
          id={`paket-${item.slug}`}
          className="flex flex-wrap justify-between gap-x-8 gap-y-1 border-b border-line-soft py-3"
        >
          <span>
            <strong>{item.name}</strong>
            <span className="block text-ink-muted">{item.outcome}</span>
          </span>
          <span className="font-bold">{packagePriceLabel(item)}</span>
        </li>
      ))}
    </ul>
  );
}
