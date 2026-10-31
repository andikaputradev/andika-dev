import { defineConfig } from '@playwright/test';
import { serverUrl, servers } from './e2e/servers';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: serverUrl('bawaan'), trace: 'retain-on-failure' },
  webServer: Object.values(servers).map(({ port, env }) => ({
    command: `pnpm start --port ${String(port)}`,
    url: `http://127.0.0.1:${String(port)}/api/health`,
    env,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  })),
});
