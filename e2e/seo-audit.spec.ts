import { expect, test } from '@playwright/test';
import { auditSite } from '../scripts/lib/seo-audit/crawl';
import { serverUrl } from './servers';

const cases = [
  { server: 'situs', mode: 'enabled' },
  { server: 'bawaan', mode: 'disabled' },
] as const;

for (const { server, mode } of cases) {
  test(`audit SEO mode ${mode} tanpa masalah`, async () => {
    const result = await auditSite(serverUrl(server), mode);
    await test.info().attach(`audit-seo-${mode}.json`, {
      contentType: 'application/json',
      body: JSON.stringify(result, null, 2),
    });
    expect(result.pages.length).toBeGreaterThan(3);
    expect(result.problems).toEqual([]);
    expect(result.pages.filter((page) => page.problems.length > 0)).toEqual([]);
  });
}
