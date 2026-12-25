import { createAuth } from '../../src/server/auth/auth';
import { createDatabase } from '../../src/server/db/database';
import { createOwnerAccountService } from '../../src/server/services/owner-account';
import { createUnitOfWork } from '../../src/server/unit-of-work';
import { loadLocalEnv } from '../../scripts/lib/load-env';
import { resetDatabase } from './local-database';
import { owner } from './owner';
import { createSampleContent } from './sample-content';

loadLocalEnv();

const { DATABASE_URL: url, BETTER_AUTH_SECRET: secret, BETTER_AUTH_URL: baseUrl } = process.env;
if (!url || !secret || !baseUrl) throw new Error('Env basis data dan auth untuk e2e belum diisi.');

await resetDatabase(url);

const handle = createDatabase(url, { max: 2 });
await createOwnerAccountService({
  auth: createAuth({ db: handle.db, secret, baseUrl }),
  uow: createUnitOfWork(handle.db, { invalidate: () => undefined }),
}).create({ name: owner.name, email: owner.email, password: owner.password });
await createSampleContent(handle);
await handle.close();
