import { load, type CheerioAPI } from 'cheerio';
import { formatRupiah } from '../../../src/lib/format';
import { graphProblems } from '../json-ld-check';

export interface FetchedPage {
  url: string;
  status: number;
  headers: ReadonlyMap<string, string>;
  body: string;
}

export interface PageReport {
  url: string;
  title: string;
  description: string;
  indexable: boolean;
  indexTarget: boolean;
  links: string[];
  images: string[];
  ids: ReadonlySet<string>;
  problems: string[];
}

export type AuditMode = 'enabled' | 'disabled';

const noindexPaths = [/^\/blog\/tag\//, /^\/kontak\/terima-kasih$/, /^\/portofolio\?layanan=/];

const canonicalVariants = /^\/kontak\?layanan=[a-z0-9-]+$/;

function isCanonicalVariant(url: string): boolean {
  const { pathname, search } = new URL(url);
  return canonicalVariants.test(`${pathname}${search}`);
}

function mayBeNoindex(url: string): boolean {
  const { pathname, search } = new URL(url);
  return noindexPaths.some((pattern) => pattern.test(`${pathname}${search}`));
}

function ownAddress(url: string): string {
  const address = new URL(url);
  if (mayBeNoindex(url) || isCanonicalVariant(url)) address.search = '';
  return address.toString();
}

const limits = { title: [15, 65], description: [70, 170] } as const;

function between(value: string, [low, high]: readonly [number, number]): boolean {
  return value.length >= low && value.length <= high;
}

function textOf($: CheerioAPI, selector: string): string {
  return $(selector).text().replaceAll('\u00a0', ' ').replace(/\s+/g, ' ').trim();
}

function visibleText($: CheerioAPI): string {
  const copy = load($.html('body'));
  copy('script, style, template').remove();
  return copy('body').text().replaceAll('\u00a0', ' ');
}

function headProblems($: CheerioAPI, page: FetchedPage, title: string, description: string) {
  const problems: string[] = [];
  const content = (selector: string) => $(selector).attr('content') ?? '';
  const canonicals = $('link[rel="canonical"]');
  if (canonicals.length !== 1) problems.push(`canonical berjumlah ${String(canonicals.length)}`);
  const canonical = canonicals.attr('href');
  if (canonical !== undefined && new URL(canonical, page.url).toString() !== ownAddress(page.url)) {
    problems.push(`canonical menunjuk ${canonical}`);
  }
  if (canonical?.startsWith('/')) problems.push('canonical tidak absolut');
  if ($('title').length !== 1) problems.push('elemen title tidak tunggal');
  if (!between(title, limits.title)) problems.push(`panjang title ${String(title.length)}`);
  if (!between(description, limits.description)) {
    problems.push(`panjang deskripsi ${String(description.length)}`);
  }
  if ($('html').attr('lang') !== 'id') problems.push('atribut lang bukan id');
  if (!content('meta[name="viewport"]').includes('width=device-width')) {
    problems.push('viewport tidak ada');
  }
  for (const name of ['og:title', 'og:description', 'og:type', 'og:site_name']) {
    if (content(`meta[property="${name}"]`) === '') problems.push(`${name} kosong`);
  }
  const ogUrl = content('meta[property="og:url"]');
  if (ogUrl === '' || new URL(ogUrl, page.url).toString() !== ownAddress(page.url)) {
    problems.push(`og:url menunjuk ${ogUrl}`);
  }
  if (!/^https?:\/\//.test(content('meta[property="og:image"]'))) {
    problems.push('og:image tidak absolut');
  }
  return problems;
}

function bodyProblems($: CheerioAPI, text: string): string[] {
  const problems: string[] = [];
  const headings = $('h1, h2, h3, h4, h5, h6')
    .map((_, element) => Number(element.tagName.slice(1)))
    .get();
  const tops = headings.filter((level) => level === 1).length;
  if (tops !== 1) problems.push(`H1 berjumlah ${String(tops)}`);
  if (tops === 1 && textOf($, 'h1') === '') problems.push('H1 kosong');
  headings.forEach((level, index) => {
    const previous = headings[index - 1];
    if (previous !== undefined && level > previous + 1) {
      problems.push(`urutan judul melompat dari H${String(previous)} ke H${String(level)}`);
    }
  });
  $('img').each((_, element) => {
    const image = $(element);
    const source = image.attr('src') ?? '';
    if (image.attr('alt') === undefined) problems.push(`gambar tanpa alt: ${source}`);
    if (!image.attr('width') || !image.attr('height')) {
      problems.push(`gambar tanpa dimensi: ${source}`);
    }
  });
  const seen = new Set<string>();
  $('[id]').each((_, element) => {
    const id = $(element).attr('id') ?? '';
    if (seen.has(id)) problems.push(`id ganda: ${id}`);
    seen.add(id);
  });
  if (/[\u2013\u2014]/.test(text)) problems.push('teks memuat tanda pisah panjang');
  return problems;
}

function resourceProblems($: CheerioAPI, origin: string): string[] {
  const sources = $('[src], link[rel="stylesheet"], link[rel="preload"], source[srcset]')
    .map((_, element) => $(element).attr('src') ?? $(element).attr('href') ?? '')
    .get();
  return sources
    .filter((source) => source.startsWith('http:') && !source.startsWith(`${origin}/`))
    .map((source) => `sumber daya tidak aman: ${source}`);
}

function headerProblems(headers: ReadonlyMap<string, string>): string[] {
  const problems: string[] = [];
  const policy = headers.get('content-security-policy') ?? '';
  const defaults = policy.match(/default-src/g)?.length ?? 0;
  if (defaults !== 1) problems.push(`CSP berjumlah ${String(defaults)}`);
  if (!(headers.get('strict-transport-security') ?? '').includes('max-age=')) {
    problems.push('HSTS tidak ada');
  }
  return problems;
}

const priceKeys = ['price', 'minPrice', 'maxPrice'];

function collect(value: unknown, keys: readonly string[], found = new Set<unknown>()) {
  if (Array.isArray(value)) {
    for (const item of value) collect(item, keys, found);
  } else if (typeof value === 'object' && value !== null) {
    for (const [key, child] of Object.entries(value)) {
      if (keys.includes(key)) found.add(child);
      else collect(child, keys, found);
    }
  }
  return found;
}

interface GraphNode {
  '@type'?: unknown;
  itemListElement?: { name?: unknown }[];
}

function graphNodes(graph: unknown): GraphNode[] {
  if (typeof graph !== 'object' || graph === null || !('@graph' in graph)) return [];
  return Array.isArray(graph['@graph']) ? (graph['@graph'] as GraphNode[]) : [];
}

function readGraph($: CheerioAPI): { graph?: unknown; problem?: string } {
  const scripts = $('script[type="application/ld+json"]');
  if (scripts.length !== 1) return { problem: `JSON-LD berjumlah ${String(scripts.length)}` };
  try {
    return { graph: JSON.parse(scripts.text()) };
  } catch {
    return { problem: 'JSON-LD bukan JSON yang sah' };
  }
}

function jsonLdProblems($: CheerioAPI, graph: unknown, page: FetchedPage, text: string): string[] {
  const { origin, pathname } = new URL(page.url);
  const problems = graphProblems(graph, origin);
  for (const price of collect(graph, priceKeys)) {
    if (!text.includes(formatRupiah(Number(price)).replaceAll('\u00a0', ' '))) {
      problems.push(`harga ${String(price)} tidak terlihat pada halaman`);
    }
  }
  const trail = graphNodes(graph).find((node) => node['@type'] === 'BreadcrumbList');
  if (pathname === '/') return problems;
  if (trail === undefined) return [...problems, 'BreadcrumbList tidak ada'];
  const visible = $('.crumbs li')
    .map((_, element) => $(element).text().trim())
    .get();
  const listed = (trail.itemListElement ?? []).map((item) => item.name);
  if (visible.join('|') !== listed.join('|')) {
    problems.push(`breadcrumb terlihat (${visible.join(', ')}) berbeda dari JSON-LD`);
  }
  return problems;
}

export function inspectPage(page: FetchedPage, mode: AuditMode): PageReport {
  const $ = load(page.body);
  const { origin } = new URL(page.url);
  const title = textOf($, 'head > title');
  const description = $('meta[name="description"]').attr('content')?.trim() ?? '';
  const metaRobots = $('meta[name="robots"]')
    .map((_, element) => $(element).attr('content') ?? '')
    .get()
    .join(', ');
  const headerRobots = page.headers.get('x-robots-tag') ?? '';
  const indexable = !/noindex/.test(`${metaRobots} ${headerRobots}`);
  const text = visibleText($);
  const { graph, problem } = readGraph($);
  const problems: string[] = [];
  if (page.status !== 200) problems.push(`status ${String(page.status)}`);
  if (mode === 'enabled') {
    if (!indexable && !mayBeNoindex(page.url)) problems.push('halaman memuat noindex');
    if (!indexable && /nofollow/.test(metaRobots)) problems.push('halaman noindex memuat nofollow');
    problems.push(...headProblems($, page, title, description));
    problems.push(...(problem === undefined ? jsonLdProblems($, graph, page, text) : [problem]));
  } else {
    if (!/noindex/.test(metaRobots)) problems.push('meta robots tidak memuat noindex');
    if (!/noindex/.test(headerRobots)) problems.push('X-Robots-Tag tidak memuat noindex');
  }
  problems.push(
    ...bodyProblems($, text),
    ...resourceProblems($, origin),
    ...headerProblems(page.headers),
  );
  const links = $('a[href]')
    .map((_, element) => new URL($(element).attr('href') ?? '', page.url).toString())
    .get()
    .concat([...collect(graph, ['url'])].filter((value) => typeof value === 'string'))
    .filter((href) => href.startsWith(`${origin}/`));
  const images = $('meta[property="og:image"], img[src]')
    .map((_, element) => $(element).attr('content') ?? $(element).attr('src') ?? '')
    .get()
    .map((source) => new URL(source, page.url).toString())
    .filter((source) => source.startsWith(`${origin}/`));
  return {
    url: page.url,
    title,
    description,
    indexable,
    indexTarget: indexable && !isCanonicalVariant(page.url),
    links: [...new Set(links)],
    images: [...new Set(images)],
    ids: new Set(
      $('[id]')
        .map((_, element) => $(element).attr('id') ?? '')
        .get(),
    ),
    problems,
  };
}
