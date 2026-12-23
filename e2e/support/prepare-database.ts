import pg from 'pg';
import { createAuth } from '../../src/server/auth/auth';
import { createDatabase } from '../../src/server/db/database';
import { runMigrations } from '../../src/server/db/migrate';
import { createOwnerAccountService } from '../../src/server/services/owner-account';
import { createUnitOfWork } from '../../src/server/unit-of-work';
import { loadLocalEnv } from '../../scripts/lib/load-env';
import { owner } from './owner';
import { createSampleContent } from './sample-content';

loadLocalEnv();

const { DATABASE_URL: url, BETTER_AUTH_SECRET: secret, BETTER_AUTH_URL: baseUrl } = process.env;
if (!url || !secret || !baseUrl) throw new Error('Env basis data dan auth untuk e2e belum diisi.');
if (!['127.0.0.1', 'localhost'].includes(new URL(url).hostname)) {
  throw new Error('Uji e2e mengosongkan basis data, jadi hanya boleh memakai Postgres lokal.');
}

const client = new pg.Client({ connectionString: url });
await client.connect();
await client.query('drop schema if exists public cascade');
await client.query('drop schema if exists drizzle cascade');
await client.query('create schema public');
await client.end();
await runMigrations(url, 'drizzle');

const handle = createDatabase(url, { max: 2 });
await createOwnerAccountService({
  auth: createAuth({ db: handle.db, secret, baseUrl }),
  uow: createUnitOfWork(handle.db, { invalidate: () => undefined }),
}).create({ name: owner.name, email: owner.email, password: owner.password });
await createSampleContent(handle);
await handle.close();
