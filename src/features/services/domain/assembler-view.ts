import type { PackageDto, ServiceDto } from '@/features/content/dto';
import { priceScalePercent } from '@/lib/design/price-scale';
import { assemblerPackages, type AssemblerPackage } from './assembler';
import { packagePriceLabel } from './pricing';

interface AssemblerEntry {
  name: string;
  price: string;
  duration: string | null;
  href: string;
  bar: { start: number; span: number; open: boolean } | null;
}

export type AssemblerCatalog = Record<AssemblerPackage, AssemblerEntry>;

function barFor({ priceMinIdr: min, priceMaxIdr: max }: PackageDto): AssemblerEntry['bar'] {
  if (min === null) return null;
  const start = priceScalePercent(min);
  const end = max === null ? 100 : priceScalePercent(max);
  return { start, span: end - start, open: max === null };
}

export function assemblerCatalog(service: ServiceDto | undefined): AssemblerCatalog | null {
  if (service === undefined) return null;
  const entries = assemblerPackages.flatMap((slug) => {
    const item = service.packages.find((candidate) => candidate.slug === slug);
    return item === undefined
      ? []
      : [
          [
            slug,
            {
              name: item.name,
              price: packagePriceLabel(item),
              duration: item.durationText,
              href: `${service.path}#paket-${slug}`,
              bar: barFor(item),
            },
          ] as const,
        ];
  });
  return entries.length === assemblerPackages.length
    ? (Object.fromEntries(entries) as AssemblerCatalog)
    : null;
}
