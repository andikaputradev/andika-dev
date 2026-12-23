import { isInternalPath, splitInternalHref } from '@/features/content/rich-text/links';

export const redirectCodes = [301, 302, 307, 308, 410] as const;
export type RedirectCode = (typeof redirectCodes)[number];

const reservedPrefixes = [
  '/admin',
  '/api',
  '/_next',
  '/_vercel',
  '/design',
  '/brand',
  '/kartu',
] as const;
const reservedFiles: readonly string[] = [
  '/favicon.ico',
  '/icon.svg',
  '/apple-icon.png',
  '/robots.txt',
  '/sitemap.xml',
  '/manifest.webmanifest',
  '/blog/rss.xml',
];

export const allowedRedirectHosts = ['wa.me', 'play.google.com', 'github.com'] as const;

export const MAX_CSV_ROWS = 500;
const MAX_PATH = 500;
const MAX_HOPS = 50;

export interface RedirectRule {
  fromPath: string;
  toPath: string | null;
  statusCode: RedirectCode;
}

export type PathResult = { ok: true; path: string } | { ok: false; reason: string };

export function normalizeFromPath(input: string): PathResult {
  let value = input.trim();
  if (/^https?:\/\//i.test(value)) {
    if (!URL.canParse(value)) return { ok: false, reason: 'alamat tidak terbaca' };
    value = new URL(value).pathname;
  }
  value = value.replace(/[?#].*$/s, '');
  if (!value.startsWith('/')) value = `/${value}`;
  try {
    value = decodeURI(value);
  } catch {
    return { ok: false, reason: 'path memuat pengodean yang rusak' };
  }
  value = value
    .normalize('NFC')
    .replace(/\/{2,}/g, '/')
    .toLowerCase();
  if (value.length > 1) value = value.replace(/\/+$/, '');
  if (value === '' || value === '/') return { ok: false, reason: 'beranda tidak dapat dialihkan' };
  if (value.length > MAX_PATH) return { ok: false, reason: 'path terlalu panjang' };
  if (
    !isInternalPath(value) ||
    /%/.test(value) ||
    value.split('/').some((part) => /^\.+$/.test(part))
  ) {
    return { ok: false, reason: 'path memuat karakter yang tidak diizinkan' };
  }
  if (isReserved(value) || reservedFiles.includes(value)) {
    return { ok: false, reason: 'path ini dipakai sistem' };
  }
  return { ok: true, path: value };
}

export function isReserved(path: string): boolean {
  return reservedPrefixes.some((prefix) => path === prefix || path.startsWith(`${prefix}/`));
}

export function normalizeToPath(input: string): PathResult {
  const value = input.trim();
  if (value.startsWith('/')) {
    if (!isInternalPath(value)) return { ok: false, reason: 'tujuan memuat karakter terlarang' };
    const { path, tail } = splitInternalHref(value);
    if (isReserved(path)) return { ok: false, reason: 'tujuan dipakai sistem' };
    if (path.split('/').some((part) => /^\.+$/.test(part))) {
      return { ok: false, reason: 'tujuan memuat karakter terlarang' };
    }
    const collapsed = path.replace(/\/{2,}/g, '/');
    const trimmed = collapsed.length > 1 ? collapsed.replace(/\/+$/, '') : collapsed;
    return { ok: true, path: `${trimmed}${tail}` };
  }
  if (!value.startsWith('https://') || !URL.canParse(value)) {
    return { ok: false, reason: 'tujuan harus path internal atau alamat https yang diizinkan' };
  }
  const url = new URL(value);
  const allowed =
    (allowedRedirectHosts as readonly string[]).includes(url.hostname) &&
    url.port === '' &&
    url.username === '' &&
    url.password === '';
  return allowed
    ? { ok: true, path: url.toString() }
    : { ok: false, reason: `host ${url.hostname} tidak ada dalam daftar izin` };
}

export interface ChainAnalysis {
  loop: boolean;
  hops: string[];
  finalTarget: string | null;
}

export function analyzeChain(
  rule: Pick<RedirectRule, 'fromPath' | 'toPath'>,
  existing: ReadonlyMap<string, string | null>,
): ChainAnalysis {
  const hops: string[] = [];
  const seen = new Set([rule.fromPath]);
  let target = rule.toPath;
  while (target !== null && target.startsWith('/') && hops.length <= MAX_HOPS) {
    const { path } = splitInternalHref(target);
    if (seen.has(path)) return { loop: true, hops, finalTarget: null };
    seen.add(path);
    if (!existing.has(path)) break;
    hops.push(path);
    target = existing.get(path) ?? null;
  }
  return { loop: hops.length > MAX_HOPS, hops, finalTarget: target };
}

export function retargetInMap(
  map: Map<string, string | null>,
  from: string,
  to: string | null,
): void {
  for (const [source, target] of map) {
    if (target === from) map.set(source, to);
  }
}

export interface CsvRow {
  line: number;
  from: string;
  to: string;
  code: string;
}

function parseCsvLine(line: string, delimiter: string): string[] | undefined {
  const cells: string[] = [];
  let cell = '';
  let quoted = false;
  for (let index = 0; index < line.length; index += 1) {
    const char = line[index] ?? '';
    if (quoted) {
      if (char === '"' && line[index + 1] === '"') {
        cell += '"';
        index += 1;
      } else if (char === '"') {
        quoted = false;
      } else {
        cell += char;
      }
    } else if (char === '"' && cell === '') {
      quoted = true;
    } else if (char === delimiter) {
      cells.push(cell.trim());
      cell = '';
    } else {
      cell += char;
    }
  }
  if (quoted) return undefined;
  cells.push(cell.trim());
  return cells;
}

export function parseRedirectCsv(source: string): { rows: CsvRow[]; errors: string[] } {
  const lines = source.replace(/^\uFEFF/, '').split(/\r\n|\n|\r/);
  const rows: CsvRow[] = [];
  const errors: string[] = [];
  const header = lines[0] ?? '';
  const delimiter = header.includes(';') && !header.includes(',') ? ';' : ',';
  lines.forEach((line, index) => {
    if (line.trim() === '') return;
    const cells = parseCsvLine(line, delimiter);
    if (cells === undefined) {
      errors.push(`Baris ${index + 1}: tanda kutip tidak lengkap.`);
      return;
    }
    const [from = '', to = '', code = '301'] = cells;
    if (index === 0 && /^(from|from_path|dari)$/i.test(from)) return;
    rows.push({ line: index + 1, from, to, code: code === '' ? '301' : code });
  });
  if (rows.length > MAX_CSV_ROWS) {
    errors.push(`Berkas memuat ${rows.length} baris; batasnya ${MAX_CSV_ROWS}.`);
  }
  return { rows: rows.slice(0, MAX_CSV_ROWS), errors };
}

export function parseCode(value: string | number): RedirectCode | undefined {
  return redirectCodes.find((code) => String(code) === String(value));
}
