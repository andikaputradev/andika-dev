import { SiteLink } from '@/components/site/site-link';
import { toolboardCopy } from '@/content/home';
import type { ServiceDto } from '@/features/content/dto';
import { cn } from '@/lib/utils';
import { mainPackages, packagePriceLabel, startingPrice } from '../domain/pricing';

const spans = ['lg:col-span-7 lg:row-span-2', 'lg:col-span-5', 'lg:col-span-5', 'lg:col-span-12'];

export function Toolboard({ services }: Readonly<{ services: readonly ServiceDto[] }>) {
  return (
    <ul className="grid gap-5 lg:grid-cols-12">
      {services.map((service, index) => {
        const copy = toolboardCopy[service.category];
        const price = startingPrice(service);
        const large = index === 0;
        return (
          <li
            key={service.slug}
            className={cn(
              'cut-plate outlined grid content-start gap-3 p-6 md:p-8',
              large ? 'cut-lg' : 'cut-md',
              spans[index] ?? 'lg:col-span-6',
            )}
          >
            <h3 className={large ? 'type-h2' : 'type-h3'}>
              <SiteLink href={service.path} className="plate-link text-ink hover:underline">
                {copy?.title ?? service.name}
              </SiteLink>
            </h3>
            <p className="type-body text-ink-muted">{copy?.detail ?? service.summary}</p>
            {large ? (
              <ul className="mt-3">
                {mainPackages(service).map((item) => (
                  <li
                    key={item.slug}
                    className="flex flex-wrap justify-between gap-x-6 border-t border-line-soft py-3"
                  >
                    <span className="font-bold">{item.name}</span>
                    <span>{packagePriceLabel(item)}</span>
                  </li>
                ))}
              </ul>
            ) : price === null ? null : (
              <p className="ap-tag justify-self-start">{price}</p>
            )}
          </li>
        );
      })}
    </ul>
  );
}
