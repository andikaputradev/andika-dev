import { unstable_doesMiddlewareMatch } from 'next/experimental/testing/server';
import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';
import { config, proxy } from './proxy';

const signedIn = { cookie: 'andikadev.session_token=nilai' };
const ask = (path: string, init: { headers?: Record<string, string>; method?: string } = {}) =>
  proxy(new NextRequest(new URL(path, 'https://andikadev.test'), init));

describe('proxy admin', () => {
  it('mengalihkan tamu ke masuk dengan alamat tujuan', () => {
    const response = ask('/admin/media?q=a');
    expect(response.status).toBe(307);
    const target = new URL(response.headers.get('location') ?? '');
    expect(target.pathname).toBe('/admin/masuk');
    expect(target.searchParams.get('lanjut')).toBe('/admin/media?q=a');
    expect(new URL(ask('/admin').headers.get('location') ?? '').search).toBe('');
  });

  it('membiarkan halaman masuk dan permintaan aksi lewat', () => {
    expect(ask('/admin/masuk').status).toBe(200);
    expect(ask('/admin/media', { method: 'POST' }).status).toBe(200);
  });

  it('memberi nonce yang berbeda pada setiap permintaan', () => {
    const nonce = () =>
      /'nonce-([^']+)'/.exec(
        ask('/admin', { headers: signedIn }).headers.get('content-security-policy') ?? '',
      )?.[1];
    const first = nonce();
    expect(first).toBeDefined();
    expect(nonce()).not.toBe(first);
  });

  it('melarang bingkai kecuali rute pratinjau, dan melarang pengindeksan', () => {
    const page = ask('/admin', { headers: signedIn }).headers;
    const preview = ask('/admin/pratinjau/article/1', { headers: signedIn }).headers;
    expect(page.get('x-frame-options')).toBe('DENY');
    expect(page.get('content-security-policy')).toContain("frame-ancestors 'none'");
    expect(preview.get('x-frame-options')).toBe('SAMEORIGIN');
    expect(preview.get('content-security-policy')).toContain("frame-ancestors 'self'");
    expect(page.get('x-robots-tag')).toContain('noindex');
  });
});

const matches = (url: string) =>
  unstable_doesMiddlewareMatch({ config, nextConfig: {}, url: `https://andikadev.test${url}` });

describe('halaman kontak', () => {
  it('memakai CSP bernonce pada halaman dan pengiriman aksinya', () => {
    for (const method of ['GET', 'POST']) {
      const { headers, status } = ask('/kontak?layanan=pembuatan-website', { method });
      const csp = headers.get('content-security-policy') ?? '';
      expect(status).toBe(200);
      expect(csp).toMatch(/script-src 'self' 'nonce-[^']+' 'strict-dynamic'/);
      expect(csp).toContain('frame-src https://challenges.cloudflare.com');
      expect(headers.get('x-frame-options')).toBe('DENY');
      expect(headers.has('x-robots-tag')).toBe(false);
    }
  });

  it('tidak menyentuh halaman terima kasih yang statis', () => {
    expect(matches('/kontak')).toBe(true);
    expect(matches('/kontak/terima-kasih')).toBe(false);
  });
});

describe('huruf besar pada alamat publik', () => {
  it.each(['/Jasa', '/jasa/Pembuatan-Website', '/blog/A/B', '/Admin'])(
    'mengalihkan %s secara permanen ke huruf kecil',
    (path) => {
      expect(matches(path)).toBe(true);
      const response = ask(`${path}?utm_source=IG`);
      expect(response.status).toBe(308);
      expect(response.headers.get('location')).toBe(
        `https://andikadev.test${path.toLowerCase()}?utm_source=IG`,
      );
    },
  );

  it.each([
    '/',
    '/jasa',
    '/blog/panduan',
    '/api/test/Berkas',
    '/_next/static/AbC.js',
    '/brand/Icon.png',
    '//Contoh.invalid/a',
  ])('tidak menyentuh %s', (path) => {
    expect(matches(path)).toBe(false);
  });

  it('membiarkan alamat ganjil lewat tanpa pengalihan', () => {
    const response = proxy(new NextRequest('https://andikadev.test//Contoh.invalid/a'));
    expect(response.headers.get('location')).toBeNull();
  });
});
