import { execFileSync } from 'node:child_process';
import { readFileSync, statSync } from 'node:fs';
import { extname } from 'node:path';
import { findForbiddenDashes } from '../src/lib/typography';

const TEXT_EXTENSIONS = new Set([
  '.ts',
  '.tsx',
  '.js',
  '.mjs',
  '.cjs',
  '.json',
  '.md',
  '.yml',
  '.yaml',
  '.css',
  '.sql',
  '.svg',
  '.html',
  '.txt',
  '.example',
]);
const SKIPPED_PREFIXES = ['design/brand/source/', 'pnpm-lock.yaml'];

const listing = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], {
  encoding: 'utf8',
});
const files = listing.split('\n').filter((path) => path !== '');

let violations = 0;
for (const path of files) {
  if (SKIPPED_PREFIXES.some((prefix) => path.startsWith(prefix))) continue;
  if (!TEXT_EXTENSIONS.has(extname(path))) continue;
  if (statSync(path).size > 2_000_000) continue;
  for (const finding of findForbiddenDashes(readFileSync(path, 'utf8'))) {
    violations += 1;
    console.error(`${path}:${String(finding.line)}:${String(finding.column)} ${finding.codePoint}`);
  }
}

if (violations > 0) {
  console.error(`Ditemukan ${String(violations)} em dash atau en dash.`);
  process.exit(1);
}
console.log(`Tipografi lulus (${String(files.length)} berkas diperiksa).`);
