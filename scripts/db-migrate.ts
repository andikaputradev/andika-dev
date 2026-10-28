import { loadLocalEnv } from './lib/load-env';
import { migrateFromEnv } from './lib/migrate-from-env';

loadLocalEnv();
await migrateFromEnv();
console.log('Migrasi selesai.');
