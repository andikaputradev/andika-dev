import { spawnSync } from 'node:child_process';
import { loadLocalEnv } from './lib/load-env';
import { migrateFromEnv } from './lib/migrate-from-env';
import { seedPreviewFromEnv } from './lib/seed-preview-from-env';

loadLocalEnv();

const vercelEnv = process.env.VERCEL_ENV;
if (vercelEnv === 'preview' || vercelEnv === 'production') {
  console.log(`Menjalankan migrasi sebelum build (VERCEL_ENV=${vercelEnv}).`);
  await migrateFromEnv();
}
if (vercelEnv === 'preview') {
  const seeded = await seedPreviewFromEnv();
  console.log(
    seeded === undefined
      ? 'Basis data preview sudah berisi; seed dilewati.'
      : `Basis data preview kosong; seed selesai: ${JSON.stringify(seeded)}`,
  );
}

const result = spawnSync('pnpm', ['exec', 'next', 'build'], {
  stdio: 'inherit',
  shell: process.platform === 'win32',
});
process.exit(result.status ?? 1);
