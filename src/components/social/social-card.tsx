import { LOGO_PATH, LOGO_VIEW_BOX } from '@/components/brand/logo-ap';
import { cardColors as color } from '@/config/theme';
import { cardSize, cardTitleSize } from '@/lib/seo/social-card';

export const cardFonts = { title: 'Archivo Judul', label: 'Archivo Label' } as const;

const { width, height } = cardSize;
const MARGIN = 36;
const CUT = 72;
const RUN = CUT * 0.65;
const MODULE = { height: 60, slant: 39, lift: 12 };

const plate = [
  [MARGIN + RUN, MARGIN],
  [width - MARGIN, MARGIN],
  [width - MARGIN, height - MARGIN - CUT],
  [width - MARGIN - RUN, height - MARGIN],
  [MARGIN, height - MARGIN],
  [MARGIN, MARGIN + CUT],
]
  .map((point) => point.join(','))
  .join(' ');

function moduleShape(length: number): string {
  return `${MODULE.slant},0 ${length},0 ${length - MODULE.slant},${MODULE.height} 0,${MODULE.height}`;
}

function SectionModule({ label }: Readonly<{ label: string }>) {
  const length = Math.round(label.length * 15.5) + MODULE.slant * 2 + 28;
  const slotShift = MODULE.lift * 0.65;
  return (
    <div
      style={{
        display: 'flex',
        position: 'relative',
        width: length + slotShift + 4,
        height: MODULE.height + MODULE.lift + 4,
      }}
    >
      <svg
        width={length + slotShift + 4}
        height={MODULE.height + MODULE.lift + 4}
        style={{ position: 'absolute', top: 0, left: 0 }}
      >
        <polygon
          points={moduleShape(length)}
          transform={`translate(2 ${MODULE.lift + 2})`}
          fill="none"
          stroke={color.line}
          strokeWidth={2}
        />
        <polygon
          points={moduleShape(length)}
          transform={`translate(${slotShift + 2} 2)`}
          fill={color.module}
        />
      </svg>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginLeft: slotShift + 2,
          marginTop: 2,
          width: length,
          height: MODULE.height,
          color: color.moduleInk,
          fontFamily: cardFonts.label,
          fontSize: 32,
        }}
      >
        {label}
      </div>
    </div>
  );
}

export interface SocialCardProps {
  section: string;
  title: string;
  brand: string;
  host: string;
}

export function SocialCard({ section, title, brand, host }: Readonly<SocialCardProps>) {
  return (
    <div
      style={{ display: 'flex', position: 'relative', width, height, backgroundColor: color.page }}
    >
      <svg width={width} height={height} style={{ position: 'absolute', top: 0, left: 0 }}>
        <polygon points={plate} fill={color.plate} stroke={color.line} strokeWidth={4} />
      </svg>
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          width,
          height,
          padding: '84px 96px 76px',
        }}
      >
        <SectionModule label={section} />
        <div
          style={{
            display: 'flex',
            color: color.ink,
            fontFamily: cardFonts.title,
            fontSize: cardTitleSize(title),
            lineHeight: 1.08,
            letterSpacing: '-0.01em',
            maxWidth: 1000,
            wordBreak: 'break-word',
          }}
        >
          {title}
        </div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            fontFamily: cardFonts.label,
            fontSize: 34,
          }}
        >
          <svg width={83} height={62} viewBox={LOGO_VIEW_BOX}>
            <path d={LOGO_PATH} fill={color.ink} fillRule="evenodd" />
          </svg>
          <div style={{ display: 'flex', marginLeft: 22, color: color.ink }}>{brand}</div>
          <div style={{ display: 'flex', marginLeft: 'auto', color: color.soft }}>{host}</div>
        </div>
      </div>
    </div>
  );
}
