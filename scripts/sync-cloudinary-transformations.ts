import { FORMAT_SUFFIX, namedTransformations } from '../src/lib/media/transformations';
import { systemClock } from '../src/server/clock';
import { createCloudinaryStorage } from '../src/server/media/cloudinary-storage';
import { loadLocalEnv } from './lib/load-env';
import { readMediaEnv } from './lib/media-env';

loadLocalEnv();

const apply = process.argv.includes('--terapkan');

if (!apply) {
  for (const { name, definition } of namedTransformations) {
    console.log(`t_${name}/${FORMAT_SUFFIX}  ${definition}`);
  }
  console.log(`\n${namedTransformations.length} transformasi. Belum ada yang dikirim.`);
  console.log('Tambahkan --terapkan untuk mengirimnya ke akun pada CLOUDINARY_CLOUD_NAME.');
  process.exit(0);
}

try {
  const { cloudName, apiKey, apiSecret } = readMediaEnv(process.env);
  console.log(`Akun: ${cloudName}`);
  const storage = createCloudinaryStorage({ cloudName, apiKey, apiSecret }, systemClock);
  const { synced, pending } = await storage.syncTransformations();
  console.log(`Siap untuk Strict Transformations: ${synced.length}`);
  if (pending.length > 0) {
    console.error(`Tertunda: ${pending.length} (${pending.join(', ')})`);
    console.error(
      'Rangkaian dengan f_auto baru dapat diizinkan setelah pernah dipakai. ' +
        'Jalankan pnpm test:cloudinary-live, lalu ulangi perintah ini. ' +
        'Jangan aktifkan Strict Transformations sebelum jumlah tertunda nol.',
    );
    process.exitCode = 2;
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : 'Sinkronisasi gagal.');
  process.exitCode = 1;
}
