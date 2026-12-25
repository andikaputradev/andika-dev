import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { budgetProblems, limitFor } from '../../scripts/lib/bundle-budget';
import { deployProblems } from '../../scripts/lib/deploy-config';
import { scanDirectory, scanText } from '../../scripts/lib/scan-bundle';

const crons = [{ path: '/api/cron/publish-due', schedule: '0 0 * * *' }];

describe('pemeriksaan konfigurasi deploy', () => {
  it('lulus bila setiap job dijadwalkan tepat sekali tanpa media palsu', () => {
    expect(deployProblems([], { crons }, ['publish-due'])).toEqual([]);
  });

  it.each(['MEDIA_DRIVER=fake', '"MEDIA_DRIVER": "fake"', "MEDIA_DRIVER: 'fake'"])(
    'menolak %s',
    (text) => {
      expect(
        deployProblems([{ path: '.env.production', text }], { crons }, ['publish-due']),
      ).toEqual([expect.stringContaining('.env.production')]);
    },
  );

  it('menolak job tanpa jadwal, jalur asing, dan variabel di vercel.json', () => {
    const config = { crons: [{ path: '/api/cron/lain', schedule: '* * * * *' }], env: { A: 'b' } };
    expect(deployProblems([], config, ['publish-due'])).toHaveLength(3);
    expect(deployProblems([], [], ['publish-due'])).toHaveLength(1);
  });
});

describe('pemindaian bundel klien', () => {
  const env = { CRON_SECRET: 'nilai-rahasia-cron-uji', DATABASE_URL: 'pendek' };

  it('menemukan nama, nilai, dan pola rahasia', () => {
    expect(scanText('const a = process.env.CRON_SECRET', env)).toEqual(['nama CRON_SECRET']);
    expect(scanText('"nilai-rahasia-cron-uji"', env)).toEqual(['nilai CRON_SECRET']);
    expect(scanText(['cloudinary:', '//123:abc_DEF@cloud'].join(''), env)).toHaveLength(1);
    expect(scanText('postgresql://a:b@host/db', env)).toHaveLength(1);
    expect(scanText('teks pendek biasa', env)).toEqual([]);
  });

  it('memeriksa seluruh subdirektori', () => {
    const directory = mkdtempSync(join(tmpdir(), 'andikadev-bundel-'));
    mkdirSync(join(directory, 'chunks'));
    writeFileSync(join(directory, 'chunks', 'a.js'), 'BETTER_AUTH_SECRET');
    writeFileSync(join(directory, 'b.js'), 'aman');
    expect(scanDirectory(directory, env)).toEqual({
      files: 2,
      findings: [{ file: join('chunks', 'a.js'), reason: 'nama BETTER_AUTH_SECRET' }],
    });
  });
});

describe('anggaran bundel', () => {
  const size = (route: string, kb: number, hasEditor = false) => ({
    route,
    kb,
    limitKb: limitFor(route),
    hasEditor,
  });

  it('memakai batas yang sesuai tiap kelompok rute dan mengabaikan galeri internal', () => {
    expect(limitFor('/design')).toBeNull();
    expect(limitFor('/_not-found')).toBeNull();
    for (const route of ['/', '/jasa/[slug]', '/[...path]']) expect(limitFor(route)).toBe(170);
    expect(limitFor('/admin/artikel/[id]')).toBeGreaterThan(limitFor('/admin/artikel') ?? Infinity);
    expect(budgetProblems([size('/admin', 100), size('/', 100), size('/design', 999)], 1)).toEqual(
      [],
    );
  });

  it('gagal bila batas terlampaui, editor ikut muatan awal, atau pengukuran hampa', () => {
    const base = [size('/', 100), size('/admin', 100)];
    expect(budgetProblems([...base, size('/admin/artikel', 900)], 1)).toHaveLength(1);
    expect(budgetProblems([...base, size('/jasa', 171)], 1)).toHaveLength(1);
    expect(budgetProblems([...base, size('/admin/artikel', 10, true)], 1)).toHaveLength(1);
    expect(budgetProblems([size('/', 10)], 0)).toHaveLength(2);
  });
});
