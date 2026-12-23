import { and, eq, sql } from 'drizzle-orm';
import { siteSettings } from '@/server/db/schema';
import type { DbExecutor, WriteTx } from '@/server/db/types';

export interface SettingRow {
  key: string;
  value: unknown;
  version: number;
  updatedAt: Date;
}

const columns = {
  key: siteSettings.key,
  value: siteSettings.value,
  version: siteSettings.version,
  updatedAt: siteSettings.updatedAt,
};

export async function allSettings(db: DbExecutor): Promise<SettingRow[]> {
  return db.select(columns).from(siteSettings);
}

export async function lockSetting(tx: WriteTx, key: string): Promise<SettingRow | undefined> {
  const rows = await tx
    .select(columns)
    .from(siteSettings)
    .where(eq(siteSettings.key, key))
    .limit(1)
    .for('update');
  return rows[0];
}

export async function writeSetting(
  tx: WriteTx,
  key: string,
  version: number,
  value: unknown,
  actorId: string,
  now: Date,
): Promise<number | undefined> {
  if (version === 0) {
    const inserted = await tx
      .insert(siteSettings)
      .values({ key, value, updatedBy: actorId, updatedAt: now })
      .onConflictDoNothing({ target: siteSettings.key })
      .returning({ version: siteSettings.version });
    return inserted[0]?.version;
  }
  const updated = await tx
    .update(siteSettings)
    .set({
      value,
      updatedBy: actorId,
      updatedAt: now,
      version: sql`${siteSettings.version} + 1`,
    })
    .where(and(eq(siteSettings.key, key), eq(siteSettings.version, version)))
    .returning({ version: siteSettings.version });
  return updated[0]?.version;
}
