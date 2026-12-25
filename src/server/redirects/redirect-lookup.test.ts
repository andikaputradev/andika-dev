import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createRedirectLookup, type RedirectRules } from './redirect-lookup';

const rule = { toPath: '/baru', statusCode: 301 };

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

function setup(load: () => Promise<RedirectRules>) {
  const report = vi.fn();
  const pending: Promise<unknown>[] = [];
  const lookup = createRedirectLookup({ load, report });
  return {
    report,
    pending,
    find: (path: string) =>
      lookup(path, (work) => {
        pending.push(work);
      }),
  };
}

describe('pencarian redirect', () => {
  it('memuat sekali untuk permintaan bersamaan dan memakai aturan baru sejak permintaan pertama', async () => {
    const load = vi.fn(() => Promise.resolve(new Map([['/lama', rule]])));
    const { find } = setup(load);
    expect(await Promise.all([find('/lama'), find('/lain')])).toEqual([rule, undefined]);
    expect(load).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(9000);
    await find('/lama');
    expect(load).toHaveBeenCalledTimes(1);
    load.mockResolvedValue(new Map());
    vi.advanceTimersByTime(2000);
    expect(await find('/lama')).toBeUndefined();
    expect(load).toHaveBeenCalledTimes(2);
  });

  it('membiarkan halaman lewat dan menunda percobaan saat basis data gagal', async () => {
    const load = vi.fn<() => Promise<RedirectRules>>().mockRejectedValueOnce(new Error('putus'));
    const { find, report } = setup(load);
    expect(await find('/lama')).toBeUndefined();
    expect(await find('/lama')).toBeUndefined();
    expect([load.mock.calls.length, report.mock.calls.length]).toEqual([1, 1]);
    load.mockResolvedValue(new Map([['/lama', rule]]));
    vi.advanceTimersByTime(10_000);
    expect(await find('/lama')).toEqual(rule);
  });

  it('tetap memakai peta terakhir saat penyegaran gagal', async () => {
    const load = vi
      .fn<() => Promise<RedirectRules>>()
      .mockResolvedValue(new Map([['/lama', rule]]));
    const { find, pending } = setup(load);
    await find('/lama');
    load.mockRejectedValue(new Error('putus'));
    vi.advanceTimersByTime(11_000);
    await find('/lama');
    await Promise.all(pending);
    expect(await find('/lama')).toEqual(rule);
  });

  it('memakai peta lama setelah 0,3 detik bila penyegaran lambat, lalu tidak menunggu lagi', async () => {
    const load = vi
      .fn<() => Promise<RedirectRules>>()
      .mockResolvedValueOnce(new Map([['/lama', rule]]))
      .mockReturnValue(new Promise(() => undefined));
    const { find } = setup(load);
    await find('/lama');
    vi.advanceTimersByTime(60_000);
    const slow = vi.fn();
    const answer = find('/lama').finally(slow);
    await vi.advanceTimersByTimeAsync(299);
    expect(slow).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    expect(await answer).toEqual(rule);
    expect(await find('/lama')).toEqual(rule);
    expect(load).toHaveBeenCalledTimes(2);
  });

  it('tidak menahan halaman lebih dari 1,5 detik, dan hanya sekali', async () => {
    const { find } = setup(() => new Promise(() => undefined));
    const answer = find('/lama');
    await vi.advanceTimersByTimeAsync(1500);
    expect(await answer).toBeUndefined();
    expect(await find('/lama')).toBeUndefined();
  });
});
