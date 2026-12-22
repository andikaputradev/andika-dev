import { encode } from 'uqr';

export function QrCode({ value, label }: Readonly<{ value: string; label: string }>) {
  const { data, size } = encode(value, { ecc: 'M', border: 2 });
  const path = data
    .flatMap((row, y) => row.map((dark, x) => (dark ? `M${x} ${y}h1v1h-1z` : '')))
    .join('');
  return (
    <svg
      role="img"
      aria-label={label}
      viewBox={`0 0 ${size} ${size}`}
      shapeRendering="crispEdges"
      className="size-56 bg-(--semen-50) text-(--tinta-950)"
    >
      <path d={path} fill="currentColor" />
    </svg>
  );
}
