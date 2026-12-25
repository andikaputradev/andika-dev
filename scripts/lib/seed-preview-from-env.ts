import { createDatabase } from '../../src/server/db/database';
import { services } from '../../src/server/db/schema';
import { runSeed, type SeedSummary } from '../../src/server/db/seed/run';

export async function seedPreviewFromEnv(): Promise<SeedSummary | undefined> {
  if (process.env.VERCEL_ENV !== 'preview') {
    throw new Error('Seed saat build hanya untuk preview.');
  }
  const url = process.env.DATABASE_URL_UNPOOLED;
  if (url === undefined || url === '') {
    throw new Error('DATABASE_URL_UNPOOLED belum diisi; seed memakai koneksi tanpa pool.');
  }
  const { db, close } = createDatabase(url, { max: 1 });
  try {
    const existing = await db.select({ id: services.id }).from(services).limit(1);
    return existing.length === 0 ? await runSeed(db) : undefined;
  } finally {
    await close();
  }
}
