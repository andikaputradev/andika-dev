import { beforeEach, describe, expect, it, vi } from 'vitest';
import { clientIp, hashIdentifier } from './request-context';
import { currentSession, requireOwner } from './session';

const getSession = vi.fn<(headers: Headers) => Promise<unknown>>();

vi.mock('@/server/app-container', () => ({
  getContainer: () => ({ services: { auth: { getSession } } }),
}));
vi.mock('next/headers', () => ({
  headers: () => Promise.resolve(new Headers({ cookie: 'sesi=lama', 'user-agent': 'uji' })),
  cookies: () => Promise.resolve({ toString: () => 'sesi=baru' }),
}));
vi.mock('next/navigation', () => ({
  redirect: (path: string) => {
    throw new Error(`alih:${path}`);
  },
}));

beforeEach(() => {
  getSession.mockReset();
});

describe('sesi pada render', () => {
  it('membaca cookie yang diperbarui aksi, bukan cookie permintaan awal', async () => {
    getSession.mockResolvedValue({ userId: 'pemilik' });
    await currentSession();
    const sent = getSession.mock.calls[0]?.[0];
    expect(sent?.get('cookie')).toBe('sesi=baru');
    expect(sent?.get('user-agent')).toBe('uji');
  });

  it('mengalihkan tamu ke masuk dan akun tanpa TOTP ke aktivasi', async () => {
    getSession.mockResolvedValueOnce(undefined);
    await expect(requireOwner()).rejects.toThrow('alih:/admin/masuk');
    getSession.mockResolvedValueOnce({ userId: 'pemilik', twoFactorEnabled: false });
    await expect(requireOwner()).rejects.toThrow('alih:/admin/masuk/aktifkan');
  });

  it('mengembalikan sesi pemilik yang lengkap', async () => {
    const session = { userId: 'pemilik', twoFactorEnabled: true };
    getSession.mockResolvedValue(session);
    expect(await requireOwner()).toEqual(session);
  });
});

describe('identitas permintaan', () => {
  it('memakai alamat pertama, lalu x-real-ip, lalu penanda tetap', () => {
    expect(clientIp(new Headers({ 'x-forwarded-for': ' 203.0.113.7 , 10.0.0.1' }))).toBe(
      '203.0.113.7',
    );
    expect(clientIp(new Headers({ 'x-real-ip': '203.0.113.8' }))).toBe('203.0.113.8');
    expect(clientIp(new Headers())).toBe('tidak-diketahui');
  });

  it('menghasilkan hash stabil yang bergantung pada rahasia', () => {
    const first = hashIdentifier('rahasia-a', '203.0.113.7');
    expect(first).toMatch(/^[0-9a-f]{32}$/);
    expect(hashIdentifier('rahasia-a', '203.0.113.7')).toBe(first);
    expect(hashIdentifier('rahasia-b', '203.0.113.7')).not.toBe(first);
  });
});
