import { XMLParser } from 'fast-xml-parser';
import { SyntaxValidator } from 'fast-xml-validator';
import robotsParser from 'robots-parser';
import { z } from 'zod';
import type { AuditMode, PageReport } from './page-checks';

const CRAWLER = 'Googlebot';

const entrySchema = z.object({
  loc: z.url(),
  lastmod: z.iso.datetime({ offset: true }).optional(),
});
const undatedPaths = ['/kontak'];
const sitemapSchema = z.object({ urlset: z.object({ url: z.array(entrySchema).min(1) }) });

function wellFormed(xml: string): boolean {
  try {
    return new SyntaxValidator().validate(xml);
  } catch {
    return false;
  }
}

export function readSitemap(xml: string, origin: string, now: Date) {
  if (!wellFormed(xml)) {
    return { urls: [], problems: ['sitemap bukan XML yang sah'] };
  }
  const parser = new XMLParser({ parseTagValue: false, isArray: (name) => name === 'url' });
  const parsed = sitemapSchema.safeParse(parser.parse(xml));
  if (!parsed.success) {
    return { urls: [], problems: [`sitemap tidak sesuai skema: ${z.prettifyError(parsed.error)}`] };
  }
  const entries = parsed.data.urlset.url;
  const urls = entries.map(({ loc }) => loc);
  return {
    urls: [...new Set(urls)],
    problems: [
      ...urls
        .filter((url, index) => urls.indexOf(url) !== index)
        .map((url) => `URL ganda pada sitemap: ${url}`),
      ...urls
        .filter((url) => new URL(url).origin !== origin)
        .map((url) => `URL sitemap di luar domain: ${url}`),
      ...entries
        .filter(({ lastmod }) => lastmod !== undefined && new Date(lastmod) > now)
        .map(({ loc }) => `lastmod di masa depan: ${loc}`),
      ...entries
        .filter(({ loc, lastmod }) => {
          return lastmod === undefined && !undatedPaths.includes(new URL(loc).pathname);
        })
        .map(({ loc }) => `lastmod tidak ada: ${loc}`),
    ],
  };
}

export function robotsProblems(
  text: string,
  origin: string,
  urls: readonly string[],
  mode: AuditMode,
): string[] {
  const robots = robotsParser(`${origin}/robots.txt`, text);
  const allowed = (url: string) => robots.isAllowed(url, CRAWLER) === true;
  if (mode === 'disabled') {
    return [`${origin}/`, ...urls]
      .filter(allowed)
      .map((url) => `robots.txt masih mengizinkan ${url}`);
  }
  return [
    ...urls.filter((url) => !allowed(url)).map((url) => `robots.txt melarang ${url}`),
    ...['/admin', '/api/health']
      .filter((path) => allowed(`${origin}${path}`))
      .map((path) => `robots.txt mengizinkan ${path}`),
    ...(robots.getSitemaps().includes(`${origin}/sitemap.xml`)
      ? []
      : ['robots.txt tidak merujuk sitemap']),
  ];
}

const withoutHash = (url: string) => url.split('#')[0] ?? url;

function duplicates(pages: readonly PageReport[], field: 'title' | 'description'): string[] {
  const seen = new Map<string, string>();
  return pages.flatMap((page) => {
    const first = seen.get(page[field]);
    seen.set(page[field], first ?? page.url);
    return first === undefined ? [] : [`${field} sama pada ${first} dan ${page.url}`];
  });
}

export function siteProblems(
  pages: readonly PageReport[],
  sitemap: readonly string[],
  mode: AuditMode,
): string[] {
  const byUrl = new Map(pages.map((page) => [page.url, page]));
  const listed = new Set(sitemap);
  const linked = new Set(
    pages.flatMap((page) => page.links.map(withoutHash).filter((url) => url !== page.url)),
  );
  const anchors = pages.flatMap((page) =>
    page.links.flatMap((link) => {
      const [target = '', hash] = link.split('#');
      if (hash === undefined || hash === '') return [];
      const ids = byUrl.get(target)?.ids;
      return ids === undefined || ids.has(decodeURIComponent(hash))
        ? []
        : [`jangkar tidak ada: ${link} pada ${page.url}`];
    }),
  );
  if (mode === 'disabled') return anchors;
  return [
    ...anchors,
    ...sitemap.filter((url) => !linked.has(url)).map((url) => `halaman yatim: ${url}`),
    ...pages
      .filter((page) => page.indexTarget && !listed.has(page.url))
      .map((page) => `dapat diindeks tetapi tidak ada di sitemap: ${page.url}`),
    ...pages
      .filter((page) => !page.indexable && listed.has(page.url))
      .map((page) => `halaman noindex ada di sitemap: ${page.url}`),
    ...duplicates(
      pages.filter((page) => page.indexTarget),
      'title',
    ),
    ...duplicates(
      pages.filter((page) => page.indexTarget),
      'description',
    ),
  ];
}
