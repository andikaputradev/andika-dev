import type { PackageDto, ServiceDto } from '@/features/content/dto';
import { formatPriceLabel, formatRupiah } from '@/lib/format';
import { priceUnitLabels, type PriceUnit } from '../model';

const addOnUnits: ReadonlySet<PriceUnit> = new Set(['per_integration', 'per_page', 'per_month']);

type Priced = Pick<PackageDto, 'priceMinIdr' | 'priceMaxIdr' | 'priceUnit' | 'priceOnRequest'>;

export function packagePriceLabel(item: Priced): string {
  const label = formatPriceLabel({
    minIdr: item.priceMinIdr,
    maxIdr: item.priceMaxIdr,
    onRequest: item.priceOnRequest,
  });
  return item.priceOnRequest || item.priceMinIdr === null || item.priceUnit === 'per_project'
    ? label
    : `${label} ${priceUnitLabels[item.priceUnit]}`;
}

function isAddOn(item: Pick<PackageDto, 'priceUnit'>): boolean {
  return addOnUnits.has(item.priceUnit);
}

export function mainPackages(service: Pick<ServiceDto, 'packages'>): PackageDto[] {
  return service.packages.filter((item) => !isAddOn(item));
}

export function addOns(service: Pick<ServiceDto, 'packages'>): PackageDto[] {
  return service.packages.filter(isAddOn);
}

export function lowestPrice(service: Pick<ServiceDto, 'packages'>): number | null {
  const prices = mainPackages(service)
    .filter((item) => !item.priceOnRequest)
    .map((item) => item.priceMinIdr)
    .filter((price) => price !== null);
  return prices.length === 0 ? null : Math.min(...prices);
}

export function startingPrice(service: Pick<ServiceDto, 'packages'>): string | null {
  const price = lowestPrice(service);
  return price === null ? null : `Mulai ${formatRupiah(price)}`;
}
