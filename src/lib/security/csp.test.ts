import { describe, expect, it } from 'vitest';
import { buildCsp } from './csp';
import { hasSessionCookie } from './session-cookie';

function parse(policy: string): Map<string, string[]> {
  return new Map(
    policy.split('; ').map((part) => {
      const [name = '', ...values] = part.split(' ');
      return [name, values];
    }),
  );
}

describe('CSP', () => {
  it('admin memakai nonce tanpa unsafe-inline pada skrip dan gaya elemen', () => {
    const policy = parse(buildCsp({ variant: 'admin', nonce: 'abc' }));
    expect(policy.get('script-src')).toEqual(["'self'", "'nonce-abc'", "'strict-dynamic'"]);
    expect(policy.get('style-src')).toEqual(["'self'", "'nonce-abc'"]);
    expect(policy.get('connect-src')).toEqual(["'self'", 'https://api.cloudinary.com']);
    expect(policy.get('img-src')).toEqual([
      "'self'",
      'blob:',
      'data:',
      'https://res.cloudinary.com',
    ]);
    expect(policy.get('frame-ancestors')).toEqual(["'none'"]);
    expect(policy.has('upgrade-insecure-requests')).toBe(true);
  });

  it('publik tidak membuka koneksi ke API media', () => {
    const policy = parse(buildCsp({ variant: 'public' }));
    expect(policy.get('connect-src')).toEqual(["'self'"]);
    expect(policy.get('img-src')).not.toContain('blob:');
    expect(policy.get('frame-src')).toEqual(["'none'"]);
  });

  it('halaman kontak memakai nonce dan hanya membuka asal Turnstile', () => {
    const policy = parse(buildCsp({ variant: 'contact', nonce: 'abc' }));
    const challenge = 'https://challenges.cloudflare.com';
    expect(policy.get('script-src')).toEqual([
      "'self'",
      "'nonce-abc'",
      "'strict-dynamic'",
      challenge,
    ]);
    expect(policy.get('frame-src')).toEqual([challenge]);
    expect(policy.get('connect-src')).toEqual(["'self'"]);
    expect(policy.get('style-src')).toEqual(["'self'", "'nonce-abc'"]);
    expect(policy.get('img-src')).toEqual(["'self'", 'data:', 'https://res.cloudinary.com']);
    expect(policy.get('media-src')).toEqual(["'none'"]);
    expect(policy.get('frame-ancestors')).toEqual(["'none'"]);
    expect(() => buildCsp({ variant: 'contact' })).toThrow('contact');
    expect(buildCsp({ variant: 'public' })).not.toContain(challenge);
    expect(buildCsp({ variant: 'admin', nonce: 'abc' })).not.toContain(challenge);
  });

  it('hanya pratinjau yang boleh dibingkai oleh asal sendiri', () => {
    const policy = parse(buildCsp({ variant: 'preview', nonce: 'abc', secure: false }));
    expect(policy.get('frame-ancestors')).toEqual(["'self'"]);
    expect(policy.has('upgrade-insecure-requests')).toBe(false);
  });

  it('menolak dibangun tanpa nonce dan hanya mengizinkan eval saat pengembangan', () => {
    expect(() => buildCsp({ variant: 'admin' })).toThrow();
    expect(buildCsp({ variant: 'public' })).not.toContain('unsafe-eval');
    expect(buildCsp({ variant: 'public', development: true })).toContain('unsafe-eval');
  });

  it('mengenali cookie sesi aman dan biasa', () => {
    const jar = (name: string) => ({ has: (value: string) => value === name });
    expect(hasSessionCookie(jar('andikadev.session_token'))).toBe(true);
    expect(hasSessionCookie(jar('__Secure-andikadev.session_token'))).toBe(true);
    expect(hasSessionCookie(jar('lain'))).toBe(false);
  });
});
