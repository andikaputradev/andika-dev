import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import {
  AppError,
  ConflictError,
  ForbiddenError,
  NotFoundError,
  RateLimitedError,
  UnauthorizedError,
  ValidationError,
  ok,
  toActionResult,
  toHttpResponse,
  validationErrorFromZod,
} from './errors';

describe('pemeta galat', () => {
  it('memetakan AppError ke hasil aksi tanpa membocorkan penyebab', () => {
    const cause = new Error('detail internal database');
    const result = toActionResult(new ConflictError('Slug sudah dipakai.', { cause }));
    expect(result).toEqual({
      ok: false,
      error: { code: 'CONFLICT', message: 'Slug sudah dipakai.' },
    });
    expect(JSON.stringify(result)).not.toContain('detail internal');
  });

  it('menyertakan galat per kolom untuk ValidationError', () => {
    const result = toActionResult(new ValidationError({ slug: ['tidak valid'] }));
    expect(result).toMatchObject({
      ok: false,
      error: { code: 'VALIDATION', fieldErrors: { slug: ['tidak valid'] } },
    });
  });

  it('melempar ulang galat pemrogram', () => {
    const boom = new TypeError('bug');
    expect(() => toActionResult(boom)).toThrow(boom);
    expect(() => toHttpResponse(boom)).toThrow(boom);
  });

  it('memetakan ke respons HTTP dengan status dan header yang tepat', async () => {
    const response = toHttpResponse(new RateLimitedError(30));
    expect(response.status).toBe(429);
    expect(response.headers.get('Retry-After')).toBe('30');
    expect(response.headers.get('Cache-Control')).toBe('no-store');
    expect(await response.json()).toMatchObject({ error: { code: 'RATE_LIMITED' } });
  });

  it('memakai status 404 untuk NotFoundError', () => {
    const error = new NotFoundError('FAQ');
    expect(error).toBeInstanceOf(AppError);
    expect(error.status).toBe(404);
    expect(error.name).toBe('NotFoundError');
  });

  it('memetakan galat sesi dan izin ke 401 dan 403', () => {
    expect(new UnauthorizedError().status).toBe(401);
    expect(new ForbiddenError().status).toBe(403);
    expect(toActionResult(new ForbiddenError())).toMatchObject({
      ok: false,
      error: { code: 'FORBIDDEN' },
    });
  });

  it('mengubah galat zod menjadi ValidationError per kolom', () => {
    const parsed = z.object({ nama: z.string().min(3) }).safeParse({ nama: 'x' });
    if (parsed.success) throw new Error('seharusnya gagal');
    const error = validationErrorFromZod(parsed.error);
    expect(error.fieldErrors['nama']).toHaveLength(1);
  });

  it('membungkus data sukses', () => {
    expect(ok(5)).toEqual({ ok: true, data: 5 });
  });
});
