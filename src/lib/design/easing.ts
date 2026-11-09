export interface CubicBezier {
  readonly x1: number;
  readonly y1: number;
  readonly x2: number;
  readonly y2: number;
}

export interface BezierGeometry {
  readonly curve: string;
  readonly reference: string;
  readonly viewBox: string;
}

const bezierPattern =
  /^cubic-bezier\(\s*(?<x1>-?\d*\.?\d+)\s*,\s*(?<y1>-?\d*\.?\d+)\s*,\s*(?<x2>-?\d*\.?\d+)\s*,\s*(?<y2>-?\d*\.?\d+)\s*\)$/u;

export function parseCubicBezier(value: string): CubicBezier {
  const groups = bezierPattern.exec(value.trim())?.groups;
  if (groups === undefined) {
    throw new Error(`Bukan fungsi cubic-bezier yang valid: ${value}`);
  }
  const parsed = {
    x1: Number(groups.x1),
    y1: Number(groups.y1),
    x2: Number(groups.x2),
    y2: Number(groups.y2),
  };
  if (!Object.values(parsed).every((component) => Number.isFinite(component))) {
    throw new Error(`Komponen cubic-bezier tidak berhingga: ${value}`);
  }
  if (parsed.x1 < 0 || parsed.x1 > 1 || parsed.x2 < 0 || parsed.x2 > 1) {
    throw new Error(`Sumbu x cubic-bezier harus 0 sampai 1: ${value}`);
  }
  return parsed;
}

function coordinate(t: number, p1: number, p2: number): number {
  const inverse = 1 - t;
  return 3 * inverse * inverse * t * p1 + 3 * inverse * t * t * p2 + t * t * t;
}

function round(value: number): string {
  return value.toFixed(2);
}

export function bezierGeometry(curve: CubicBezier, size: number, steps = 32): BezierGeometry {
  const points = Array.from({ length: steps + 1 }, (_, index) => {
    const t = index / steps;
    return { x: coordinate(t, curve.x1, curve.x2), y: coordinate(t, curve.y1, curve.y2) };
  });
  const lowest = Math.min(0, ...points.map((point) => point.y));
  const highest = Math.max(1, ...points.map((point) => point.y));
  const padding = size * 0.08;
  const top = size * (1 - highest) - padding;
  const height = size * (highest - lowest) + padding * 2;
  const path = points
    .map(
      (point, index) =>
        `${index === 0 ? 'M' : 'L'}${round(point.x * size)} ${round(size - point.y * size)}`,
    )
    .join(' ');
  return {
    curve: path,
    reference: `M0 ${round(size)} L${round(size)} 0`,
    viewBox: `${round(-padding)} ${round(top)} ${round(size + padding * 2)} ${round(height)}`,
  };
}
