export const CARD_PREFIX = '/kartu';
export const cardSize = { width: 1200, height: 630 } as const;

const HOME_FILE = 'beranda';
const EXTENSION = '.png';
const MAX_TITLE = 96;
const unsupported = /[^\u0020-\u007e\u00a1-\u00ff\u2018\u2019\u201c\u201d\u2026]/gu;

export function cardPath(pagePath: string): string {
  const base = pagePath.replace(/\/halaman\/\d+$/, '');
  return `${CARD_PREFIX}${base === '/' ? `/${HOME_FILE}` : base}${EXTENSION}`;
}

export function pagePathOfCard(segments: readonly string[]): string | null {
  const joined = segments.join('/');
  if (!joined.endsWith(EXTENSION)) return null;
  const name = joined.slice(0, -EXTENSION.length);
  return name === HOME_FILE ? '/' : `/${name}`;
}

export function cardTitle(text: string, fallback: string): string {
  const clean = text.normalize('NFC').replace(unsupported, ' ').replace(/\s+/g, ' ').trim();
  if (clean === '') return fallback;
  if (clean.length <= MAX_TITLE) return clean;
  const cut = clean.slice(0, MAX_TITLE);
  const lastSpace = cut.lastIndexOf(' ');
  return `${cut.slice(0, lastSpace > 0 ? lastSpace : MAX_TITLE).replace(/[\s,.;:]+$/, '')}\u2026`;
}

const titleSizes = [
  { size: 92, length: 34, word: 14 },
  { size: 74, length: 52, word: 18 },
  { size: 60, length: 78, word: 22 },
  { size: 52, length: MAX_TITLE + 1, word: 27 },
] as const;
const SMALLEST_TITLE = 40;

export function cardTitleSize(title: string): number {
  const longestWord = Math.max(...title.split(' ').map((word) => word.length));
  const fit = titleSizes.find(({ length, word }) => title.length <= length && longestWord <= word);
  return fit?.size ?? SMALLEST_TITLE;
}
