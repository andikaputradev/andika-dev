import { runMigrations } from '../../src/server/db/migrate';

export async function migrateFromEnv(): Promise<void> {
  const url = process.env.DATABASE_URL_UNPOOLED;
  if (url === undefined || url === '') {
    throw new Error('DATABASE_URL_UNPOOLED belum diisi; migrasi memakai koneksi tanpa pool.');
  }
  await runMigrations(url, 'drizzle');
}
