import { createDatabase } from '../src/server/db/database';
import { runSeed } from '../src/server/db/seed/run';
import { loadLocalEnv } from './lib/load-env';

loadLocalEnv();

const url = process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL;
if (url === undefined || url === '') {
  console.error('DATABASE_URL_UNPOOLED atau DATABASE_URL belum diisi.');
  process.exit(1);
}

const { db, close } = createDatabase(url, { max: 1 });
try {
  const summary = await runSeed(db);
  console.log('Seed selesai:', JSON.stringify(summary));
} finally {
  await close();
}
