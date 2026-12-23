import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as route from './[job]/route';

const run = vi.fn();
const cronSecret = 'rahasia-cron-uji-yang-cukup-panjang-01';

vi.mock('@/server/app-container', () => ({
  getContainer: () => ({ config: { cronSecret }, services: { jobs: { run } } }),
}));

const ask = (job: string, authorization?: string) =>
  route.GET(
    new Request(`https://andikadev.test/api/cron/${job}`, {
      headers: authorization === undefined ? {} : { authorization },
    }),
    { params: Promise.resolve({ job }) },
  );

beforeEach(() => {
  run.mockReset();
});

describe('rute cron', () => {
  it.each([undefined, '', cronSecret, `Bearer ${cronSecret}x`, `bearer`, `Basic ${cronSecret}`])(
    'menolak otorisasi %j tanpa menjalankan job',
    async (authorization) => {
      const response = await ask('publish-due', authorization);
      expect(response.status).toBe(401);
      expect(run).not.toHaveBeenCalled();
    },
  );

  it('menolak nama job yang tidak dikenal', async () => {
    expect((await ask('hapus-semua', `Bearer ${cronSecret}`)).status).toBe(404);
    expect(run).not.toHaveBeenCalled();
  });

  it('menjalankan job dan memberi 500 hanya saat gagal', async () => {
    run.mockResolvedValueOnce({ status: 'succeeded' });
    const success = await ask('publish-due', `Bearer ${cronSecret}`);
    expect(success.status).toBe(200);
    expect(success.headers.get('cache-control')).toBe('no-store');
    run.mockResolvedValueOnce({ status: 'failed' });
    expect((await ask('publish-due', `Bearer ${cronSecret}`)).status).toBe(500);
  });

  it('hanya mengekspor metode GET', () => {
    const methods = ['POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS'];
    expect(methods.filter((method) => method in route)).toEqual([]);
  });
});
