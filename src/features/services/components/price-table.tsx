import type { ServiceDto } from '@/features/content/dto';
import { mainPackages, packagePriceLabel } from '../domain/pricing';

export function PriceTable({ service }: Readonly<{ service: ServiceDto }>) {
  const items = mainPackages(service);
  const hasRevision = items.some((item) => item.revisionCount !== null);
  return (
    <div
      className="scroll-area"
      role="region"
      aria-label={`Tabel harga ${service.name}`}
      tabIndex={0}
      data-ukur="price_view"
      data-layanan={service.slug}
    >
      <table className="price-table">
        <caption className="text-ink-muted">Paket {service.name} dan kisaran harganya</caption>
        <thead>
          <tr>
            <th scope="col">Paket</th>
            <th scope="col">Harga</th>
            <th scope="col">Hasil</th>
            <th scope="col">Waktu</th>
            {hasRevision ? <th scope="col">Revisi</th> : null}
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.slug}>
              <th scope="row" className="font-bold">
                {item.name}
              </th>
              <td className="font-bold">{packagePriceLabel(item)}</td>
              <td>{item.outcome}</td>
              <td>{item.durationText ?? 'Tertulis di estimasi'}</td>
              {hasRevision ? (
                <td>
                  {item.revisionCount === null
                    ? 'Tertulis di estimasi'
                    : `${String(item.revisionCount)} putaran`}
                </td>
              ) : null}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
