import { finderNeeds } from '@/content/finder';
import type { ServiceDto } from '@/features/content/dto';
import type { FinderOption } from './finder-model';
import { addOns, packagePriceLabel } from './pricing';

export function finderOptions(services: readonly ServiceDto[]): FinderOption[] {
  return finderNeeds.flatMap((need) => {
    const service = services.find((item) => item.category === need.category);
    if (service === undefined) return [];
    const purposes = need.purposes.flatMap(({ id, label, packageSlug }) => {
      const match = service.packages.find((item) => item.slug === packageSlug);
      return match === undefined
        ? []
        : [
            {
              id,
              label,
              result: {
                packageName: match.name,
                price: packagePriceLabel(match),
                duration: match.durationText,
                href: `${service.path}#paket-${match.slug}`,
              },
            },
          ];
    });
    const writing = addOns(service).find((item) => item.priceUnit === 'per_page');
    const notReady =
      writing === undefined ? need.notReady : `${need.notReady} ${packagePriceLabel(writing)}.`;
    return purposes.length === 0
      ? []
      : [{ id: need.id, service: service.slug, label: need.label, notReady, purposes }];
  });
}
