import { spawn } from 'node:child_process';
import { rmSync } from 'node:fs';
import { servers } from '../e2e/servers';

type Env = Record<string, string | undefined>;

function run(command: string, args: string[], env: Env): Promise<void> {
  return new Promise((resolve, reject) => {
    spawn(command, args, { stdio: 'inherit', env: { ...process.env, ...env } }).on(
      'exit',
      (status) => {
        if (status === 0) resolve();
        else reject(new Error(`${command} ${args.join(' ')} berakhir dengan ${String(status)}`));
      },
    );
  });
}

const prepare = (script: string) =>
  run(
    process.execPath,
    ['--conditions=react-server', '--import', 'tsx', `e2e/support/${script}.ts`],
    {},
  );

await prepare('prepare-database');
await prepare('prepare-site-database');
for (const [name, { env }] of Object.entries(servers)) {
  console.log(`Build ${name}`);
  const directory = 'NEXT_DIST_DIR' in env ? env.NEXT_DIST_DIR : '.next';
  rmSync(`${directory}/cache/fetch-cache`, { recursive: true, force: true });
  await run('pnpm', ['build'], env);
}
