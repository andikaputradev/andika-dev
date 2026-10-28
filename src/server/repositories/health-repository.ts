import { sql } from 'drizzle-orm';
import type { Database } from '@/server/db/database';

export interface HealthRepository {
  ping: () => Promise<void>;
}

export function createHealthRepository(db: Database): HealthRepository {
  return {
    ping: async () => {
      await db.execute(sql`select 1`);
    },
  };
}
