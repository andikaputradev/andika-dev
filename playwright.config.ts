import { defineConfig } from '@playwright/test';
import { serverUrl, servers } from './e2e/servers';
import { authFiles } from './e2e/support/owner';

const browserPath = process.env.E2E_CHROMIUM_PATH;
const liveTurnstile = process.env.E2E_LIVE_TURNSTILE === '1';
const LIVE_SPEC = /e2e\/turnstile-nyata\.spec\.ts$/;
const serve =
  'node --import ./e2e/support/fake-providers.mjs node_modules/next/dist/bin/next start';

export default defineConfig({
  testDir: './e2e',
  globalSetup: './e2e/support/global-setup.ts',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: serverUrl('bawaan'),
    trace: { mode: 'retain-on-failure', snapshots: false },
    locale: 'id-ID',
    ...(browserPath === undefined ? {} : { launchOptions: { executablePath: browserPath } }),
  },
  projects: [
    ...(liveTurnstile ? [{ name: 'turnstile-nyata', testMatch: LIVE_SPEC }] : []),
    { name: 'audit', testMatch: /e2e\/seo-audit\.spec\.ts$/ },
    {
      name: 'publik',
      testMatch: /e2e\/[^/]+\.spec\.ts$/,
      testIgnore: [/e2e\/seo-audit\.spec\.ts$/, LIVE_SPEC],
    },
    { name: 'masuk', testMatch: /admin\/masuk\.setup\.ts$/, dependencies: ['audit'] },
    {
      name: 'admin',
      testMatch: /admin\/.*\.spec\.ts$/,
      dependencies: ['masuk'],
      use: { storageState: authFiles.state },
    },
    {
      name: 'akun',
      testMatch: /admin\/.*\.penutup\.ts$/,
      dependencies: ['admin'],
      use: { storageState: authFiles.state },
    },
  ],
  webServer: Object.values(servers).map(({ port, env }) => ({
    command: `${serve} --port ${String(port)}`,
    url: `http://127.0.0.1:${String(port)}/api/health`,
    env,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  })),
});
