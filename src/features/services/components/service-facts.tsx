import { WhatsAppLink } from '@/components/site/whatsapp-link';
import type { ServiceDto } from '@/features/content/dto';
import { mainPackages, startingPrice } from '../domain/pricing';

export function ServiceFacts({
  service,
  whatsapp,
}: Readonly<{ service: ServiceDto; whatsapp: string }>) {
  const packages = mainPackages(service);
  const facts = [
    ['Harga', startingPrice(service) ?? 'Tanya harga'],
    ['Pilihan paket', packages.map((item) => item.name).join(', ')],
    ['Harga akhir', 'Tertulis sebelum uang muka'],
  ] as const;
  return (
    <div className="cut-plate outlined cut-lg grid gap-6 p-6 md:p-8">
      <dl className="grid gap-4">
        {facts.map(([term, detail]) => (
          <div key={term} className="grid gap-1 border-b border-line-soft pb-3">
            <dt className="text-ink-muted">{term}</dt>
            <dd className="font-bold">{detail}</dd>
          </div>
        ))}
      </dl>
      <WhatsAppLink href={whatsapp}>Tanya harga lewat WhatsApp</WhatsAppLink>
    </div>
  );
}
