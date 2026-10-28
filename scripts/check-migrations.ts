import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { evaluateMigration } from '../src/server/db/migration-guard';

const folder = 'drizzle';
const files = readdirSync(folder)
  .filter((name) => name.endsWith('.sql'))
  .sort();

let failures = 0;
for (const name of files) {
  const evaluation = evaluateMigration(readFileSync(join(folder, name), 'utf8'));
  if (!evaluation.allowed) {
    failures += 1;
    console.error(
      `${name}: pernyataan destruktif (${evaluation.destructive.join(', ')}) tanpa penanda persetujuan pemilik.`,
    );
  }
}

if (failures > 0) {
  process.exit(1);
}
console.log(`Pemeriksaan migrasi lulus (${String(files.length)} berkas).`);
