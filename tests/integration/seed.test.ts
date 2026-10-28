import { eq } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { DatabaseHandle } from '../../src/server/db/database';
import { faqs, portfolioProjects, testimonials } from '../../src/server/db/schema';
import { runSeed } from '../../src/server/db/seed/run';
import { migratedDatabase } from './helpers';

let handle: DatabaseHandle;

beforeAll(async () => {
  handle = await migratedDatabase();
});

afterAll(async () => {
  await handle.close();
});

describe('seed', () => {
  it('idempoten: menjalankan dua kali menghasilkan jumlah yang sama', async () => {
    const first = await runSeed(handle.db);
    const second = await runSeed(handle.db);
    expect(first).toEqual({
      services: 4,
      packages: 19,
      faqs: 8,
      portfolioProjects: 3,
      settings: 2,
    });
    expect(second).toEqual(first);
  });

  it('tidak membuat testimoni dan menyimpan proyek portofolio sebagai draft dengan izin tercatat', async () => {
    const rows = await handle.db.select().from(testimonials);
    expect(rows).toHaveLength(0);
    const projects = await handle.db.select().from(portfolioProjects);
    expect(projects.map((p) => p.status)).toEqual(['draft', 'draft', 'draft']);
    expect(projects.every((p) => p.publicationPermission === 'owner_confirmed')).toBe(true);
  });

  it('tidak menimpa perubahan yang dibuat admin setelah seed', async () => {
    await handle.db
      .update(faqs)
      .set({ answer: 'Jawaban hasil suntingan admin.' })
      .where(eq(faqs.slug, 'revisi'));
    await runSeed(handle.db);
    const row = (await handle.db.select().from(faqs).where(eq(faqs.slug, 'revisi')))[0];
    expect(row?.answer).toBe('Jawaban hasil suntingan admin.');
  });
});
