import pLimit from 'p-limit';
import { imageProblems, type FetchedImage } from './card-checks';
import { inspectPage, type AuditMode, type FetchedPage, type PageReport } from './page-checks';
import { readSitemap, robotsProblems, siteProblems } from './site-checks';

const CONCURRENCY = 4;
const TIMEOUT_MS = 15_000;
const MAX_PAGES = 2_000;

export interface AuditResult {
  origin: string;
  mode: AuditMode;
  sitemapUrls: number;
  pages: Pick<PageReport, 'url' | 'title' | 'description' | 'indexable' | 'problems'>[];
  problems: string[];
}

const request = (url: string) =>
  fetch(url, {
    redirect: 'manual',
    signal: AbortSignal.timeout(TIMEOUT_MS),
    headers: { 'User-Agent': 'andikadev-seo-audit', Accept: 'text/html,*/*' },
  });

async function getImage(url: string): Promise<FetchedImage> {
  const response = await request(url);
  return {
    url,
    status: response.status,
    type: response.headers.get('content-type') ?? '',
    body: Buffer.from(await response.arrayBuffer()),
  };
}

async function get(url: string): Promise<FetchedPage> {
  const response = await request(url);
  return {
    url,
    status: response.status,
    headers: new Map(response.headers),
    body: await response.text(),
  };
}

const isHtml = (page: FetchedPage) =>
  (page.headers.get('content-type') ?? '').startsWith('text/html');

async function variantProblems(origin: string, urls: readonly string[]): Promise<string[]> {
  const nested = urls.find((url) => /^\/[^/]+\/[^/]*[a-z][^/]*$/.test(new URL(url).pathname));
  const variants = nested === undefined ? [] : [`${nested}/`, nested.replace(/[^/]+$/, upper)];
  const redirects = await Promise.all(
    variants.map(async (variant) => {
      const { status, headers } = await get(variant);
      const target = new URL(headers.get('location') ?? '', origin).toString();
      return status === 308 && target === nested
        ? []
        : [`varian ${variant} memberi ${String(status)} ke ${target}`];
    }),
  );
  const missing = await get(`${origin}/halaman-yang-tidak-ada`);
  return [
    ...redirects.flat(),
    ...(missing.status === 404 ? [] : [`URL tak dikenal memberi ${String(missing.status)}`]),
    ...(/<meta name="robots" content="[^"]*noindex/.test(missing.body)
      ? []
      : ['halaman 404 tidak noindex']),
    ...(missing.body.includes('Halaman tidak ditemukan</h1>')
      ? []
      : ['isi halaman 404 tidak ada pada HTML awal']),
  ];
}

function upper(segment: string): string {
  return segment.toUpperCase();
}

export async function auditSite(origin: string, mode: AuditMode): Promise<AuditResult> {
  const limit = pLimit(CONCURRENCY);
  const [robots, sitemapFile] = await Promise.all([
    get(`${origin}/robots.txt`),
    get(`${origin}/sitemap.xml`),
  ]);
  const problems: string[] = [];
  if (robots.status !== 200) problems.push(`robots.txt memberi ${String(robots.status)}`);
  if (sitemapFile.status !== 200) problems.push(`sitemap memberi ${String(sitemapFile.status)}`);
  const sitemap = readSitemap(sitemapFile.body, origin, new Date());
  problems.push(...sitemap.problems, ...robotsProblems(robots.body, origin, sitemap.urls, mode));

  const visited = new Set<string>();
  const pages: PageReport[] = [];
  const images = new Set<string>();
  let queue = [...new Set([`${origin}/`, ...sitemap.urls])];
  while (queue.length > 0) {
    if (visited.size + queue.length > MAX_PAGES) {
      problems.push(`penjelajahan melampaui ${String(MAX_PAGES)} halaman`);
      break;
    }
    for (const url of queue) visited.add(url);
    const fetched = await Promise.all(queue.map((url) => limit(() => get(url))));
    const found = new Set<string>();
    for (const page of fetched) {
      if (page.status !== 200) {
        problems.push(`tautan rusak atau dialihkan: ${page.url} memberi ${String(page.status)}`);
      } else if (isHtml(page)) {
        const report = inspectPage(page, mode);
        pages.push(report);
        for (const image of report.images) images.add(image);
        for (const link of report.links) found.add(link.split('#')[0] ?? link);
      }
    }
    queue = [...found].filter((url) => !visited.has(url));
  }

  const loaded = await Promise.all([...images].map((url) => limit(() => getImage(url))));
  problems.push(
    ...loaded.flatMap(imageProblems),
    ...siteProblems(pages, sitemap.urls, mode),
    ...(await variantProblems(origin, sitemap.urls)),
  );
  return {
    origin,
    mode,
    sitemapUrls: sitemap.urls.length,
    pages: pages
      .map(({ url, title, description, indexable, problems: found }) => ({
        url,
        title,
        description,
        indexable,
        problems: found,
      }))
      .sort((a, b) => a.url.localeCompare(b.url)),
    problems,
  };
}
