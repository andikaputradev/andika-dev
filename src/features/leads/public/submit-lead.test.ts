import { beforeEach, describe, expect, it, vi } from 'vitest';
import { submitLead } from './submit-lead';

const submit = vi.fn();
const deliverDue = vi.fn();
const logged = vi.fn();
const later: (() => Promise<void>)[] = [];

vi.mock('@/server/app-container', () => ({
  getContainer: () => ({
    logger: { error: logged },
    services: { leadIntake: { submit }, leadOutbox: { deliverDue } },
  }),
}));
vi.mock('next/headers', () => ({
  headers: () => Promise.resolve(new Headers({ 'x-forwarded-for': '203.0.113.7, 10.0.0.1' })),
}));
vi.mock('next/server', () => ({
  after: (work: () => Promise<void>) => {
    later.push(work);
  },
}));

function isian(): FormData {
  const data = new FormData();
  data.set('nama', 'Sari Dewi');
  data.set('berkas', new Blob(['x']), 'x.txt');
  return data;
}

beforeEach(() => {
  vi.resetAllMocks();
  later.length = 0;
});

describe('submitLead', () => {
  it('meneruskan teks dan alamat jaringan, lalu mengirim notifikasi setelah jawaban', async () => {
    submit.mockResolvedValue({ ok: true });
    expect(await submitLead({ status: 'idle' }, isian())).toEqual({ status: 'sent' });
    expect(submit).toHaveBeenCalledWith({ nama: 'Sari Dewi' }, '203.0.113.7');
    expect(deliverDue).not.toHaveBeenCalled();
    await later[0]?.();
    expect(deliverDue).toHaveBeenCalledOnce();
  });

  it('tidak mengulang data pribadi pada penolakan', async () => {
    submit.mockResolvedValue({ ok: false, reason: 'invalid', fieldErrors: { pesan: 'isi pesan' } });
    const state = await submitLead({ status: 'idle' }, isian());
    expect(state).toMatchObject({
      status: 'rejected',
      reason: 'invalid',
      fieldErrors: { pesan: 'isi pesan' },
    });
    expect(JSON.stringify(state)).not.toContain('Sari');
    expect(later).toHaveLength(0);
  });

  it('mencatat galat database tanpa isi kiriman', async () => {
    const cause = Object.assign(new Error('duplicate'), { code: '23514' });
    submit.mockRejectedValue(new Error('Failed query: insert ... params: Sari Dewi', { cause }));
    const state = await submitLead({ status: 'idle' }, isian());
    expect(state).toMatchObject({ status: 'rejected', reason: 'unavailable' });
    expect(logged).toHaveBeenCalledOnce();
    expect(logged.mock.calls[0]?.[0]).toMatchObject({ galat: 'Error', sqlState: '23514' });
    expect(JSON.stringify(logged.mock.calls)).not.toContain('Sari');
  });

  it('menelan kegagalan notifikasi langsung supaya cron mengulanginya', async () => {
    submit.mockResolvedValue({ ok: true });
    deliverDue.mockRejectedValue(new Error('putus'));
    await submitLead({ status: 'idle' }, isian());
    await expect(later[0]?.()).resolves.toBeUndefined();
    expect(logged).toHaveBeenCalledOnce();
  });
});
