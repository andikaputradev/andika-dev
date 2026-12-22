import { execFileSync } from 'node:child_process';
import { z } from 'zod';

const permissive = new Set([
  '(MIT OR CC0-1.0)',
  '0BSD',
  'Apache-2.0',
  'BSD-2-Clause',
  'BSD-3-Clause',
  'BlueOak-1.0.0',
  'ISC',
  'MIT',
  'MIT-0',
]);

const reviewed: Record<string, RegExp> = {
  'LGPL-3.0-or-later': /^@img\/sharp-libvips-/,
  'CC-BY-4.0': /^caniuse-lite$/,
};

const schema = z.record(z.string(), z.array(z.object({ name: z.string() })));
const output = execFileSync('pnpm', ['licenses', 'list', '--prod', '--json'], {
  encoding: 'utf8',
  maxBuffer: 32 * 1024 * 1024,
});
const groups = schema.parse(JSON.parse(output));
const problems = Object.entries(groups).flatMap(([license, packages]) =>
  permissive.has(license)
    ? []
    : packages
        .filter(({ name }) => !(reviewed[license]?.test(name) ?? false))
        .map(({ name }) => `${name}: ${license}`),
);
if (problems.length > 0) {
  console.error(`Lisensi perlu ditinjau:\n${problems.join('\n')}`);
  process.exit(1);
}
const total = Object.values(groups).reduce((sum, packages) => sum + packages.length, 0);
console.log(`Lisensi ${total} paket produksi sesuai kebijakan.`);
