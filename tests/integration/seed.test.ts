import { readFileSync } from 'node:fs';
import { eq, inArray } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { DatabaseHandle } from '../../src/server/db/database';
import {
  faqs,
  portfolioProjects,
  servicePackages,
  services,
  testimonials,
} from '../../src/server/db/schema';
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
      services: 6,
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

  it('menyimpan layanan tanpa harga yang disetujui sebagai draf tanpa paket', async () => {
    const rows = await handle.db
      .select()
      .from(services)
      .where(inArray(services.slug, ['keamanan-siber', 'web3-blockchain']))
      .orderBy(services.sortOrder);
    expect(rows.map((row) => [row.category, row.status, row.publishedAt])).toEqual([
      ['keamanan_siber', 'draft', null],
      ['web3_blockchain', 'draft', null],
    ]);
    const packages = await handle.db
      .select()
      .from(servicePackages)
      .where(
        inArray(
          servicePackages.serviceId,
          rows.map((row) => row.id),
        ),
      );
    expect(packages).toHaveLength(0);
  });

  it('menyediakan layanan untuk setiap tujuan redirect situs lama', async () => {
    const targets = readFileSync('docs/phase3/redirect-situs-lama.csv', 'utf8')
      .trim()
      .split('\n')
      .slice(1)
      .map((line) => line.split(',')[1] ?? '')
      .filter((path) => path.startsWith('/jasa/'))
      .map((path) => path.slice('/jasa/'.length));
    const rows = await handle.db.select({ slug: services.slug }).from(services);
    expect(targets).toEqual(expect.arrayContaining(['keamanan-siber', 'web3-blockchain']));
    expect(rows.map((row) => row.slug)).toEqual(expect.arrayContaining(targets));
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
