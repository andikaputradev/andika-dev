import { LogoAp } from '@/components/brand/logo-ap';
import { remToPixels } from '@/lib/design/units';
import type { TokenSheet } from '@/lib/design/css-tokens';
import { BoardSection } from './board-section';

interface Point {
  readonly x: number;
  readonly y: number;
}

const legFoot: Point = { x: 215, y: 818.4 };
const legTop: Point = { x: 531.4, y: 323.8 };
const barFoot: Point = { x: 426, y: 683.5 };
const barTop: Point = { x: 476.1, y: 606 };

const angleFormatter = new Intl.NumberFormat('id-ID', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

function angleBetween(from: Point, to: Point): number {
  return (Math.atan2(from.y - to.y, to.x - from.x) * 180) / Math.PI;
}

function along(origin: Point, degrees: number, distance: number): Point {
  const radians = (degrees * Math.PI) / 180;
  return { x: origin.x + Math.cos(radians) * distance, y: origin.y - Math.sin(radians) * distance };
}

function fixed(value: number): string {
  return value.toFixed(1);
}

const legAngle = angleBetween(legFoot, legTop);
const barAngle = angleBetween(barFoot, barTop);
const guideStart = along(legFoot, legAngle, -150);
const guideEnd = along(legFoot, legAngle, 640);
const baselineLeft: Point = { x: 90, y: legFoot.y };
const baselineRight: Point = { x: 360, y: legFoot.y };
const arcRadius = 110;
const arcStart: Point = { x: legFoot.x - arcRadius, y: legFoot.y };
const arcEnd = along(legFoot, legAngle + 180, arcRadius);
const arcPath = `M${fixed(arcStart.x)} ${fixed(arcStart.y)} A${String(arcRadius)} ${String(arcRadius)} 0 0 0 ${fixed(arcEnd.x)} ${fixed(arcEnd.y)}`;
const barGuideStart = along(barFoot, barAngle, -110);
const barGuideEnd = along(barFoot, barAngle, 150);

const sampleCuts = [
  { token: '--cut-sm', className: 'cut-sm', name: 'Kecil' },
  { token: '--cut-md', className: 'cut-md', name: 'Sedang' },
  { token: '--cut-lg', className: 'cut-lg', name: 'Besar' },
] as const;

const runFormatter = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 1 });
const ratioFormatter = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 2 });

export function LogoSection({ sheet }: Readonly<{ sheet: TokenSheet }>) {
  const runRatio = Number(sheet.primitives.get('--cut-run'));
  const legText = angleFormatter.format(legAngle);
  const barText = angleFormatter.format(barAngle);

  return (
    <BoardSection
      id="logo"
      title="Logo dan sudut tanda tangan"
      intro="Kaki kiri huruf A pada logo miring sekitar 57 derajat dari horizontal. Sudut yang sama dipakai pada setiap potongan sudut, sisi modul, dan takik, sehingga bentuk situs terikat pada merek ini dan bukan pada gaya umum."
    >
      <div className="frame-grid items-start">
        <figure className="cut-plate outlined cut-lg p-4">
          <svg
            viewBox="60 259 1100 770"
            role="img"
            aria-labelledby="logo-sudut-judul"
            className="h-auto w-full text-ink"
          >
            <title id="logo-sudut-judul">
              {`Logo AP dengan garis bantu sepanjang kaki kiri huruf A. Sudut terhadap horizontal ${legText} derajat.`}
            </title>
            <LogoAp
              x={201}
              y={309}
              width={851}
              height={637}
              role="presentation"
              aria-label={undefined}
              aria-hidden="true"
            />
            <g fill="none" className="stroke-action" strokeWidth={2}>
              <line
                x1={fixed(guideStart.x)}
                y1={fixed(guideStart.y)}
                x2={fixed(guideEnd.x)}
                y2={fixed(guideEnd.y)}
                strokeDasharray="8 6"
                vectorEffect="non-scaling-stroke"
              />
              <line
                x1={baselineLeft.x}
                y1={baselineLeft.y}
                x2={baselineRight.x}
                y2={baselineRight.y}
                strokeDasharray="8 6"
                vectorEffect="non-scaling-stroke"
              />
              <path d={arcPath} vectorEffect="non-scaling-stroke" />
              <line
                x1={fixed(barGuideStart.x)}
                y1={fixed(barGuideStart.y)}
                x2={fixed(barGuideEnd.x)}
                y2={fixed(barGuideEnd.y)}
                strokeDasharray="8 6"
                vectorEffect="non-scaling-stroke"
              />
            </g>
            <text x={200} y={985} fontSize={44} fontWeight={700} className="fill-ink">
              {legText} derajat
            </text>
          </svg>
          <figcaption className="type-label mt-3 text-ink-muted">
            Garis putus-putus: tepi luar kaki A ({legText} derajat) dan perpanjangan tepi kiri
            palang A ({barText} derajat).
          </figcaption>
        </figure>

        <div className="grid gap-4">
          <h3 className="type-h3">Cara membaca</h3>
          <ul className="type-body grid list-disc gap-2 ps-5">
            <li>
              Kaki kiri A: {legText} derajat. Palang A: {barText} derajat. Keduanya dihitung dari
              koordinat path public/brand/logo-ap.svg, bukan diperkirakan dari gambar.
            </li>
            <li>
              Potongan sudut memiliki rise S (vertikal) dan run {ratioFormatter.format(runRatio)} S
              (horizontal), sehingga sisi miringnya tetap pada sudut tanda tangan untuk ukuran
              berapa pun.
            </li>
            <li>
              Palang A yang terpisah dari kaki-kakinya menjadi modul lepas pertama di situs ini:
              jajaran genjang dengan sisi pada sudut yang sama.
            </li>
          </ul>
        </div>
      </div>

      <div className="grid gap-4">
        <h3 className="type-h3">Tiga ukuran potongan</h3>
        <div className="frame-grid">
          {sampleCuts.map(({ token, className, name }) => {
            const rise = remToPixels(sheet.primitives.get(token) ?? '');
            return (
              <div key={token} className={`cut-plate outlined ${className} p-5`}>
                <p className="type-label">{name}</p>
                <p className="type-body mt-1 text-ink-muted">
                  S = {runFormatter.format(rise)} px, run = {runFormatter.format(rise * runRatio)}{' '}
                  px
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </BoardSection>
  );
}
