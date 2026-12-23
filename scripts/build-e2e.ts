import { spawnSync } from 'node:child_process';
import { servers } from '../e2e/servers';

for (const name of ['bawaan', 'produksi'] as const) {
  console.log(`Build ${name}`);
  const { status } = spawnSync('pnpm', ['build'], {
    stdio: 'inherit',
    env: { ...process.env, ...servers[name].env },
  });
  if (status !== 0) process.exit(status ?? 1);
}
