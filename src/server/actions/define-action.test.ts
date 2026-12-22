import { beforeEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { ConflictError, RateLimitedError, UnauthorizedError } from '@/server/errors';
import { defineAction, defineAuthAction } from './define-action';

const session = { userId: 'pemilik', sessionId: 'sesi', twoFactorEnabled: true };
const consume = vi.fn();
const requireOwner = vi.fn();
const getSession = vi.fn();
const logged = vi.fn();
const container = {
  config: { authSecret: 'rahasia-uji-yang-cukup-panjang-0001' },
  logger: { error: logged },
  rateLimiter: { consume },
  services: { auth: { requireOwner, getSession } },
};

vi.mock('@/server/app-container', () => ({ getContainer: () => container }));
vi.mock('next/headers', () => ({
  headers: () => Promise.resolve(new Headers({ 'x-forwarded-for': '203.0.113.7, 10.0.0.1' })),
}));

const input = z.strictObject({ title: z.string().min(3, 'minimal 3 karakter') });

beforeEach(() => {
  vi.clearAllMocks();
  consume.mockResolvedValue(undefined);
  requireOwner.mockResolvedValue(session);
  getSession.mockResolvedValue(session);
});

describe('defineAction', () => {
  it('menolak tanpa sesi sebelum membaca masukan atau menjalankan handler', async () => {
    requireOwner.mockRejectedValue(new UnauthorizedError());
    const handler = vi.fn();
    const action = defineAction({ name: 'uji', input, audit: 'read', handler });
    const result = await action({ title: '' });
    expect(result).toMatchObject({ ok: false, error: { code: 'UNAUTHORIZED' } });
    expect(handler).not.toHaveBeenCalled();
    expect(consume).not.toHaveBeenCalled();
  });

  it('mengembalikan galat per isian untuk masukan yang salah', async () => {
    const handler = vi.fn();
    const action = defineAction({ name: 'uji', input, audit: 'read', handler });
    expect(await action({ title: 'a' })).toEqual({
      ok: false,
      error: expect.objectContaining({
        code: 'VALIDATION',
        fieldErrors: { title: ['minimal 3 karakter'] },
      }) as unknown,
    });
    expect(handler).not.toHaveBeenCalled();
  });

  it('memakai batas laju per pemilik dan menghentikan handler saat terlampaui', async () => {
    consume.mockRejectedValue(new RateLimitedError(30));
    const handler = vi.fn();
    const rateLimit = [{ limit: 1, windowSeconds: 60 }];
    const action = defineAction({ name: 'uji.batas', input, audit: 'read', rateLimit, handler });
    expect(await action({ title: 'judul' })).toMatchObject({
      ok: false,
      error: { code: 'RATE_LIMITED' },
    });
    expect(consume).toHaveBeenCalledWith('uji.batas:pemilik', rateLimit);
    expect(handler).not.toHaveBeenCalled();
  });

  it('meneruskan pelaku dengan alamat yang sudah di-hash, bukan alamat asli', async () => {
    const handler = vi.fn(({ actor }: { actor: unknown }) => Promise.resolve(actor));
    const result = await defineAction({ name: 'uji', input, audit: 'read', handler })({
      title: 'judul',
    });
    expect(result).toMatchObject({ ok: true, data: { id: 'pemilik', kind: 'owner' } });
    expect(JSON.stringify(result)).not.toContain('203.0.113.7');
    expect(result).toMatchObject({
      data: { ipHash: expect.stringMatching(/^[0-9a-f]{32}$/) as unknown },
    });
  });

  it('melaporkan mutasi yang selesai tanpa entri audit', async () => {
    const action = defineAction({
      name: 'uji.tanpa-audit',
      input,
      audit: 'mutation',
      handler: () => Promise.resolve('selesai'),
    });
    expect(await action({ title: 'judul' })).toEqual({ ok: true, data: 'selesai' });
    expect(logged).toHaveBeenCalledWith(
      { action: 'uji.tanpa-audit' },
      'Aksi mutasi selesai tanpa entri audit',
    );
  });

  it('meneruskan galat bisnis dan menyembunyikan galat tak terduga', async () => {
    const run = (error: Error) =>
      defineAction({
        name: 'uji',
        input,
        audit: 'read',
        handler: () => Promise.reject(error),
      })({ title: 'judul' });
    expect(await run(new ConflictError('Konten berubah di tempat lain.'))).toMatchObject({
      error: { code: 'CONFLICT', message: 'Konten berubah di tempat lain.' },
    });
    const hidden = await run(new Error('password=rahasia pada host db.internal'));
    expect(hidden).toMatchObject({ ok: false, error: { code: 'INTERNAL' } });
    expect(JSON.stringify(hidden)).not.toContain('db.internal');
    expect(JSON.stringify(hidden)).toMatch(/Kode rujukan: [0-9a-f-]{36}/);
  });
});

describe('defineAuthAction', () => {
  const rateLimit = [{ limit: 5, windowSeconds: 60 }];

  it('membatasi laju berdasarkan alamat sebelum memeriksa masukan', async () => {
    consume.mockRejectedValue(new RateLimitedError(30));
    const handler = vi.fn();
    const action = defineAuthAction({ name: 'masuk', input, access: 'public', rateLimit, handler });
    expect(await action({ title: '' })).toMatchObject({ error: { code: 'RATE_LIMITED' } });
    expect(consume).toHaveBeenCalledWith(expect.stringMatching(/^masuk:[0-9a-f]{32}$/), rateLimit);
    expect(handler).not.toHaveBeenCalled();
  });

  it('meminta sesi hanya untuk aksi yang memerlukannya', async () => {
    getSession.mockResolvedValue(undefined);
    const handler = () => Promise.resolve('ya');
    const open = defineAuthAction({ name: 'a', input, access: 'public', rateLimit, handler });
    const closed = defineAuthAction({ name: 'b', input, access: 'session', rateLimit, handler });
    expect(await open({ title: 'judul' })).toEqual({ ok: true, data: 'ya' });
    expect(await closed({ title: 'judul' })).toMatchObject({ error: { code: 'UNAUTHORIZED' } });
  });
});
