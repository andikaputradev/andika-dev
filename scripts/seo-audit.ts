import { writeFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { z } from 'zod';
import { auditSite } from './lib/seo-audit/crawl';

const { values } = parseArgs({
  options: {
    base: { type: 'string', default: 'http://127.0.0.1:3103' },
    mode: { type: 'string', default: 'enabled' },
    out: { type: 'string' },
  },
});
const options = z
  .object({ base: z.url(), mode: z.enum(['enabled', 'disabled']), out: z.string().optional() })
  .parse(values);

const result = await auditSite(new URL(options.base).origin, options.mode);
if (options.out !== undefined) {
  writeFileSync(options.out, `${JSON.stringify(result, null, 2)}\n`);
}
for (const problem of result.problems) console.error(`situs: ${problem}`);
for (const { url, problems } of result.pages) {
  for (const problem of problems) console.error(`${url}: ${problem}`);
}
const total =
  result.problems.length + result.pages.reduce((sum, page) => sum + page.problems.length, 0);
console.log(
  `Audit SEO mode ${result.mode}: ${String(result.pages.length)} halaman diperiksa, ${String(result.sitemapUrls)} URL sitemap, ${String(total)} masalah.`,
);
process.exit(total === 0 ? 0 : 1);
