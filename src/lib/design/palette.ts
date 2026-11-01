import { clampChroma, converter, inGamut, type Oklch } from 'culori';

type StepValue = string | readonly [lightness: number, chroma: number, hue: number];

export const rampDefinitions: Readonly<Record<string, Readonly<Record<number, StepValue>>>> = {
  tinta: {
    50: '#EDF1FF',
    100: [0.925, 0.028, 268],
    200: [0.86, 0.04, 267],
    300: [0.76, 0.055, 267],
    400: [0.66, 0.066, 266],
    500: [0.56, 0.074, 266],
    600: [0.47, 0.078, 266],
    700: [0.37, 0.078, 266],
    800: '#132046',
    900: '#0D1B3E',
    950: '#0B1430',
  },
  semen: {
    50: '#F8F9F7',
    100: '#E6EAE7',
    200: [0.89, 0.006, 154],
    300: [0.83, 0.007, 154],
    400: [0.74, 0.008, 154],
  },
  kobalt: {
    50: [0.965, 0.02, 270],
    100: [0.93, 0.04, 270],
    200: [0.87, 0.075, 271],
    300: '#8FA5FF',
    400: [0.64, 0.19, 268],
    500: [0.56, 0.225, 267],
    600: '#2447E8',
    700: [0.43, 0.21, 266],
    800: [0.36, 0.17, 266],
    900: [0.3, 0.13, 266],
    950: [0.25, 0.1, 266],
  },
  kuning: { 100: [0.96, 0.07, 95], 400: '#FFC800', 700: [0.58, 0.13, 70] },
  hijau: {
    100: [0.95, 0.04, 160],
    300: '#58D6A0',
    700: [0.49, 0.11, 159.6],
    900: [0.33, 0.07, 160],
  },
  merah: {
    100: [0.95, 0.03, 27],
    300: '#FF8A80',
    700: '#B3261E',
    900: [0.33, 0.1, 28],
  },
};

const toOklch = converter('oklch');
const insideSrgb = inGamut('rgb');

function round(value: number, digits: number): number {
  return Number(value.toFixed(digits));
}

function settle(color: Oklch): Oklch {
  let candidate: Oklch = {
    mode: 'oklch',
    l: round(color.l, 4),
    c: round(color.c, 4),
    h: round(color.h ?? 0, 1),
  };
  for (let attempt = 0; attempt < 20 && !insideSrgb(candidate); attempt += 1) {
    candidate = { ...candidate, c: round(candidate.c - 0.0001, 4) };
  }
  return candidate;
}

function formatOklch(color: Oklch): string {
  return `oklch(${String(color.l)} ${String(color.c)} ${String(color.h ?? 0)})`;
}

function resolveStep(family: string, step: string, value: StepValue): Oklch {
  if (typeof value === 'string') {
    const converted = toOklch(value);
    if (converted === undefined) {
      throw new Error(`Warna ${family}-${step} tidak dapat dibaca: ${value}`);
    }
    return converted;
  }
  return { mode: 'oklch', l: value[0], c: value[1], h: value[2] };
}

export function derivePrimitives(): Record<string, string> {
  const result: Record<string, string> = {};
  for (const [family, steps] of Object.entries(rampDefinitions)) {
    for (const [step, value] of Object.entries(steps)) {
      result[`${family}-${step}`] = formatOklch(settle(clampChroma(resolveStep(family, step, value), 'oklch')));
    }
  }
  return result;
}
