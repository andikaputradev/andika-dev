import { AxeBuilder } from '@axe-core/playwright';
import { expect, test as base, type Page } from '@playwright/test';

interface Violation {
  directive: string;
  blocked: string;
  page: string;
}

declare global {
  interface Window {
    laporCsp?: (violation: Violation) => void;
  }
}

export const test = base.extend<{ watchCsp: undefined }>({
  watchCsp: [
    async ({ context }, use) => {
      const violations: Violation[] = [];
      await context.exposeFunction('laporCsp', (violation: Violation) => {
        violations.push(violation);
      });
      await context.addInitScript(() => {
        document.addEventListener('securitypolicyviolation', (event) => {
          window.laporCsp?.({
            directive: event.effectiveDirective,
            blocked: event.blockedURI,
            page: location.pathname,
          });
        });
      });
      await use(undefined);
      expect(violations, 'pelanggaran CSP').toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };

export async function openAdmin(page: Page, path: string, heading: string | RegExp): Promise<void> {
  await page.goto(path);
  await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible();
}

export const themes = ['light', 'dark'] as const;
export const widths = [390, 1440] as const;

export async function expectAccessibleEverywhere(page: Page, label: string): Promise<void> {
  for (const colorScheme of themes) {
    for (const width of widths) {
      await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
      await page.setViewportSize({ width, height: 900 });
      await expect(page.locator('html')).toHaveCSS('color-scheme', colorScheme);
      await expectAccessible(page, `${label} ${colorScheme} ${String(width)}`);
    }
  }
}

export async function expectAccessible(page: Page, label: string): Promise<void> {
  const { violations, incomplete, passes } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  const summary = violations.map(({ id, nodes }) => ({
    id,
    nodes: nodes
      .slice(0, 5)
      .map((node) => `${node.target.join(' ')}: ${node.failureSummary ?? ''}`),
  }));
  await test.info().attach(`axe ${label}`, {
    contentType: 'application/json',
    body: JSON.stringify({
      violations: summary,
      incomplete: incomplete.map(({ id, nodes }) => ({ id, nodes: nodes.length })),
      passes: passes.map(({ id }) => id),
    }),
  });
  expect.soft(summary, `axe pada ${label}`).toEqual([]);
}

export function uniqueName(base: string): string {
  return `${base} ${Date.now().toString(36)}${Math.floor(Math.random() * 1296).toString(36)}`;
}
