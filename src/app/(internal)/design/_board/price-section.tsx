import { fixtureNotice, priceExamples } from '@/design-fixtures/price-examples';
import { priceScale, priceScalePercent } from '@/lib/design/price-scale';
import { formatPriceLabel, formatRupiah } from '@/lib/format';
import { BoardSection } from './board-section';

const percentFormatter = new Intl.NumberFormat('en-US', {
  maximumFractionDigits: 2,
  useGrouping: false,
});

function percent(value: number): string {
  return `${percentFormatter.format(value)}%`;
}

const narrowSpan = 3;
const axisTicks = [priceScale.minimum, 1_000_000, priceScale.maximum];

export function PriceSection() {
  return (
    <BoardSection
      id="harga"
      title="Harga sebagai garis dimensi"
      intro="Kisaran biaya digambar seperti ukuran pada gambar teknik: ujung miring pada sudut tanda tangan, panjang mengikuti nilai pada skala logaritmik. Angka tetap ditulis sebagai teks dengan kata sampai; garis hanya membantu membandingkan sekilas."
    >
      <p className="type-label text-ink-muted">{fixtureNotice}</p>
      <div className="grid gap-4">
        <ul className="grid gap-6">
          {priceExamples.map(({ id, name, price }) => {
            const label = formatPriceLabel(price);
            const { minIdr, maxIdr, onRequest } = price;
            const hasBar = !onRequest && minIdr !== null;
            const start = hasBar ? priceScalePercent(minIdr) : 0;
            const end = hasBar && maxIdr !== null ? priceScalePercent(maxIdr) : hasBar ? 100 : 0;
            const isSingle = hasBar && maxIdr === minIdr;
            const left = isSingle ? Math.max(0, start - narrowSpan / 2) : start;
            const span = isSingle ? narrowSpan : end - start;
            return (
              <li key={id} className="price-row">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="type-label">{name}</span>
                  <span className="ap-tag">{label}</span>
                </div>
                {hasBar ? (
                  <div className="price-ruler" aria-hidden="true">
                    <span
                      className="dimension-bar"
                      data-open={maxIdr === null ? 'end' : undefined}
                      style={{ insetInlineStart: percent(left), inlineSize: percent(span) }}
                    />
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
        <div className="price-axis" aria-hidden="true">
          {axisTicks.map((amount, index) => (
            <span
              key={amount}
              className="price-tick"
              data-edge={index === axisTicks.length - 1 ? 'end' : undefined}
              style={
                index === axisTicks.length - 1
                  ? undefined
                  : { insetInlineStart: percent(priceScalePercent(amount)) }
              }
            >
              {formatRupiah(amount)}
            </span>
          ))}
        </div>
      </div>
      <p className="type-label text-ink-muted">
        Skala logaritmik: jarak antartanda mewakili rasio harga, bukan selisih rupiah.
      </p>
    </BoardSection>
  );
}
