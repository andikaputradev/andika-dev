import { cp, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { runMigrations } from '../../src/server/db/migrate';
import { expectSqlState, requireTestDatabaseUrl, resetDatabase } from './helpers';

const url = requireTestDatabaseUrl();
let workFolder = '';
let baseline = 0;

interface Journal {
  version: string;
  dialect: string;
  entries: { idx: number; version: string; when: number; tag: string; breakpoints: boolean }[];
}

async function withClient<T>(action: (client: pg.Client) => Promise<T>): Promise<T> {
  const client = new pg.Client({ connectionString: url });
  await client.connect();
  try {
    return await action(client);
  } finally {
    await client.end();
  }
}

async function appliedCount(): Promise<number> {
  return withClient(async (client) => {
    const result = await client.query<{ total: string }>(
      'select count(*) as total from drizzle.__drizzle_migrations',
    );
    return Number(result.rows[0]?.total ?? 0);
  });
}

async function probeTableExists(): Promise<boolean> {
  return withClient(async (client) => {
    const result = await client.query<{ found: string | null }>(
      `select to_regclass('public.probe_table') as found`,
    );
    return result.rows[0]?.found !== null;
  });
}

async function addMigration(sql: string): Promise<void> {
  const journalPath = join(workFolder, 'meta', '_journal.json');
  const journal = JSON.parse(await readFile(journalPath, 'utf8')) as Journal;
  const last = journal.entries[journal.entries.length - 1];
  if (last === undefined) throw new Error('jurnal migrasi kosong');
  const tag = '9999_probe';
  if (!journal.entries.some((entry) => entry.tag === tag)) {
    journal.entries.push({
      idx: last.idx + 1,
      version: last.version,
      when: Date.now() + 60_000,
      tag,
      breakpoints: true,
    });
    await writeFile(journalPath, JSON.stringify(journal, null, 2));
  }
  await writeFile(join(workFolder, `${tag}.sql`), sql);
}

beforeAll(async () => {
  workFolder = await mkdtemp(join(tmpdir(), 'andikadev-migrations-'));
  await cp('drizzle', workFolder, { recursive: true });
  const journal = JSON.parse(
    await readFile(join(workFolder, 'meta', '_journal.json'), 'utf8'),
  ) as Journal;
  baseline = journal.entries.length;
});

afterAll(async () => {
  await rm(workFolder, { recursive: true, force: true });
});

describe('prosedur migrasi maju-aman', () => {
  it('menerapkan migrasi awal dan aman dijalankan ulang', async () => {
    await resetDatabase(url);
    await runMigrations(url, workFolder);
    await runMigrations(url, workFolder);
    expect(await appliedCount()).toBe(baseline);
  });

  it('migrasi yang gagal dibatalkan seluruhnya dan versi sebelumnya tetap utuh', async () => {
    await addMigration(
      'CREATE TABLE "probe_table" ("id" integer);--> statement-breakpoint\nSELECT 1/0;',
    );
    await expectSqlState(runMigrations(url, workFolder), '22012');
    expect(await probeTableExists()).toBe(false);
    expect(await appliedCount()).toBe(baseline);
  });

  it('perbaikan maju berhasil diterapkan sesudah kegagalan', async () => {
    await addMigration('CREATE TABLE "probe_table" ("id" integer);');
    await runMigrations(url, workFolder);
    expect(await probeTableExists()).toBe(true);
    expect(await appliedCount()).toBe(baseline + 1);
  });

  it('dua runner bersamaan tidak menerapkan migrasi ganda (kunci advisory)', async () => {
    await resetDatabase(url);
    await Promise.all([runMigrations(url, workFolder), runMigrations(url, workFolder)]);
    expect(await appliedCount()).toBe(baseline + 1);
  });
});
