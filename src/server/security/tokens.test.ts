import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { hasBearer } from './bearer';
import { createPreviewToken, verifyPreviewToken } from './preview-token';
import { openPayload, signPayload } from './signed-token';

const secret = 'rahasia-uji-pratinjau-0123456789abcdef';
const now = new Date('2026-12-01T00:00:00.000Z');

describe('token pratinjau', () => {
  it('berlaku lima belas menit untuk path yang ditandatangani', () => {
    const token = createPreviewToken(secret, '/blog/contoh', now);
    expect(verifyPreviewToken(secret, token, now)).toMatchObject({
      ok: true,
      path: '/blog/contoh',
    });
    const late = new Date(now.getTime() + 15 * 60_000);
    expect(verifyPreviewToken(secret, token, late)).toEqual({ ok: false, reason: 'expired' });
    expect(createPreviewToken(secret, '/blog/contoh', now)).not.toBe(token);
  });

  it('menolak rahasia lain, perubahan satu karakter, dan tujuan lain', () => {
    const token = createPreviewToken(secret, '/blog/contoh', now);
    expect(verifyPreviewToken(`${secret}x`, token, now).ok).toBe(false);
    fc.assert(
      fc.property(fc.nat({ max: token.length - 2 }), (index) => {
        const char = token[index] === 'A' ? 'B' : 'A';
        const changed = `${token.slice(0, index)}${char}${token.slice(index + 1)}`;
        expect(verifyPreviewToken(secret, changed, now).ok).toBe(false);
      }),
    );
    expect(() => createPreviewToken(secret, 'https://jahat.example', now)).toThrow();
    expect(() => createPreviewToken(secret, '/admin', now)).toThrow();
  });

  it('memisahkan tujuan token', () => {
    const token = signPayload(secret, 'ekspor-leads', { a: 1 });
    expect(openPayload(secret, 'ekspor-leads', token)).toEqual({ a: 1 });
    expect(openPayload(secret, 'pratinjau', token)).toBeUndefined();
    expect(verifyPreviewToken(secret, token, now).ok).toBe(false);
  });

  it('tidak melempar pada token sembarang', () => {
    fc.assert(
      fc.property(fc.string(), (token) => {
        expect(verifyPreviewToken(secret, token, now).ok).toBe(false);
      }),
    );
  });
});

describe('bearer cron', () => {
  it('hanya menerima nilai yang sama persis', () => {
    expect(hasBearer(`Bearer ${secret}`, secret)).toBe(true);
    for (const header of [null, '', secret, `bearer ${secret}`, `Bearer ${secret} `, 'Bearer ']) {
      expect(hasBearer(header, secret)).toBe(false);
    }
  });
});
