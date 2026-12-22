import { execFileSync } from 'node:child_process';

export default function globalSetup(): void {
  if (process.env.E2E_KEEP_DATA === '1') return;
  execFileSync(
    process.execPath,
    ['--conditions=react-server', '--import', 'tsx', 'e2e/support/prepare-database.ts'],
    { stdio: 'inherit' },
  );
}
