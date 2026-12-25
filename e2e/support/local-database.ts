import pg from 'pg';
import { runMigrations } from '../../src/server/db/migrate';

function assertLocal(url: string): URL {
  const parsed = new URL(url);
  if (!['127.0.0.1', 'localhost'].includes(parsed.hostname)) {
    throw new Error('Uji e2e mengosongkan basis data, jadi hanya boleh memakai Postgres lokal.');
  }
  return parsed;
}

async function run(url: string, statements: readonly string[]): Promise<void> {
  const client = new pg.Client({ connectionString: url });
  await client.connect();
  try {
    for (const statement of statements) await client.query(statement);
  } finally {
    await client.end();
  }
}

export async function ensureDatabase(url: string, adminUrl: string): Promise<void> {
  const name = assertLocal(url).pathname.slice(1);
  assertLocal(adminUrl);
  const client = new pg.Client({ connectionString: adminUrl });
  await client.connect();
  try {
    const { rowCount } = await client.query('select 1 from pg_database where datname = $1', [name]);
    if (rowCount === 0) await client.query(`create database ${pg.escapeIdentifier(name)}`);
  } finally {
    await client.end();
  }
}

export async function resetDatabase(url: string): Promise<void> {
  assertLocal(url);
  await run(url, [
    'drop schema if exists public cascade',
    'drop schema if exists drizzle cascade',
    'create schema public',
  ]);
  await runMigrations(url, 'drizzle');
}
