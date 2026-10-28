import pg from 'pg';
import { createDatabase, type DatabaseHandle } from '../../src/server/db/database';
import { runMigrations } from '../../src/server/db/migrate';
import { getPgErrorCode } from '../../src/server/db/pg-errors';

export function requireTestDatabaseUrl(): string {
  const url = process.env.TEST_DATABASE_URL;
  if (url === undefined || url === '') {
    throw new Error('TEST_DATABASE_URL belum diisi; uji integrasi membutuhkan Postgres nyata.');
  }
  return url;
}

export async function resetDatabase(url: string): Promise<void> {
  const client = new pg.Client({ connectionString: url });
  await client.connect();
  try {
    await client.query('drop schema if exists public cascade');
    await client.query('drop schema if exists drizzle cascade');
    await client.query('create schema public');
  } finally {
    await client.end();
  }
}

export async function migratedDatabase(): Promise<DatabaseHandle> {
  const url = requireTestDatabaseUrl();
  await resetDatabase(url);
  await runMigrations(url, 'drizzle');
  return createDatabase(url, { max: 2 });
}

export async function expectSqlState(promise: Promise<unknown>, code: string): Promise<void> {
  const outcome = await promise.then(
    () => undefined,
    (error: unknown) => error,
  );
  if (getPgErrorCode(outcome) !== code) {
    throw new Error(`Diharapkan galat SQLSTATE ${code}, diterima: ${String(outcome)}`);
  }
}
